(function(root){
'use strict';
function combinations(values,count,start=0,prefix=[],out=[]){if(prefix.length===count){out.push(prefix.slice());return out;}for(let i=start;i<values.length;i++){prefix.push(values[i]);combinations(values,count,i+1,prefix,out);prefix.pop();}return out;}
function permutations(values){if(values.length<2)return [values.slice()];const out=[];values.forEach((value,index)=>permutations(values.filter((_,i)=>i!==index)).forEach(rest=>out.push([value,...rest])));return out;}
function solve(scene,people,clues,options={}){
 const rooms=(scene.rooms||[]).filter(r=>(scene.cells||[]).some(c=>c.roomId===r.id&&c.kind!=='corridor'));
 const ids=people.map(p=>p.id),limit=options.maxSolutions||2,solutions=[];
 if(ids.length!==6||rooms.length<5)return {solutions,solutionCount:0,unique:false,exhausted:true,nodes:0,reason:'Solver requires six people and at least five usable rooms.'};
 const facts=clues||[];let nodes=0,exhausted=false;
 const targetClues=facts.filter(c=>c.type==='role-target'),spyClues=facts.filter(c=>c.type==='role-spy');
 const roomClues=facts.filter(c=>c.type==='person-room'),sameClues=facts.filter(c=>c.type==='same-room'),differentClues=facts.filter(c=>c.type==='different-room');
 function matches(assignment,targetId,spyId){
  for(const c of targetClues)if(targetId!==c.personId)return false;
  for(const c of spyClues)if(spyId!==c.personId)return false;
  for(const c of roomClues)if(assignment[c.personId]!==c.roomId)return false;
  for(const c of sameClues)if(!c.personIds.every(id=>assignment[id]===assignment[c.personIds[0]]))return false;
  for(const c of differentClues)if(assignment[c.personIds[0]]===assignment[c.personIds[1]])return false;
  return true;
 }
 const maxNodes=options.maxNodes||250000;
 outer: for(const pairRoom of rooms){
  const soloRooms=rooms.filter(r=>r.id!==pairRoom.id);
  for(const targetId of ids)for(const spyId of ids){
   if(targetId===spyId)continue;
   for(const soloSet of combinations(soloRooms,4)){
    for(const order of permutations(soloSet)){
     const assignment={};assignment[targetId]=pairRoom.id;assignment[spyId]=pairRoom.id;
     ids.filter(id=>id!==targetId&&id!==spyId).forEach((id,i)=>assignment[id]=order[i].id);
     nodes++;if(nodes>maxNodes){exhausted=true;break outer;}
     if(matches(assignment,targetId,spyId)){
      solutions.push({targetId,spyId,roomAssignments:{...assignment}});
      if(solutions.length>=limit)break outer;
     }
    }
   }
  }
 }
 return {solutions,solutionCount:solutions.length,unique:solutions.length===1&&!exhausted,exhausted,nodes,reason:exhausted?'Search limit reached.':solutions.length===0?'No solution satisfies all clues.':solutions.length>1?'Clues allow more than one solution.':'Exactly one solution.'};
}
function clueText(clue,people,rooms){
 const person=people.find(p=>p.id===clue.personId),room=rooms.find(r=>r.id===clue.roomId);
 if(clue.type==='role-target')return 'The Target is the '+person.title+'.';
 if(clue.type==='role-spy')return 'The Spy is the '+person.title+'.';
 if(clue.type==='person-room')return 'The '+person.title+' is in the '+room.name+'.';
 if(clue.type==='same-room'){const a=people.find(p=>p.id===clue.personIds[0]),b=people.find(p=>p.id===clue.personIds[1]);return 'The '+a.title+' and the '+b.title+' are in the same room.';}
 if(clue.type==='different-room'){const a=people.find(p=>p.id===clue.personIds[0]),b=people.find(p=>p.id===clue.personIds[1]);return 'The '+a.title+' and the '+b.title+' are in different rooms.';}
 return clue.text||'';
}
function buildUniqueClues(scene,caseData,options={}){
 const people=caseData.people,rooms=scene.rooms,truth=caseData.people.reduce((out,p)=>(out[p.id]=p.roomId,out),{});
 const targetId=caseData.targetId,spyId=caseData.spyId;
 let candidates=[
  {id:'role-target',type:'role-target',personId:targetId},
  {id:'role-spy',type:'role-spy',personId:spyId},
  ...people.map(p=>({id:'room-'+p.id,type:'person-room',personId:p.id,roomId:p.roomId}))
 ];
 // The shared-room rule is a permanent case rule, not a player clue.
 const mandatory=[{id:'pair-rule',type:'case-rule',text:'The Target and Spy are the only two people in the same room.'}];
 // Remove any fact that is not needed to preserve a single room-and-role solution.
 for(let i=candidates.length-1;i>=0;i--){
  const trial=candidates.filter((_,index)=>index!==i);
  const result=solve(scene,people,trial,options);
  if(result.unique)candidates=trial;
 }
 const validation=solve(scene,people,candidates,options);
 const clues=[...mandatory,...candidates.map(c=>({...c,text:clueText(c,people,rooms)}))];
 return {clues,validation,solution:{targetId,spyId,roomAssignments:truth},scope:'unique-character-role-and-room-assignment'};
}
function validate(scene,caseData,clues,options){return solve(scene,caseData.people,clues,options);}
root.MysteryGridClueEngine=Object.freeze({solve,buildUniqueClues,validate,version:'1.0.0'});
})(window);
