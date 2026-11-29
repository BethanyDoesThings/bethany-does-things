(function(root){
'use strict';
const letters=['A','B','C','D','E','F'];
const people=[
{id:'librarian',name:'Librarian',emoji:'📚',role:'Keeps the records'},
{id:'gardener',name:'Gardener',emoji:'🌱',role:'Cares for the grounds'},
{id:'clockmaker',name:'Clockmaker',emoji:'🕰️',role:'Repairs old clocks'},
{id:'artist',name:'Artist',emoji:'🎨',role:'Creates the exhibits'},
{id:'curator',name:'Curator',emoji:'🗝️',role:'Looks after the gallery'},
{id:'inventor',name:'Inventor',emoji:'🧰',role:'Builds clever devices'}
];
const rooms=['Operations','Archives','Workshop'];
const roomForRow=row=>rooms[Math.floor(row/2)];
const permutations=a=>a.length?a.flatMap((v,i)=>permutations(a.filter((_,j)=>j!==i)).map(rest=>[v,...rest])):[[]];
const allPermutations=permutations([0,1,2,3,4,5]);
const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
function generate(){
 const columns=shuffle([0,1,2,3,4,5]),targetIndex=Math.floor(Math.random()*6),spyIndex=(targetIndex+1+Math.floor(Math.random()*5))%6;
 const peopleWithPositions=people.map((p,row)=>({...p,solution:{row,col:columns[row]},room:roomForRow(row)}));
 const target=peopleWithPositions[targetIndex],spy=peopleWithPositions[spyIndex];
 const pairSpace=[];people.forEach(t=>people.forEach(s=>{if(t.id!==s.id)pairSpace.push({targetId:t.id,spyId:s.id})}));
 const tests=[];
 people.filter(p=>p.id!==target.id).forEach(p=>tests.push({id:'target-not-'+p.id,kind:'target-not',person:p.id,text:'The target is not '+p.name+'.'}));
 people.filter(p=>p.id!==spy.id).forEach(p=>tests.push({id:'spy-not-'+p.id,kind:'spy-not',person:p.id,text:'The spy is not '+p.name+'.'}));
 tests.push({id:'target-room',kind:'target-room',value:target.room,text:'The target was last seen in the '+target.room+' section.'});
 tests.push({id:'target-row',kind:'target-row',value:target.solution.row,text:'The target was recorded on row '+letters[target.solution.row]+'.'});
 tests.push({id:'spy-room',kind:'spy-room',value:spy.room,text:'The spy was observed in the '+spy.room+' section.'});
 tests.push({id:'spy-column',kind:'spy-column',value:spy.solution.col,text:'The spy crossed column '+(spy.solution.col+1)+'.'});
 tests.push({id:'same-room',kind:'same-room',value:target.room===spy.room,text:target.room===spy.room?'The target and spy were in the same section.':'The target and spy were in different sections.'});
 function matches(pair,test){
 const t=peopleWithPositions.find(p=>p.id===pair.targetId),s=peopleWithPositions.find(p=>p.id===pair.spyId);
 if(test.kind==='target-not')return pair.targetId!==test.person;
 if(test.kind==='spy-not')return pair.spyId!==test.person;
 if(test.kind==='target-room')return t.room===test.value;
 if(test.kind==='target-row')return t.solution.row===test.value;
 if(test.kind==='spy-room')return s.room===test.value;
 if(test.kind==='spy-column')return s.solution.col===test.value;
 if(test.kind==='same-room')return (t.room===s.room)===test.value;
 return true;
 }
 let remaining=pairSpace.slice(),selected=[];
 while(remaining.length>1){
  let best=null,bestRemaining=remaining;
  for(const test of tests.filter(x=>!selected.includes(x))){
   const filtered=remaining.filter(pair=>matches(pair,test));
   if(filtered.length<bestRemaining.length){best=test;bestRemaining=filtered}
  }
  if(!best)break;
  selected.push(best);remaining=bestRemaining;
 }
 if(remaining.length!==1||remaining[0].targetId!==target.id||remaining[0].spyId!==spy.id)throw new Error('Could not produce a unique target and spy deduction.');
 const locationClues=peopleWithPositions.map(p=>({id:'location-'+p.id,text:p.name+' was placed at '+letters[p.solution.row]+(p.solution.col+1)+'.',type:'location'}));
 return {id:'MG-'+Math.random().toString(36).slice(2,8).toUpperCase(),title:'Operation: Quiet Signal',rows:6,columns:6,people:peopleWithPositions,targetId:target.id,spyId:spy.id,rooms,clues:[...locationClues,...selected.map((x,i)=>({id:'role-'+(i+1),text:x.text,type:'role'}))],solutionCount:1};
}
function validatePlacements(game,placements,guessTargetId,guessSpyId){
 const ids=Object.keys(placements);if(ids.length!==6)return {ok:false,reason:'Place all six people on the grid first.'};
 if(new Set(Object.values(placements).map(p=>p.row)).size!==6||new Set(Object.values(placements).map(p=>p.col)).size!==6)return {ok:false,reason:'Each person must occupy a different row and column.'};
 if(!guessTargetId||!guessSpyId)return {ok:false,reason:'Select who you believe is the Target and who you believe is the Spy.'};
 if(guessTargetId===guessSpyId)return {ok:false,reason:'The Target and Spy must be two different people.'};
 const layoutCorrect=game.people.every(p=>placements[p.id]&&placements[p.id].row===p.solution.row&&placements[p.id].col===p.solution.col);
 const targetCorrect=guessTargetId===game.targetId,spyCorrect=guessSpyId===game.spyId;
 return {ok:true,layoutCorrect,targetCorrect,spyCorrect,correct:layoutCorrect&&targetCorrect&&spyCorrect,actualTargetId:game.targetId,actualSpyId:game.spyId};
}
root.MysteryGridEngine=Object.freeze({generate,validatePlacements,people,letters,rooms,version:'2.0.0'});
})(window);