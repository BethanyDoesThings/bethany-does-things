(function(root){
'use strict';
const key=c=>c.row+','+c.column;
const manhattan=(a,b)=>Math.abs(a.row-b.row)+Math.abs(a.column-b.column);
function direction(a,b){const dr=a.row-b.row,dc=a.column-b.column;if(dr===0&&dc===0)return 'same';if(Math.abs(dr)>Math.abs(dc))return dr<0?'north':'south';return dc<0?'west':'east';}
function solve(scene,people,clues,options={}){
 const cells=(scene.cells||[]).filter(c=>c.kind!=='corridor'&&!c.labelReserved&&!(c.blocksCharacterPlacement??!!c.objectId)&&c.roomId),rooms=(scene.rooms||[]).filter(r=>cells.some(c=>c.roomId===r.id)),objects=scene.objects||[],ids=people.map(p=>p.id),limit=options.maxSolutions||2,maxNodes=options.maxNodes||500000,solutions=[];
 if(ids.length!==6||rooms.length<5||cells.length<6)return {solutions,solutionCount:0,unique:false,exhausted:true,nodes:0,reason:'Solver requires six people, five usable rooms and six free walkable cells.'};
 const objectById=new Map(objects.map(o=>[o.id,o])),facts=clues||[],targetFacts=facts.filter(c=>c.type==='role-target'),spyFacts=facts.filter(c=>c.type==='role-spy'),relational=facts.filter(c=>['adjacent-person','direction-person'].includes(c.type)),perPerson=new Map(ids.map(id=>[id,[]]));
 for(const clue of facts)if(perPerson.has(clue.personId)&&['person-room','person-cell','adjacent-object','distance-object'].includes(clue.type))perPerson.get(clue.personId).push(clue);
 function cellMatches(cell,clue){if(clue.type==='person-room')return cell.roomId===clue.roomId;if(clue.type==='person-cell')return cell.row===clue.row&&cell.column===clue.column;const o=objectById.get(clue.objectId);if(clue.type==='adjacent-object')return !!o&&manhattan(cell,o)===1;if(clue.type==='distance-object')return !!o&&manhattan(cell,o)===clue.distance;return true;}
 const candidates=new Map(ids.map(id=>[id,cells.filter(cell=>perPerson.get(id).every(clue=>cellMatches(cell,clue)))]));
 function relationalMatch(a){for(const clue of relational){const x=a[clue.personId],y=a[clue.otherPersonId];if(!x||!y)continue;if(clue.type==='adjacent-person'&&manhattan(x,y)!==1)return false;if(clue.type==='direction-person'&&direction(x,y)!==clue.direction)return false;}return true;}
 const rolesMatch=(t,s)=>targetFacts.every(c=>c.personId===t)&&spyFacts.every(c=>c.personId===s);
 let nodes=0,exhausted=false;
 outer:for(const targetId of ids)for(const spyId of ids){if(targetId===spyId||!rolesMatch(targetId,spyId))continue;const remaining=ids.filter(id=>id!==targetId&&id!==spyId);
  for(const pairRoom of rooms){const tc=candidates.get(targetId).filter(c=>c.roomId===pairRoom.id),sc=candidates.get(spyId).filter(c=>c.roomId===pairRoom.id);
   for(const targetCell of tc)for(const spyCell of sc){if(key(targetCell)===key(spyCell))continue;const assignment={[targetId]:targetCell,[spyId]:spyCell};if(!relationalMatch(assignment))continue;const used=new Set([key(targetCell),key(spyCell)]),usedRooms=new Set([pairRoom.id]);
    function place(index){if(solutions.length>=limit||exhausted)return;if(index===remaining.length){nodes++;if(nodes>maxNodes){exhausted=true;return;}if(relationalMatch(assignment))solutions.push({targetId,spyId,positions:Object.fromEntries(ids.map(id=>[id,{row:assignment[id].row,column:assignment[id].column,roomId:assignment[id].roomId}]))});return;}
     const id=remaining[index],choices=candidates.get(id).filter(c=>!used.has(key(c))&&!usedRooms.has(c.roomId));for(const cell of choices){nodes++;if(nodes>maxNodes){exhausted=true;return;}assignment[id]=cell;used.add(key(cell));usedRooms.add(cell.roomId);if(relationalMatch(assignment))place(index+1);used.delete(key(cell));usedRooms.delete(cell.roomId);delete assignment[id];if(solutions.length>=limit||exhausted)return;}
    }place(0);if(solutions.length>=limit||exhausted)break outer;
   }
  }
 }
 return {solutions,solutionCount:solutions.length,unique:solutions.length===1&&!exhausted,exhausted,nodes,reason:exhausted?'Search limit reached.':solutions.length===0?'No placement satisfies all clues.':solutions.length>1?'Clues allow more than one complete placement.':'Exactly one complete placement.'};
}
function clueText(c,people,rooms,objects){const p=people.find(x=>x.id===c.personId),o=people.find(x=>x.id===c.otherPersonId),room=rooms.find(x=>x.id===c.roomId),obj=objects.find(x=>x.id===c.objectId);if(c.type==='role-target')return 'The Target is the '+p.title+'.';if(c.type==='role-spy')return 'The Spy is the '+p.title+'.';if(c.type==='person-room')return 'The '+p.title+' is in the '+room.name+'.';if(c.type==='person-cell')return 'The '+p.title+' is at grid position '+String.fromCharCode(65+c.column)+(c.row+1)+'.';if(c.type==='adjacent-object')return 'The '+p.title+' is next to the '+obj.name+'.';if(c.type==='distance-object')return 'The '+p.title+' is '+c.distance+' squares away from the '+obj.name+'.';if(c.type==='adjacent-person')return 'The '+p.title+' is directly beside the '+o.title+'.';if(c.type==='direction-person')return 'The '+p.title+' is to the '+c.direction+' of the '+o.title+'.';return c.text||'';}
function buildUniqueClues(scene,caseData,options={}){const people=caseData.people,rooms=scene.rooms,objects=scene.objects||[],truth=new Map(people.map(p=>[p.id,{row:p.row,column:p.column,roomId:p.roomId}]));let candidates=[{id:'role-target',type:'role-target',personId:caseData.targetId},{id:'role-spy',type:'role-spy',personId:caseData.spyId}],spatial=[];
 for(const p of people){const pos=truth.get(p.id),near=objects.filter(o=>manhattan(pos,o)===1);near.forEach(o=>spatial.push({id:'adj-'+p.id+'-'+o.id,type:'adjacent-object',personId:p.id,objectId:o.id}));if(!near.length&&objects.length){const closest=objects.map(o=>({o,d:manhattan(pos,o)})).sort((a,b)=>a.d-b.d)[0];if(closest)spatial.push({id:'dist-'+p.id+'-'+closest.o.id,type:'distance-object',personId:p.id,objectId:closest.o.id,distance:closest.d});}}
 for(const a of people)for(const b of people){if(a.id===b.id)continue;const pa=truth.get(a.id),pb=truth.get(b.id),d=manhattan(pa,pb);if(d===1)spatial.push({id:'near-'+a.id+'-'+b.id,type:'adjacent-person',personId:a.id,otherPersonId:b.id});else spatial.push({id:'dir-'+a.id+'-'+b.id,type:'direction-person',personId:a.id,otherPersonId:b.id,direction:direction(pa,pb)});}
 for(const p of people)candidates.push(...spatial.filter(c=>c.personId===p.id));
 for(const p of people)candidates.push({id:'cell-'+p.id,type:'person-cell',personId:p.id,row:p.row,column:p.column});
 for(let i=candidates.length-1;i>=2;i--){const trial=candidates.filter((_,j)=>j!==i);if(solve(scene,people,trial,options).unique)candidates=trial;}
 const validation=solve(scene,people,candidates,options);
 return {clues:candidates.map(c=>({...c,text:clueText(c,people,rooms,objects)})),validation,solution:{targetId:caseData.targetId,spyId:caseData.spyId,positions:Object.fromEntries(people.map(p=>[p.id,{row:p.row,column:p.column,roomId:p.roomId}]))},scope:'unique-character-role-room-and-exact-cell-placement'};
}
function validate(scene,caseData,clues,options){return solve(scene,caseData.people,clues,options);}
root.MysteryGridClueEngine=Object.freeze({solve,buildUniqueClues,validate,version:'2.0.0'});
})(window);
