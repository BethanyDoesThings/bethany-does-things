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
 const order=[...people].sort((a,b)=>domains.get(a.id).length-domains.get(b.id).length),assigned=new Map(),rows=new Set(),cols=new Set(),solutions=[];let nodes=0,exhausted=false;
 function visit(depth){
  if(solutions.length>=max)return;if(nodes>=limit){exhausted=true;return;}nodes++;
  if(depth===order.length){const c=assigned.get(culpritId),v=assigned.get(victimId),counts=new Map();for(const x of assigned.values()){const k=(x.floor??'')+'|'+x.roomId;counts.set(k,(counts.get(k)||0)+1);}const pairs=[...counts].filter(([,n])=>n===2);
   if(c&&v&&c.roomId===v.roomId&&(c.floor??'')===(v.floor??'')&&pairs.length===1&&pairs[0][0]===(c.floor??'')+'|'+c.roomId)solutions.push([...assigned].map(([personId,cell])=>({personId,cell})));return;
  }
  const p=order[depth];for(const cell of domains.get(p.id)){
   let comparativeValid=true;
   for(const q of clues){
    if(q.type!=='character-relative')continue;
    const subjectId=q.personId,otherId=q.otherPersonId;
    if(subjectId!==p.id&&otherId!==p.id)continue;
    const subject=subjectId===p.id?cell:assigned.get(subjectId),other=otherId===p.id?cell:assigned.get(otherId);
    if(!subject||!other)continue;
    const relation=q.relation;
    const matches=relation==='north'?subject.row<other.row:relation==='south'?subject.row>other.row:relation==='east'?subject.column>other.column:relation==='west'?subject.column<other.column:false;
    if(!matches){comparativeValid=false;break;}
   }
   if(!comparativeValid)continue;
   const f=cell.floor??'',rk=f+'|'+cell.row,ck=f+'|'+cell.column;if(rows.has(rk)||cols.has(ck))continue;
   if(p.id===culpritId||p.id===victimId){const other=assigned.get(p.id===culpritId?victimId:culpritId);if(other&&(other.roomId!==cell.roomId||(other.floor??'')!==f))continue;}
   assigned.set(p.id,cell);rows.add(rk);cols.add(ck);visit(depth+1);assigned.delete(p.id);rows.delete(rk);cols.delete(ck);if(solutions.length>=max||exhausted)return;
  }
 }
 visit(0);return {status:exhausted?'INCONCLUSIVE':solutions.length===0?'NONE':solutions.length===1?'UNIQUE':'MULTIPLE',solutionCount:solutions.length,solutions,nodes,nodeLimit:limit,finalVictimClueValid};
}
root.DeductoInvestigationSolver=Object.freeze({solve,version:'1.1.0'});
})(typeof self!=='undefined'?self:window);
