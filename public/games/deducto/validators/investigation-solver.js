(function(root){'use strict';
function spatialRelation(c,o){
 // Match the generator: spatial clues cannot cross room boundaries.
 if(c.roomId!==undefined){
  if(o.roomId!==undefined&&c.roomId!==o.roomId)return 'outside-room';
  if(Array.isArray(o.spaceIds)&&o.spaceIds.length&&!o.spaceIds.includes(c.roomId))return 'outside-room';
 }
 if(Array.isArray(o.footprint)&&o.footprint.length){
  
  const cells=o.footprint,top=Math.min(...cells.map(p=>p.row)),left=Math.min(...cells.map(p=>p.column)),bottom=Math.max(...cells.map(p=>p.row)),right=Math.max(...cells.map(p=>p.column));
  const row=Number(c.row),column=Number(c.column),sameColumn=column>=left&&column<=right,sameRow=row>=top&&row<=bottom,north=row<top,south=row>bottom,west=column<left,east=column>right;
  if(north&&sameColumn)return 'north';if(south&&sameColumn)return 'south';if(west&&sameRow)return 'west';if(east&&sameRow)return 'east';
  const dr=north?top-row:south?row-bottom:0,dc=west?left-column:east?column-right:0;
  if(dr>0&&dc>0){if(north&&west)return 'northwest';if(north&&east)return 'northeast';if(south&&west)return 'southwest';if(south&&east)return 'southeast';}
  const occupied=new Set(cells.map(p=>p.row+','+p.column));
  return cells.some(p=>Math.abs(row-p.row)+Math.abs(column-p.column)===1)&&!occupied.has(row+','+column)?'next-to':'not-related';
 }
 const top=Number(o.row),left=Number(o.column),bottom=top+Math.max(1,Number(o.height)||1)-1,right=left+Math.max(1,Number(o.width)||1)-1;
 if(c.roomId!==undefined&&o.roomId!==undefined&&c.roomId!==o.roomId)return 'outside-room';
 const row=Number(c.row),column=Number(c.column),sameColumn=column>=left&&column<=right,sameRow=row>=top&&row<=bottom;
 const north=row<top,south=row>bottom,west=column<left,east=column>right;
 if(north&&sameColumn)return 'north';if(south&&sameColumn)return 'south';if(west&&sameRow)return 'west';if(east&&sameRow)return 'east';
 const dr=north?top-row:south?row-bottom:0,dc=west?left-column:east?column-right:0;
 if(dr>0&&dc>0){if(north&&west)return 'northwest';if(north&&east)return 'northeast';if(south&&west)return 'southwest';if(south&&east)return 'southeast';}
 return (sameRow&&(column===left-1||column===right+1))||(sameColumn&&(row===top-1||row===bottom+1))?'next-to':'not-related';
}
function solve(o){
 const people=o.people||[],cells=o.cells||[],clues=o.clues||[],evidence=o.evidence||[],floor=o.activeFloorKey??'';
 const limit=Number.isInteger(o.nodeLimit)&&o.nodeLimit>0?o.nodeLimit:30000,max=Number.isInteger(o.maxSolutions)&&o.maxSolutions>0?o.maxSolutions:2;
 const victimClues=clues.filter(q=>q.type==='victim-identification'),finalVictimClueValid=victimClues.length===1&&clues[clues.length-1]===victimClues[0]&&victimClues[0].personId===o.victimId;
 if((victimClues.length&&!finalVictimClueValid)||(o.requireFinalVictimClue&&!finalVictimClueValid))return{status:'NONE',solutionCount:0,solutions:[],nodes:0,nodeLimit:limit,finalVictimClueValid:false,validationError:'The final clue must identify the configured victim exactly once and must be the last clue.'};
 const objectMap=new Map(evidence.map(x=>[x.objectId??x.featureId??x.id,x])),ids=people.map(p=>p.id),byId=new Map(people.map(p=>[p.id,p])),base=new Map();
 const cellKey=c=>(c.floor??'')+'|'+c.row+'|'+c.column,roomKey=c=>(c.floor??'')+'|'+String(c.roomId??'');
 for(const p of people){
  let d=cells.filter(c=>!c.blocked&&c.characterAllowed!==false&&(c.floor??'')===floor);
  for(const q of clues){if(q.personId!==p.id)continue;
   if(q.type==='character-room')d=d.filter(c=>c.roomId===q.roomId);
   else if(q.type==='character-object')d=d.filter(c=>q.roomIds?.includes(c.roomId)&&evidence.some(x=>x.roomId===c.roomId&&x.label===q.objectLabel));
   else if(q.type==='character-not-object')d=d.filter(c=>!q.roomIds?.includes(c.roomId));
   else if(q.type==='combined-spatial'){
    const anchor=objectMap.get(q.anchorObjectId),constraints=Array.isArray(q.constraints)?q.constraints:[];
    d=anchor&&anchor.roomId===q.roomId&&constraints.length>=2
     ?d.filter(c=>c.roomId===q.roomId&&constraints.every(rule=>{const obj=objectMap.get(rule.objectId);return !!obj&&(o.objectRelation||spatialRelation)(c,obj)===rule.relation;})):[];
   }
   else if(['object-adjacency','object-direction','architectural-adjacency','architectural-direction'].includes(q.type)){
    const obj=objectMap.get(q.objectId??q.featureId);
    if(!obj)d=[];
    else if(q.anchorObjectId){
     const anchor=objectMap.get(q.anchorObjectId);
     d=anchor&&anchor.roomId===q.roomId
      ?d.filter(c=>c.roomId===q.roomId&&(o.objectRelation||spatialRelation)(c,obj)===q.relation):[];
    }else d=d.filter(c=>(o.objectRelation||spatialRelation)(c,obj)===q.relation);
   }
  }
  base.set(p.id,d);
 }
 const relative=clues.filter(q=>q.type==='character-relative'&&byId.has(q.personId)&&byId.has(q.otherPersonId));
 const solutions=[];let nodes=0,exhausted=false,propagations=0,domainPrunes=0;
 function filterAllDifferent(domains,axis){
  const ids=[...domains.keys()],keys=[...new Set(ids.flatMap(id=>domains.get(id).map(cell=>String(cell[axis]))))];
  const owner=new Map(),assigned=new Map(),adj=new Map(ids.map(id=>[id,[...new Set(domains.get(id).map(cell=>String(cell[axis])))] ]));
  function augment(id,seen){
   for(const key of adj.get(id)){
    if(seen.has(key))continue;seen.add(key);const previous=owner.get(key);
    if(previous===undefined||augment(previous,seen)){owner.set(key,id);assigned.set(id,key);return true;}
   }return false;
  }
  for(const id of ids)if(!augment(id,new Set()))return null;
  const count=ids.length+keys.length,indexOf=new Map(),rev=Array.from({length:count},()=>[]),graph=Array.from({length:count},()=>[]);
  ids.forEach((id,i)=>indexOf.set('p:'+id,i));keys.forEach((key,i)=>indexOf.set('v:'+key,ids.length+i));
  for(const id of ids){const p=indexOf.get('p:'+id);for(const key of adj.get(id)){const v=indexOf.get('v:'+key);if(assigned.get(id)===key){graph[v].push(p);rev[p].push(v);}else{graph[p].push(v);rev[v].push(p);}}}
  const component=new Array(count).fill(-1),seen=new Array(count).fill(false),order=[];
  function visit(v){seen[v]=true;for(const w of graph[v])if(!seen[w])visit(w);order.push(v);}
  for(let v=0;v<count;v++)if(!seen[v])visit(v);
  function mark(v,label){component[v]=label;for(const w of rev[v])if(component[w]===-1)mark(w,label);}
  let label=0;for(let i=order.length-1;i>=0;i--){const v=order[i];if(component[v]===-1)mark(v,label++);}
  const canReachFree=new Array(count).fill(false),queue=[];
  keys.forEach(key=>{if(!owner.has(key)){const v=indexOf.get('v:'+key);canReachFree[v]=true;queue.push(v);}});
  while(queue.length){const v=queue.shift();for(const prior of rev[v])if(!canReachFree[prior]){canReachFree[prior]=true;queue.push(prior);}}
  const supported=new Map();
  for(const id of ids){const p=indexOf.get('p:'+id),ok=new Set();for(const key of adj.get(id)){const v=indexOf.get('v:'+key);if(assigned.get(id)===key||component[p]===component[v]||canReachFree[v])ok.add(key);}if(!ok.size)return null;supported.set(id,ok);}
  return supported;
 }
 function propagate(input){
  const d=new Map([...input].map(([id,list])=>[id,list.slice()]));let changed=true,round=0;
  const prune=(id,next)=>{const old=d.get(id);if(!next.length)return false;if(next.length!==old.length){domainPrunes+=old.length-next.length;d.set(id,next);changed=true;}return true;};
  while(changed){
   changed=false;if(++round>people.length*6+30)return null;
   const usedRows=new Map(),usedCols=new Map();
   for(const [id,list] of d)if(list.length===1){const c=list[0],rk=String(c.row),ck=String(c.column);if(usedRows.has(rk)&&usedRows.get(rk)!==id)return null;if(usedCols.has(ck)&&usedCols.get(ck)!==id)return null;usedRows.set(rk,id);usedCols.set(ck,id);}
   for(const [id,list] of d)if(list.length>1&&!prune(id,list.filter(c=>!usedRows.has(String(c.row))&&!usedCols.has(String(c.column)))))return null;
   // Row/column propagation uses coordinate ownership indexes rather than
   // comparing every character pair. Hidden singles are found in one pass.
   // Pair Hall sets are indexed by their two-coordinate signature, avoiding
   // the previous O(people²) pairwise union scan on every propagation round.
   for(const axis of ['row','column']){
    const owners=new Map(),pairOwners=new Map();
    for(const [id,list] of d){
     const keys=[...new Set(list.map(c=>c[axis]))];
     for(const key of keys){if(!owners.has(key))owners.set(key,[]);owners.get(key).push(id);}
     // Only a domain containing exactly two coordinates reserves that pair.
     // Singleton domains are already handled by usedRows/usedCols above and
     // must never be expanded into artificial coordinate pairs.
     if(keys.length===2){
      const ordered=keys[0]<keys[1]?[keys[0],keys[1]]:[keys[1],keys[0]];
      const signature=ordered[0]+'|'+ordered[1];
      if(!pairOwners.has(signature))pairOwners.set(signature,{keys:new Set(ordered),ids:[]});
      pairOwners.get(signature).ids.push(id);
     }
    }
    // A coordinate with one possible owner is a hidden single.
    for(const [key,set] of owners)if(set.length===1){
     const id=set[0];
     if(!prune(id,d.get(id).filter(c=>c[axis]===key)))return null;
    }
    // Two characters restricted to the same two coordinates reserve both.
    for(const pair of pairOwners.values()){
     if(pair.ids.length>2)return null;
     if(pair.ids.length!==2)continue;
     for(const [id,list] of d){
      if(pair.ids.includes(id)||list.length===1)continue;
      if(!prune(id,list.filter(c=>!pair.keys.has(c[axis]))))return null;
     }
    }
   }
   // Generalized all-different filtering: one maximum matching and one
   // alternating-graph analysis per axis, rather than a full matching per edge.
   for(const axis of ['row','column']){
    const supported=filterAllDifferent(d,axis);if(!supported)return null;
    for(const [id,list] of [...d]){const allowed=supported.get(id);if(!prune(id,list.filter(cell=>allowed.has(String(cell[axis])))))return null;}
   }
   // Arc-consistency for directional character relationships. For strict
   // north/south/east/west, a candidate survives only if the other character
   // has at least one coordinate that supports the relationship.
   for(const q of relative){
    const a=d.get(q.personId),b=d.get(q.otherPersonId);if(!a||!b)return null;
    const axis=q.relation==='north'||q.relation==='south'?'row':'column';
    const minA=Math.min(...a.map(x=>x[axis])),maxA=Math.max(...a.map(x=>x[axis]));
    const minB=Math.min(...b.map(x=>x[axis])),maxB=Math.max(...b.map(x=>x[axis]));
    let na,nb;
    if(q.relation==='north'){na=a.filter(x=>x.row<maxB);nb=b.filter(y=>y.row>minA);}
    else if(q.relation==='south'){na=a.filter(x=>x.row>minB);nb=b.filter(y=>y.row<maxA);}
    else if(q.relation==='east'){na=a.filter(x=>x.column>minB);nb=b.filter(y=>y.column<maxA);}
    else{na=a.filter(x=>x.column<maxB);nb=b.filter(y=>y.column>minA);}
    if(!prune(q.personId,na)||!prune(q.otherPersonId,nb))return null;
   }
   // The culprit and victim must share a room. If their common room is
   // determined, no other character can occupy it.
   if(o.culpritId&&o.victimId&&d.has(o.culpritId)&&d.has(o.victimId)){
    const a=d.get(o.culpritId),b=d.get(o.victimId),bRooms=new Set(b.map(roomKey)),common=new Set(a.filter(c=>bRooms.has(roomKey(c))).map(roomKey));
    if(!common.size)return null;
    if(!prune(o.culpritId,a.filter(c=>common.has(roomKey(c))))||!prune(o.victimId,b.filter(c=>common.has(roomKey(c)))))return null;
    if(common.size===1){const room=common.values().next().value;for(const id of ids){if(id===o.culpritId||id===o.victimId)continue;if(!prune(id,d.get(id).filter(c=>roomKey(c)!==room)))return null;}}
    // Do not infer actual room occupancy from possible-domain membership.
    // A room with two characters who could enter it may ultimately contain
    // only one of them. Only the culprit/victim shared-room constraint above
    // is safe to propagate here; exact room counts are checked on complete
    // assignments in the final validation below.
   }
   propagations++;
  }
  return d;
 }
 function visit(input){
  if(solutions.length>=max)return;if(nodes>=limit){exhausted=true;return;}nodes++;const d=propagate(input);if(!d)return;
  if([...d.values()].every(x=>x.length===1)){
   const assignment=[...d].map(([personId,list])=>({personId,cell:list[0]})),counts=new Map();
   assignment.forEach(x=>{const k=roomKey(x.cell);counts.set(k,(counts.get(k)||0)+1)});
   const culprit=assignment.find(x=>x.personId===o.culpritId)?.cell,victim=assignment.find(x=>x.personId===o.victimId)?.cell,pairs=[...counts].filter(([,n])=>n===2);
   if(culprit&&victim&&roomKey(culprit)===roomKey(victim)&&pairs.length===1&&pairs[0][0]===roomKey(culprit))solutions.push(assignment);return;
  }
  let chosen=null;for(const p of people){const list=d.get(p.id);if(list.length>1&&(!chosen||list.length<chosen.list.length))chosen={id:p.id,list};}
  if(!chosen)return;
  for(const cell of chosen.list){const child=new Map(d);child.set(chosen.id,[cell]);visit(child);if(solutions.length>=max||exhausted)return;}
 }
 const initial=new Map([...base].map(([id,list])=>[id,list]));
 if([...initial.values()].some(x=>!x.length))return{status:'NONE',solutionCount:0,solutions:[],nodes:0,nodeLimit:limit,finalVictimClueValid,propagations,domainPrunes,remainingDomains:Object.fromEntries([...initial].map(([id,list])=>[id,list.length]))};
 visit(initial);
 return{status:o.stopAfterFirst&&solutions.length?'SAT':exhausted?'INCONCLUSIVE':solutions.length===0?'NONE':solutions.length===1?'UNIQUE':'MULTIPLE',solutionCount:solutions.length,solutions,nodes,nodeLimit:limit,finalVictimClueValid,propagations,domainPrunes,remainingDomains:Object.fromEntries([...base].map(([id,list])=>[id,list.length]))};
}
root.DeductoInvestigationSolver=Object.freeze({solve,version:'3.3.2'});
})(typeof self!=='undefined'?self:window);