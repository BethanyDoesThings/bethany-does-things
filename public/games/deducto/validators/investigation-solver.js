(function(root){'use strict';
function solve(o){
 const people=o.people||[],cells=o.cells||[],clues=o.clues||[],evidence=o.evidence||[],floor=o.activeFloorKey??'';
 const limit=Number.isInteger(o.nodeLimit)&&o.nodeLimit>0?o.nodeLimit:30000,requested=Number.isInteger(o.maxSolutions)&&o.maxSolutions>0?o.maxSolutions:2,max=o.stopAfterFirst?requested:Math.max(2,requested);
 const victimClues=clues.filter(q=>q.type==='victim-identification'),finalVictimClueValid=victimClues.length===1&&clues[clues.length-1]===victimClues[0]&&people.some(p=>p.id===victimClues[0].personId);
 // Player knowledge only: the victim is known from the final clue if present.
 // o.culpritId and o.victimId are deliberately never read.
 const knownVictim=finalVictimClueValid?victimClues[0].personId:null;
 const isRoom=c=>c.countsAsRoom!==false;
 if((victimClues.length&&!finalVictimClueValid)||(o.requireFinalVictimClue&&!finalVictimClueValid))return{status:'NONE',solutionCount:0,solutions:[],nodes:0,nodeLimit:limit,finalVictimClueValid:false,validationError:'The final clue must identify one listed victim exactly once and must be the last clue.'};
 const objectMap=new Map(evidence.map(x=>[x.objectId??x.featureId??x.id,x])),ids=people.map(p=>p.id),byId=new Map(people.map(p=>[p.id,p])),base=new Map();
 const roomKey=c=>JSON.stringify([c.floor??'',String(c.roomId??'')]);
 // Rows and columns are separate on every floor.
 const axisKey=(c,axis)=>JSON.stringify([c.floor??'',c[axis]]);
 // A puzzle covers one floor (activeFloorKey) or several (floorKeys).
 const floors=Array.isArray(o.floorKeys)&&o.floorKeys.length?o.floorKeys:[floor];
 // A room or object reference that names a floor applies to that floor only.
 const onFloor=(c,ref)=>ref.floor===undefined||ref.floor===null||(c.floor??'')===ref.floor;
 if(floors.length>1){
  const namesRoom=q=>q.roomId!==undefined||q.roomIds!==undefined;
  if(evidence.some(x=>x.floor===undefined)||clues.some(q=>namesRoom(q)&&q.floor===undefined))
   throw new Error('With more than one floor, every object and every room reference must say which floor it is on.');
 }
 // Geometry is defined once, in spatial-relations.js.
 const Spatial=root.DeductoSpatial;
 if(!Spatial)throw new Error('spatial-relations.js must be loaded before the solver.');
 const spatial=Spatial.create(cells);
 // o.objectRelation lets tests supply stand-in geometry. The game never passes it.
 const satisfies=(c,obj,name)=>onFloor(c,obj)&&(!o.objectRelation||name===Spatial.ADJACENT_DIAGONAL?spatial.holds(name,c,obj):o.objectRelation(c,obj)===name);
 // Squares temporarily barred for one person, used to ask "could they be anywhere
 // else?". It only narrows this call's candidates: the board is not altered.
 const barred=new Set((o.excluded||[]).map(x=>JSON.stringify([x.personId,x.floor??'',x.row,x.column])));
 // Squares under furniture are never open to anyone (occupancy.js).
 // An occupiable object holds one character at a time.
 if(evidence.some(x=>typeof x.occupiable==='boolean'||x.charactersCanStand===false)&&!root.DeductoOccupancy)throw new Error('occupancy.js must be loaded before the solver.');
 const underFurniture=root.DeductoOccupancy?.blockedBy(evidence)||(()=>false);
 const shared=root.DeductoOccupancy?.sharing(evidence)||(()=>false);
 for(const p of people){
  let d=cells.filter(c=>!c.blocked&&c.characterAllowed!==false&&!underFurniture(c)&&floors.includes(c.floor??'')&&!barred.has(JSON.stringify([p.id,c.floor??'',c.row,c.column])));
  for(const q of clues){if(q.personId!==p.id)continue;
   if(q.type==='character-room')d=d.filter(c=>onFloor(c,q)&&c.roomId===q.roomId);
   else if(q.type==='character-object')d=d.filter(c=>onFloor(c,q)&&q.roomIds?.includes(c.roomId)&&evidence.some(x=>onFloor(c,x)&&x.roomId===c.roomId&&x.label===q.objectLabel));
   else if(q.type==='character-not-object')d=d.filter(c=>!(onFloor(c,q)&&q.roomIds?.includes(c.roomId)));
   else if(q.type==='combined-spatial'){
    const anchor=objectMap.get(q.anchorObjectId),constraints=Array.isArray(q.constraints)?q.constraints:[];
    d=anchor&&anchor.roomId===q.roomId&&constraints.length>=2
     ?d.filter(c=>onFloor(c,q)&&onFloor(c,anchor)&&c.roomId===q.roomId&&constraints.every(rule=>{const obj=objectMap.get(rule.objectId);return !!obj&&satisfies(c,obj,rule.relation);})):[];
   }
   else if(['object-adjacency','object-direction','architectural-adjacency','architectural-direction'].includes(q.type)){
    const obj=objectMap.get(q.objectId??q.featureId);
    if(!obj)d=[];
    else if(q.anchorObjectId){
     const anchor=objectMap.get(q.anchorObjectId);
     d=anchor&&anchor.roomId===q.roomId
      ?d.filter(c=>onFloor(c,q)&&onFloor(c,anchor)&&c.roomId===q.roomId&&satisfies(c,obj,q.relation)):[];
    }else d=d.filter(c=>satisfies(c,obj,q.relation));
   }
  }
  base.set(p.id,d);
 }
 const relative=clues.filter(q=>q.type==='character-relative'&&byId.has(q.personId)&&byId.has(q.otherPersonId));
 const straight=['north','south','east','west'];
 for(const q of relative)if(!straight.includes(q.relation)&&!Spatial.isDiagonal(q.relation))
  throw new Error('Unknown character relationship: '+q.relation);
 // Character diagonals use the same geometry, with the other character's square
 // as the target. Results are remembered for the length of this call.
 const squareIndex=new Map(cells.map((c,i)=>[c,i])),remembered=new Map();
 const related=(name,x,y)=>{
  const key=name+'|'+squareIndex.get(x)+'|'+squareIndex.get(y);let value=remembered.get(key);
  if(value===undefined){value=spatial.holds(name,x,Spatial.characterTarget(y));remembered.set(key,value);}
  return value;
 };
 const solutions=[];let nodes=0,exhausted=false,propagations=0,domainPrunes=0;
 function filterAllDifferent(domains,axis){
  const ids=[...domains.keys()],keys=[...new Set(ids.flatMap(id=>domains.get(id).map(cell=>axisKey(cell,axis))))];
  const owner=new Map(),assigned=new Map(),adj=new Map(ids.map(id=>[id,[...new Set(domains.get(id).map(cell=>axisKey(cell,axis)))] ]));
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
  const d=new Map([...input].map(([id,list])=>[id,list.slice()]));let changed=true;
  const prune=(id,next)=>{const old=d.get(id);if(!next.length)return false;if(next.length!==old.length){domainPrunes+=old.length-next.length;d.set(id,next);changed=true;}return true;};
  while(changed){
   changed=false;// Each extra round removes at least one candidate, so this always ends.
   const usedRows=new Map(),usedCols=new Map();
   for(const [id,list] of d)if(list.length===1){const c=list[0],rk=axisKey(c,'row'),ck=axisKey(c,'column');if(usedRows.has(rk)&&usedRows.get(rk)!==id)return null;if(usedCols.has(ck)&&usedCols.get(ck)!==id)return null;usedRows.set(rk,id);usedCols.set(ck,id);}
   for(const [id,list] of d)if(list.length>1&&!prune(id,list.filter(c=>!usedRows.has(axisKey(c,'row'))&&!usedCols.has(axisKey(c,'column')))))return null;
   // Occupiable objects already taken by a settled character are closed to others.
   const settled=[...d.values()].filter(list=>list.length===1).map(list=>list[0]);
   if(shared(settled))return null;
   for(const [id,list] of d)if(list.length>1&&!prune(id,list.filter(c=>!settled.some(taken=>shared([taken,c])))))return null;
   // Row/column propagation uses coordinate ownership indexes rather than
   // comparing every character pair. Hidden singles are found in one pass.
   // Pair Hall sets are indexed by their two-coordinate signature, avoiding
   // the previous O(people²) pairwise union scan on every propagation round.
   for(const axis of ['row','column']){
    const owners=new Map(),pairOwners=new Map();
    for(const [id,list] of d){
     const keys=[...new Set(list.map(c=>axisKey(c,axis)))];
     for(const key of keys){if(!owners.has(key))owners.set(key,[]);owners.get(key).push(id);}
     // Only a domain containing exactly two coordinates reserves that pair.
     // Singleton domains are already handled by usedRows/usedCols above and
     // must never be expanded into artificial coordinate pairs.
     if(keys.length===2){
      const ordered=keys[0]<keys[1]?[keys[0],keys[1]]:[keys[1],keys[0]];
      const signature=JSON.stringify(ordered);
      if(!pairOwners.has(signature))pairOwners.set(signature,{keys:new Set(ordered),ids:[]});
      pairOwners.get(signature).ids.push(id);
     }
    }
    // A coordinate with one possible owner is a hidden single ONLY when every
    // coordinate must be used, i.e. there are exactly as many coordinates as
    // characters. With spare rows or columns, one may legally stay empty.
    if(owners.size===d.size)for(const [key,set] of owners)if(set.length===1){
     const id=set[0];
     if(!prune(id,d.get(id).filter(c=>axisKey(c,axis)===key)))return null;
    }
    // Two characters restricted to the same two coordinates reserve both.
    for(const pair of pairOwners.values()){
     if(pair.ids.length>2)return null;
     if(pair.ids.length!==2)continue;
     for(const [id,list] of d){
      if(pair.ids.includes(id)||list.length===1)continue;
      if(!prune(id,list.filter(c=>!pair.keys.has(axisKey(c,axis)))))return null;
     }
    }
   }
   // Generalized all-different filtering: one maximum matching and one
   // alternating-graph analysis per axis, rather than a full matching per edge.
   for(const axis of ['row','column']){
    const supported=filterAllDifferent(d,axis);if(!supported)return null;
    for(const [id,list] of [...d]){const allowed=supported.get(id);if(!prune(id,list.filter(cell=>allowed.has(axisKey(cell,axis)))))return null;}
   }
   // Arc-consistency for directional character relationships. For strict
   // north/south/east/west, a candidate survives only if the other character
   // has at least one coordinate that supports the relationship.
   for(const q of relative){
    const a=d.get(q.personId),b=d.get(q.otherPersonId);if(!a||!b)return null;
    if(Spatial.isDiagonal(q.relation)){
     const nextA=a.filter(x=>b.some(y=>related(q.relation,x,y))),nextB=b.filter(y=>nextA.some(x=>related(q.relation,x,y)));
     if(!prune(q.personId,nextA)||!prune(q.otherPersonId,nextB))return null;
     continue;
    }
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
   // Room rule: exactly one room holds exactly two characters, the victim among
   // them. Every other room holds any number except two. Open areas are free.
   const confined=new Map(),reach=new Map();
   for(const [id,list] of d){
    const k=roomKey(list[0]);if(list.every(c=>isRoom(c)&&roomKey(c)===k)){if(!confined.has(k))confined.set(k,[]);confined.get(k).push(id);}
    for(const c of list)if(isRoom(c)){const key=roomKey(c);if(!reach.has(key))reach.set(key,new Set());reach.get(key).add(id);}
   }
   // A room nobody else can still enter, holding exactly two, must be the pair.
   const sealedPairs=[...confined].filter(([room,m])=>m.length===2&&reach.get(room).size===2);
   if(sealedPairs.length>1||(knownVictim&&sealedPairs.length&&!sealedPairs[0][1].includes(knownVictim)))return null;
   if(knownVictim&&d.has(knownVictim)){
    // The victim needs a room with exactly one companion.
    if(!prune(knownVictim,d.get(knownVictim).filter(c=>{
     if(!isRoom(c))return false;const k=roomKey(c),others=(confined.get(k)||[]).filter(id=>id!==knownVictim).length;
     return others<2&&[...reach.get(k)].some(id=>id!==knownVictim);
    })))return null;
    const first=d.get(knownVictim)[0],home=roomKey(first),members=confined.get(home)||[];
    if(members.includes(knownVictim)&&members.length===2)
     for(const [id,list] of d)if(!members.includes(id)&&!prune(id,list.filter(c=>!isRoom(c)||roomKey(c)!==home)))return null;
   }
   propagations++;
  }
  return d;
 }
 function visit(input){
  if(solutions.length>=max)return;if(nodes>=limit){exhausted=true;return;}nodes++;const d=propagate(input);if(!d)return;
  if([...d.values()].every(x=>x.length===1)){
   const assignment=[...d].map(([personId,list])=>({personId,cell:list[0]})),counts=new Map();
   assignment.forEach(x=>{if(!isRoom(x.cell))return;const k=roomKey(x.cell);if(!counts.has(k))counts.set(k,[]);counts.get(k).push(x.personId)});
   const groups=[...counts.values()],pairs=groups.filter(g=>g.length===2);
   if(pairs.length===1&&(!knownVictim||pairs[0].includes(knownVictim)))solutions.push(assignment);return;
  }
  let chosen=null;for(const p of people){const list=d.get(p.id);if(list.length>1&&(!chosen||list.length<chosen.list.length))chosen={id:p.id,list};}
  if(!chosen)return;
  for(const cell of chosen.list){const child=new Map(d);child.set(chosen.id,[cell]);visit(child);if(solutions.length>=max||exhausted)return;}
 }
 const initial=new Map([...base].map(([id,list])=>[id,list]));
 if([...initial.values()].some(x=>!x.length))return{status:'NONE',solutionCount:0,solutions:[],nodes:0,nodeLimit:limit,finalVictimClueValid,propagations,domainPrunes,complete:true,remainingDomains:Object.fromEntries([...initial].map(([id,list])=>[id,list.length]))};
 visit(initial);
 return{status:o.stopAfterFirst&&solutions.length?'SAT':exhausted?'INCONCLUSIVE':solutions.length===0?'NONE':solutions.length===1?'UNIQUE':'MULTIPLE',solutionCount:solutions.length,solutions,nodes,nodeLimit:limit,finalVictimClueValid,propagations,domainPrunes,complete:!exhausted&&solutions.length<max,remainingDomains:Object.fromEntries([...base].map(([id,list])=>[id,list.length]))};
}
root.DeductoInvestigationSolver=Object.freeze({solve,version:'4.3.0'});
})(typeof self!=='undefined'?self:window);