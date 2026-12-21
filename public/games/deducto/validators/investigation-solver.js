(function(root){'use strict';
function spatialRelation(characterCell,object){
 const top=Number(object.row),left=Number(object.column),bottom=top+Math.max(1,Number(object.height)||1)-1,right=left+Math.max(1,Number(object.width)||1)-1;
 if(characterCell.roomId!==undefined&&object.roomId!==undefined&&characterCell.roomId!==object.roomId)return 'outside-room';
 const row=Number(characterCell.row),column=Number(characterCell.column),sameColumn=column>=left&&column<=right,sameRow=row>=top&&row<=bottom;
 const north=row<top,south=row>bottom,west=column<left,east=column>right;
 if(north&&sameColumn)return 'north';if(south&&sameColumn)return 'south';if(west&&sameRow)return 'west';if(east&&sameRow)return 'east';
 const dr=north?top-row:south?row-bottom:0,dc=west?left-column:east?column-right:0;
 if(dr>0&&dc>0&&dr===dc){if(north&&west)return 'northwest';if(north&&east)return 'northeast';if(south&&west)return 'southwest';if(south&&east)return 'southeast';}
 return (sameRow&&(column===left-1||column===right+1))||(sameColumn&&(row===top-1||row===bottom+1))?'next-to':'not-related';
}
function solve(o){
 const {people,cells,clues=[],evidence=[],culpritId,victimId}=o, floor=o.activeFloorKey??'',limit=Number.isInteger(o.nodeLimit)&&o.nodeLimit>0?o.nodeLimit:30000,max=Number.isInteger(o.maxSolutions)&&o.maxSolutions>0?o.maxSolutions:2;
 const victimClues=clues.filter(q=>q.type==='victim-identification');
 const finalVictimClueValid=victimClues.length===1&&clues[clues.length-1]===victimClues[0]&&victimClues[0].personId===victimId;
 if((victimClues.length>0&&!finalVictimClueValid)||(o.requireFinalVictimClue&&!finalVictimClueValid))return {status:'NONE',solutionCount:0,solutions:[],nodes:0,nodeLimit:limit,finalVictimClueValid:false,validationError:'The final clue must identify the configured victim exactly once and must be the last clue.'};
 const objects=new Map(evidence.map(x=>[x.objectId??x.id,x])),domains=new Map();
 for(const p of people){let d=cells.filter(c=>!c.blocked&&c.characterAllowed!==false&&(c.floor??'')===floor);
  for(const q of clues){if(q.personId!==p.id)continue;
   if(q.type==='character-room')d=d.filter(c=>c.roomId===q.roomId);
   else if(q.type==='character-object')d=d.filter(c=>q.roomIds?.includes(c.roomId)&&evidence.some(x=>x.roomId===c.roomId&&x.label===q.objectLabel));
   else if(q.type==='character-not-object')d=d.filter(c=>!q.roomIds?.includes(c.roomId));
   else if(q.type==='object-adjacency'||q.type==='object-direction'){const obj=objects.get(q.objectId);d=obj?d.filter(c=>(o.objectRelation||spatialRelation)(c,obj)===q.relation):[];}
  }domains.set(p.id,d);
 }
 const assigned=new Map(),rows=new Set(),cols=new Set(),roomCounts=new Map(),solutions=[];let nodes=0,exhausted=false;
 const personById=new Map(people.map(p=>[p.id,p]));
 const relativeClues=clues.filter(q=>q.type==='character-relative');
 function relationMatches(q,subject,other){
  return q.relation==='north'?subject.row<other.row:q.relation==='south'?subject.row>other.row:q.relation==='east'?subject.column>other.column:q.relation==='west'?subject.column<other.column:false;
 }
 function availableDomain(person){
  const domain=domains.get(person.id)||[],out=[];
  for(const cell of domain){
   const f=cell.floor??'',rk=f+'|'+cell.row,ck=f+'|'+cell.column;
   if(rows.has(rk)||cols.has(ck))continue;
   if(person.id===culpritId||person.id===victimId){
    const other=assigned.get(person.id===culpritId?victimId:culpritId);
    if(other&&(other.roomId!==cell.roomId||(other.floor??'')!==f))continue;
   }
   let valid=true;
   for(const q of relativeClues){
    if(q.personId===person.id){const other=assigned.get(q.otherPersonId);if(other&&!relationMatches(q,cell,other)){valid=false;break;}}
    else if(q.otherPersonId===person.id){const subject=assigned.get(q.personId);if(subject&&!relationMatches(q,subject,cell)){valid=false;break;}}
   }
   if(!valid)continue;
   // The culprit/victim are the only pair allowed to share a room as exactly two.
   const roomKey=f+'|'+cell.roomId,count=roomCounts.get(roomKey)||0;
   if(count===1){
    const existing=[...assigned].find(([,placed])=>(placed.floor??'')===f&&placed.roomId===cell.roomId);
    if(existing&&!(new Set([person.id,existing[0]]).has(culpritId)&&new Set([person.id,existing[0]]).has(victimId)))continue;
   }
   out.push(cell);
  }
  return out;
 }
 function visit(){
  if(solutions.length>=max)return;
  if(nodes>=limit){exhausted=true;return;}
  nodes++;
  if(assigned.size===people.length){
   const c=assigned.get(culpritId),v=assigned.get(victimId),pairs=[...roomCounts].filter(([,n])=>n===2);
   if(c&&v&&c.roomId===v.roomId&&(c.floor??'')===(v.floor??'')&&pairs.length===1&&pairs[0][0]===(c.floor??'')+'|'+c.roomId)
    solutions.push([...assigned].map(([personId,cell])=>({personId,cell})));
   return;
  }
  // Dynamic MRV: recalculate every remaining character's legal domain after
  // each assignment, then branch on the character with the fewest choices.
  let nextPerson=null,nextDomain=null;
  for(const person of people){
   if(assigned.has(person.id))continue;
   const candidateDomain=availableDomain(person);
   if(candidateDomain.length===0)return;
   if(nextDomain===null||candidateDomain.length<nextDomain.length){nextPerson=person;nextDomain=candidateDomain;if(candidateDomain.length===1)break;}
  }
  for(const cell of nextDomain){
   const f=cell.floor??'',rk=f+'|'+cell.row,ck=f+'|'+cell.column,roomKey=f+'|'+cell.roomId;
   assigned.set(nextPerson.id,cell);rows.add(rk);cols.add(ck);roomCounts.set(roomKey,(roomCounts.get(roomKey)||0)+1);
   visit();
   assigned.delete(nextPerson.id);rows.delete(rk);cols.delete(ck);
   const count=roomCounts.get(roomKey)-1;if(count)roomCounts.set(roomKey,count);else roomCounts.delete(roomKey);
   if(solutions.length>=max||exhausted)return;
  }
 }
 }
 visit(0);return {status:exhausted?'INCONCLUSIVE':solutions.length===0?'NONE':solutions.length===1?'UNIQUE':'MULTIPLE',solutionCount:solutions.length,solutions,nodes,nodeLimit:limit,finalVictimClueValid};
}
root.DeductoInvestigationSolver=Object.freeze({solve,version:'1.1.0'});
})(typeof self!=='undefined'?self:window);
