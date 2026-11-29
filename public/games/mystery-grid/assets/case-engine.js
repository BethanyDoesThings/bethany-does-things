(function(root){
'use strict';
const letters=['A','B','C','D','E','F'];
const operationNames=[
'Quiet Signal','Midnight Cipher','Crimson Shadow','Vanishing Point','Silent Witness',
'Phantom Key','Broken Alibi','Glass Butterfly','Black Lantern','Final Footprint',
'Velvet Thunder','Hidden Agenda','Paper Moon','Cold Harbour','Echo Chamber',
'Copper Viper','Fading Light','False Horizon','Silver Lining','Secret Passage',
'Red Sparrow','Winter Glass','Cobalt Whisper','Ghost Protocol','Emerald Veil',
'Dark Compass','Lucky Break','Obsidian Mirror','Hollow Crown','Neon Mirage',
'Forgotten Frequency','Lasting Impression','Scarlet Thread','Blue Hour','Phantom Ledger',
'Midnight Orchard','Velvet Trap','Silent Current','Shattered Hourglass','The Missing Link',
'Golden Decoy','Shadow Circuit','Frosted Window','Secret Ingredient','Distant Thunder',
'Paper Trail','Lunar Static','The Empty Frame','Invisible Hand','Smoke and Mirrors',
'Crimson Envelope','Borrowed Time','The Quiet Room','Stolen Reflection','Northern Lights',
'False Identity','One Last Clue','The Vanishing Key','Twilight Exchange','Hidden in Plain Sight'
];
const recentOperationNames=[];
function nextOperationName(){
 const available=operationNames.filter(name=>!recentOperationNames.includes(name));
 const pool=available.length?available:operationNames;
 const name=pool[Math.floor(Math.random()*pool.length)];
 recentOperationNames.push(name);
 if(recentOperationNames.length>12)recentOperationNames.shift();
 return name;
}
const people=[
{id:'librarian',name:'Librarian',emoji:'📚',role:'Keeps the records'},
{id:'gardener',name:'Gardener',emoji:'🌱',role:'Cares for the grounds'},
{id:'clockmaker',name:'Clockmaker',emoji:'🕰️',role:'Repairs old clocks'},
{id:'artist',name:'Artist',emoji:'🎨',role:'Creates the exhibits'},
{id:'curator',name:'Curator',emoji:'🗝️',role:'Looks after the gallery'},
{id:'inventor',name:'Inventor',emoji:'🧰',role:'Builds clever devices'}
];
const layouts=[
{id:'classic',name:'Operations Complex',description:'A connected three-zone facility.',rooms:[{id:'operations',name:'Operations',color:'a'},{id:'archives',name:'Archives',color:'b'},{id:'workshop',name:'Workshop',color:'c'}],map:[
['operations','operations','operations','operations','operations','operations'],
['operations','operations','operations','archives','archives','archives'],
['operations','operations','archives','archives','archives','archives'],
['workshop','workshop','archives','archives','archives','archives'],
['workshop','workshop','workshop','workshop','archives','archives'],
['workshop','workshop','workshop','workshop','workshop','workshop']]},
{id:'estate',name:'Old Estate',description:'A stepped estate with a central hall and adjoining wings.',rooms:[{id:'hall',name:'Entrance Hall',color:'a'},{id:'library',name:'Library',color:'b'},{id:'conservatory',name:'Conservatory',color:'c'},{id:'study',name:'Private Study',color:'d'}],map:[
[null,'hall','hall','hall','hall',null],
['library','hall','hall','hall','hall','study'],
['library','library','hall','hall','study','study'],
['library','library','hall','hall','study','study'],
['library','library','conservatory','conservatory','study','study'],
[null,'conservatory','conservatory','conservatory','conservatory',null]]},
{id:'bunker',name:'Underground Bunker',description:'A branching security facility with a narrow central corridor.',rooms:[{id:'entry',name:'Entry Checkpoint',color:'a'},{id:'control',name:'Control Room',color:'b'},{id:'comms',name:'Communications',color:'c'},{id:'storage',name:'Secure Storage',color:'d'}],map:[
['entry','entry','entry',null,'control','control'],
['entry','entry','entry','control','control','control'],
['entry','entry','control','control','comms','comms'],
['storage','storage','control','control','comms','comms'],
['storage','storage','storage','control','comms','comms'],
['storage','storage','storage',null,'comms','comms']]},
{id:'airport',name:'Airport Terminal',description:'Public terminal, security and staff-only zones.',rooms:[{id:'terminal',name:'Terminal',color:'a'},{id:'security',name:'Security',color:'b'},{id:'staff',name:'Staff Area',color:'c'},{id:'baggage',name:'Baggage Hall',color:'d'}],map:[
['terminal','terminal','terminal','terminal','terminal','terminal'],
['terminal','terminal','security','security','terminal','terminal'],
['terminal','security','security','security','staff','staff'],
['baggage','baggage','security','staff','staff','staff'],
['baggage','baggage','baggage','staff','staff','staff'],
[null,'baggage','baggage','baggage','staff',null]]}
];
const objects=[
{emoji:'🛋️',name:'Sofa',cells:[[0,1],[0,2]]},{emoji:'🪴',name:'Plant',cells:[[1,4]]},
{emoji:'🗄️',name:'Filing cabinet',cells:[[2,0]]},{emoji:'📡',name:'Transmitter',cells:[[3,4]]},
{emoji:'📹',name:'Security camera',cells:[[4,1]]},{emoji:'🗃️',name:'Evidence locker',cells:[[5,3]]}
];
const permutations=a=>a.length?a.flatMap((v,i)=>permutations(a.filter((_,j)=>j!==i)).map(rest=>[v,...rest])):[[]];
const allPermutations=permutations([0,1,2,3,4,5]);
const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
function generate(layoutId){
 const layout=layouts.find(x=>x.id===layoutId)||layouts[Math.floor(Math.random()*layouts.length)];
 const validPermutations=shuffle(allPermutations.filter(cols=>cols.every((col,row)=>layout.map[row][col]!==null)));
 if(!validPermutations.length)throw new Error('This scene does not support a complete row-and-column placement.');
 const columns=validPermutations[0],targetIndex=Math.floor(Math.random()*6),spyIndex=(targetIndex+1+Math.floor(Math.random()*5))%6;
 const peopleWithPositions=people.map((p,row)=>({...p,solution:{row,col:columns[row]},room:layout.rooms.find(x=>x.id===layout.map[row][columns[row]]).name}));
 const target=peopleWithPositions[targetIndex],spy=peopleWithPositions[spyIndex];
 const pairSpace=[];people.forEach(t=>people.forEach(s=>{if(t.id!==s.id)pairSpace.push({targetId:t.id,spyId:s.id})}));
 const tests=[];
 people.filter(p=>p.id!==target.id).forEach(p=>tests.push({kind:'target-not',person:p.id,text:'The Target is not '+p.name+'.'}));
 people.filter(p=>p.id!==spy.id).forEach(p=>tests.push({kind:'spy-not',person:p.id,text:'The Spy is not '+p.name+'.'}));
 tests.push({kind:'target-room',value:target.room,text:'The Target was last seen in '+target.room+'.'});
 tests.push({kind:'target-row',value:target.solution.row,text:'The Target was recorded on row '+letters[target.solution.row]+'.'});
 tests.push({kind:'spy-room',value:spy.room,text:'The Spy was observed in '+spy.room+'.'});
 tests.push({kind:'spy-column',value:spy.solution.col,text:'The Spy crossed column '+(spy.solution.col+1)+'.'});
 tests.push({kind:'same-room',value:target.room===spy.room,text:target.room===spy.room?'The Target and Spy were in the same area.':'The Target and Spy were in different areas.'});
 function matches(pair,test){const t=peopleWithPositions.find(p=>p.id===pair.targetId),s=peopleWithPositions.find(p=>p.id===pair.spyId);if(test.kind==='target-not')return pair.targetId!==test.person;if(test.kind==='spy-not')return pair.spyId!==test.person;if(test.kind==='target-room')return t.room===test.value;if(test.kind==='target-row')return t.solution.row===test.value;if(test.kind==='spy-room')return s.room===test.value;if(test.kind==='spy-column')return s.solution.col===test.value;if(test.kind==='same-room')return (t.room===s.room)===test.value;return true}
 let remaining=pairSpace.slice(),selected=[];
 while(remaining.length>1){let best=null,bestRemaining=remaining;for(const test of tests.filter(x=>!selected.includes(x))){const filtered=remaining.filter(pair=>matches(pair,test));if(filtered.length<bestRemaining.length){best=test;bestRemaining=filtered}}if(!best)break;selected.push(best);remaining=bestRemaining}
 if(remaining.length!==1||remaining[0].targetId!==target.id||remaining[0].spyId!==spy.id)throw new Error('Could not produce a unique target and spy deduction.');
 const locationClues=peopleWithPositions.map(p=>({id:'location-'+p.id,text:p.name+' was placed at '+letters[p.solution.row]+(p.solution.col+1)+'.',type:'location'}));
 return {id:'MG-'+Math.random().toString(36).slice(2,8).toUpperCase(),title:nextOperationName(),rows:6,columns:6,layout,people:peopleWithPositions,targetId:target.id,spyId:spy.id,rooms:layout.rooms.map(x=>x.name),objects,clues:[...locationClues,...selected.map((x,i)=>({id:'role-'+(i+1),text:x.text,type:'role'}))],solutionCount:1};
}
function validatePlacements(game,placements,guessTargetId,guessSpyId){const ids=Object.keys(placements);if(ids.length!==6)return {ok:false,reason:'Place all six people on the grid first.'};if(new Set(Object.values(placements).map(p=>p.row)).size!==6||new Set(Object.values(placements).map(p=>p.col)).size!==6)return {ok:false,reason:'Each person must occupy a different row and column.'};if(!guessTargetId||!guessSpyId)return {ok:false,reason:'Select who you believe is the Target and who you believe is the Spy.'};if(guessTargetId===guessSpyId)return {ok:false,reason:'The Target and Spy must be two different people.'};const layoutCorrect=game.people.every(p=>placements[p.id]&&placements[p.id].row===p.solution.row&&placements[p.id].col===p.solution.col);return {ok:true,layoutCorrect,targetCorrect:guessTargetId===game.targetId,spyCorrect:guessSpyId===game.spyId,correct:layoutCorrect&&guessTargetId===game.targetId&&guessSpyId===game.spyId,targetId:game.targetId,spyId:game.spyId}}
root.MysteryGridEngine=Object.freeze({generate,validatePlacements,people,letters,rooms:layouts[0].rooms.map(x=>x.name),layouts,operationNames:Object.freeze(operationNames.slice()),version:'3.1.0'});
})(window);