(function(root){'use strict';
function spatialRelation(c,o){
 const top=Number(o.row),left=Number(o.column),bottom=top+Math.max(1,Number(o.height)||1)-1,right=left+Math.max(1,Number(o.width)||1)-1;
 if(c.roomId!==undefined&&o.roomId!==undefined&&c.roomId!==o.roomId)return 'outside-room';
 const row=Number(c.row),column=Number(c.column),sameColumn=column>=left&&column<=right,sameRow=row>=top&&row<=bottom;
 const north=row<top,south=row>bottom,west=column<left,east=column>right;
 if(north&&sameColumn)return 'north';if(south&&sameColumn)return 'south';if(west&&sameRow)return 'west';if(east&&sameRow)return 'east';
 const dr=north?top-row:south?row-bottom:0,dc=west?left-column:east?column-right:0;
 if(dr>0&&dc>0&&dr===dc){if(north&&west)return 'northwest';if(north&&east)return 'northeast';if(south&&west)return 'southwest';if(south&&east)return 'southeast';}
 return (sameRow&&(column===left-1||column===right+1))||(sameColumn&&(row===top-1||row===bottom+1))?'next-to':'not-related';
}
function solve(o){
 const people=o.people||[],cells=o.cells||[],clues=o.clues||[],evidence=o.evidence||[],floor=o.activeFloorKey??'';
 const limit=Number.isInteger(o.nodeLimit)&&o.nodeLimit>0?o.nodeLimit:30000,max=Number.isInteger(o.maxSolutions)&&o.maxSolutions>0?o.maxSolutions:2;
 const victimClues=clues.filter(q=>q.type==='victim-identification'),finalVictimClueValid=victimClues.length===1&&clues[clues.length-1]===victimClues[0]&&victimClues[0].personId===o.victimId;
 if((victimClues.length&&!finalVictimClueValid)||(o.requireFinalVictimClue&&!finalVictimClueValid))return{status:'NONE',solutionCount:0,solutions:[],nodes:0,nodeLimit:limit,finalVictimClueValid:false,validationError:'The final clue must identify the configured victim exactly once and must be the last clue.'};
 const objectMap=new Map(evidence.map(x=>[x.objectId??x.id,x]));
 const ids=people.map(p=>p.id),byId=new Map(people.map(p=>[p.id,p]));
 const base=new Map();
 for(const p of people){
  let d=cells.filter(c=>!c.blocked&&c.characterAllowed!==false&&(c.floor??'')===floor);
  for(const q of clues){if(q.personId!==p.id)continue;
   if(q.type==='character-room')d=d.filter(c=>c.roomId===q.roomId);
   else if(q.type==='character-object')d=d.filter(c=>q.roomIds?.includes(c.roomId)&&evidence.some(x=>x.roomId===c.roomId&&x.label===q.objectLabel));
   else if(q.type==='character-not-object')d=d.filter(c=>!q.roomIds?.includes(c.roomId));
   else if(q.type==='object-adjacency'||q.type==='object-direction'){const obj=objectMap.get(q.objectId);d=obj?d.filter(c=>(o.objectRelation||spatialRelation)(c,obj)===q.relation):[];}
  }
  base.set(p.id,d);
 }
 const relative=clues.filter(q=>q.type==='character-relative'&&byId.has(q.personId)&&byId.has(q.otherPersonId));
 const relation=(q,a,b)=>q.relation==='north'?a.row<b.row:q.relation==='south'?a.row>b.row:q.relation==='east'?a.column>b.column:q.relation==='west'?a.column<b.column:false;
 const solutions=[];let nodes=0,exhausted=false,propagations=0;
 function propagate(input){
  const d=new Map([...input].map(([id,list])=>[id,list.slice()]));
  let changed=true,round=0;
  while(changed){
   changed=false;if(++round>people.length*4+20)return null;
   // Enforce one character per row and column, including assigned singleton domains.
   const singles=[...d].filter(([,list])=>list.length===1);
   const usedRows=new Map(),usedCols=new Map();
   for(const [id,list] of singles){const c=list[0],rk=String(c.row),ck=String(c.column);
    if(usedRows.has(rk)&&usedRows.get(rk)!==id)return null;if(usedCols.has(ck)&&usedCols.get(ck)!==id)return null;
    usedRows.set(rk,id);usedCols.set(ck,id);
   }
   for(const [id,list] of d){if(list.length===1)continue;const next=list.filter(c=>![...usedRows].some(([r,owner])=>owner!==id&&r===String(c.row))&&![...usedCols].some(([col,owner])=>owner!==id&&col===String(c.column)));
    if(!next.length)return null;if(next.length!==list.length){d.set(id,next);changed=true;}
   }
   // Hall-set propagation for the all-different row and column constraints.
   // If k characters collectively have exactly k available row/column values,
   // those values are reserved for that group and removed from all other domains.
   function enforceSmallHallSets(axis){
    const entries=[...d].map(([id,list])=>({id,values:new Set(list.map(c=>String(c[axis])))})).filter(x=>x.values.size>0);
    let pruned=false;
    const apply=(group)=>{
     const union=new Set();group.forEach(entry=>entry.values.forEach(value=>union.add(value)));
     if(union.size<group.length)return false;
     if(union.size!==group.length)return true;
     const members=new Set(group.map(entry=>entry.id));
     for(const [id,list] of d){if(members.has(id))continue;const next=list.filter(cell=>!union.has(String(cell[axis])));if(!next.length)return false;if(next.length!==list.length){d.set(id,next);pruned=true;}}
     return true;
    };
    for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++){
     if(!apply([entries[i],entries[j]]))return false;
    }
    for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++)for(let k=j+1;k<entries.length;k++){
     if(!apply([entries[i],entries[j],entries[k]]))return false;
    }
    if(pruned)changed=true;
    return true;
   }
   if(!enforceSmallHallSets('row')||!enforceSmallHallSets('column'))return null;
   // Hidden singles: if a row or column can be occupied by only one
   // remaining character, restrict that character to the relevant cells.
   for(const axis of ['row','column']){
    const owners=new Map();
    for(const [id,list] of d){const keys=new Set(list.map(c=>String(c[axis])));for(const key of keys){if(!owners.has(key))owners.set(key,new Set());owners.get(key).add(id);}}
    for(const [key,set] of owners){if(set.size!==1)continue;const id=[...set][0],list=d.get(id),next=list.filter(c=>String(c[axis])===key);if(!next.length)return null;if(next.length!==list.length){d.set(id,next);changed=true;}}
   }
   // Binary arc consistency: every candidate must have support in the other
   // character's current domain for each directional clue.
   for(const q of relative){const a=d.get(q.personId),b=d.get(q.otherPersonId);if(!a||!b)return null;
    // Directional support can be tested with domain bounds rather than
    // comparing every candidate in A with every candidate in B.
    const axis=q.relation==='north'||q.relation==='south'?'row':'column';
    const minA=Math.min(...a.map(x=>x[axis])),maxA=Math.max(...a.map(x=>x[axis]));
    const minB=Math.min(...b.map(x=>x[axis])),maxB=Math.max(...b.map(x=>x[axis]));
    let na,nb;
    if(q.relation==='north'){na=a.filter(x=>x.row<maxB);nb=b.filter(y=>y.row>minA);}
    else if(q.relation==='south'){na=a.filter(x=>x.row>minB);nb=b.filter(y=>y.row<maxA);}
    else if(q.relation==='east'){na=a.filter(x=>x.column>minB);nb=b.filter(y=>y.column<maxA);}
    else {na=a.filter(x=>x.column<maxB);nb=b.filter(y=>y.column>minA);}
    if(!na.length||!nb.length)return null;
    if(na.length!==a.length){d.set(q.personId,na);changed=true;}
    if(nb.length!==b.length){d.set(q.otherPersonId,nb);changed=true;}
   }
   // Culprit and victim must share a room. No third character may occupy it.
   if(o.culpritId&&o.victimId&&d.has(o.culpritId)&&d.has(o.victimId)){
    const a=d.get(o.culpritId),b=d.get(o.victimId);
    const common=new Set(a.filter(x=>b.some(y=>x.roomId===y.roomId&&(x.floor??'')===(y.floor??''))).map(x=>(x.floor??'')+'|'+x.roomId));
    if(!common.size)return null;
    const na=a.filter(x=>common.has((x.floor??'')+'|'+x.roomId)),nb=b.filter(x=>common.has((x.floor??'')+'|'+x.roomId));
    if(!na.length||!nb.length)return null;
    if(na.length!==a.length){d.set(o.culpritId,na);changed=true;}
    if(nb.length!==b.length){d.set(o.victimId,nb);changed=true;}
    // A room is certainly the culprit/victim room only when it is the
    // sole room still shared by both of their domains. When several rooms
    // remain possible, excluding other characters from all of them is
    // unsound: only one of those rooms will ultimately be the incident room.
    if(common.size===1){
     const definitePairRoom=common.values().next().value;
     for(const id of ids){
      if(id===o.culpritId||id===o.victimId)continue;
      const list=d.get(id),next=list.filter(x=>(x.floor??'')+'|'+x.roomId!==definitePairRoom);
      if(!next.length)return null;
      if(next.length!==list.length){d.set(id,next);changed=true;}
     }
    }
   }
   propagations++;
  }
  return d;
 }
 function visit(input){
  if(solutions.length>=max)return;if(nodes>=limit){exhausted=true;return;}nodes++;
  const d=propagate(input);if(!d)return;
  if([...d.values()].every(x=>x.length===1)){
   const assignment=[...d].map(([personId,list])=>({personId,cell:list[0]}));
   const counts=new Map();assignment.forEach(x=>{const c=x.cell,k=(c.floor??'')+'|'+c.roomId;counts.set(k,(counts.get(k)||0)+1)});
   const culprit=assignment.find(x=>x.personId===o.culpritId)?.cell,victim=assignment.find(x=>x.personId===o.victimId)?.cell;
   const pairs=[...counts].filter(([,n])=>n===2);
   if(culprit&&victim&&culprit.roomId===victim.roomId&&(culprit.floor??'')===(victim.floor??'')&&pairs.length===1&&pairs[0][0]===(culprit.floor??'')+'|'+culprit.roomId)solutions.push(assignment);
   return;
  }
  let chosen=null;for(const p of people){const list=d.get(p.id);if(list.length>1&&(!chosen||list.length<chosen.list.length))chosen={id:p.id,list};}
  if(!chosen)return;
  for(const cell of chosen.list){const child=new Map(d);child.set(chosen.id,[cell]);visit(child);if(solutions.length>=max||exhausted)return;}
 }
 const initial=new Map([...base].map(([id,list])=>[id,list]));if([...initial.values()].some(x=>!x.length))return{status:'NONE',solutionCount:0,solutions:[],nodes:0,nodeLimit:limit,finalVictimClueValid,propagations};
 visit(initial);
 return{status:exhausted?'INCONCLUSIVE':solutions.length===0?'NONE':solutions.length===1?'UNIQUE':'MULTIPLE',solutionCount:solutions.length,solutions,nodes,nodeLimit:limit,finalVictimClueValid,propagations};
}
root.DeductoInvestigationSolver=Object.freeze({solve,version:'1.4.0'});
})(typeof self!=='undefined'?self:window);
