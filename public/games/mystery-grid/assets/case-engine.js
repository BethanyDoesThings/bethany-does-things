(function(root){
'use strict';
const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const difficultyProfiles={
 easy:{label:'Easy',rows:6,columns:6,geometry:'square',buildingScale:'single-building',roomComplexity:1,clueComplexity:1,description:'A compact 6 × 6 floor plan with familiar rooms and straightforward clues.'},
 standard:{label:'Standard',rows:10,columns:10,geometry:'square',buildingScale:'large-building',roomComplexity:2,clueComplexity:2,description:'A 10 × 10 building with more rooms, connected areas and linked clues.'},
 hard:{label:'Hard',rows:16,columns:16,geometry:'square',buildingScale:'multi-section',roomComplexity:3,clueComplexity:3,description:'A 16 × 16 floor plan with advanced room groups, wings and restricted areas.'},
 'extra-hard':{label:'Extra Hard',rows:16,columns:16,geometry:'overlapping-modules',central:{rows:10,columns:10},modules:{rows:6,columns:6,count:4,anchors:['north-west','north-east','south-west','south-east'],overlap:true},buildingScale:'complex-campus',roomComplexity:4,clueComplexity:4,description:'A composite building: a 10 × 10 central grid overlapped by four 6 × 6 corner sections.'}
};
const advancedBuildings=[
{id:'multi-wing-estate',name:'Multi-Wing Estate',theme:'estate',buildingType:'multi-wing',roomSet:['Grand Entrance','West Library','East Gallery','Conservatory','Private Study','Ballroom','Servants’ Corridor','Cellar','East Tower','West Tower']},
{id:'research-facility',name:'Research Facility',theme:'research',buildingType:'research-campus',roomSet:['Reception','Main Laboratory','Clean Room','Analysis Lab','Specimen Storage','Control Centre','Medical Bay','Server Room','Observation Gallery','Secure Archive']},
{id:'underground-complex',name:'Underground Complex',theme:'bunker',buildingType:'underground-complex',roomSet:['Entry Checkpoint','Central Control','Communications Hub','Power Station','Reactor Chamber','Medical Bay','Barracks','Armoury','Secure Storage','Maintenance Tunnel']},
{id:'interconnected-offices',name:'Interconnected Office Buildings',theme:'workplace',buildingType:'connected-buildings',roomSet:['Main Reception','North Office','South Office','Boardroom','Records Department','Executive Suite','IT Operations','Staff Lounge','Security Office','Skybridge Corridor']}
];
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
 const locationClues=peopleWithPositions.map(person=>{
  const adjacent=objects.find(object=>object.cells.some(([or,oc])=>Math.abs(or-person.solution.row)+Math.abs(oc-person.solution.col)===1));
  const text=adjacent
   ? 'The '+person.name+' is next to '+( /^[aeiou]/i.test(adjacent.name)?'an ':'a ')+adjacent.name.toLowerCase()+'.'
   : 'The '+person.name+' is in the '+person.room+'.';
  return {id:'clue-'+person.id,personId:person.id,text,type:'relationship'};
 });
 return {id:'MG-'+Math.random().toString(36).slice(2,8).toUpperCase(),title:nextOperationName(),rows:6,columns:6,layout,people:peopleWithPositions,targetId:target.id,spyId:spy.id,rooms:layout.rooms.map(x=>x.name),objects,clues:locationClues,solutionCount:1};
}
function validatePlacements(game,placements,guessTargetId,guessSpyId){const ids=Object.keys(placements);if(ids.length!==6)return {ok:false,reason:'Place all six people on the grid first.'};if(new Set(Object.values(placements).map(p=>p.row)).size!==6||new Set(Object.values(placements).map(p=>p.col)).size!==6)return {ok:false,reason:'Each person must occupy a different row and column.'};if(!guessTargetId||!guessSpyId)return {ok:false,reason:'Select who you believe is the Target and who you believe is the Spy.'};if(guessTargetId===guessSpyId)return {ok:false,reason:'The Target and Spy must be two different people.'};const layoutCorrect=game.people.every(p=>placements[p.id]&&placements[p.id].row===p.solution.row&&placements[p.id].col===p.solution.col);return {ok:true,layoutCorrect,targetCorrect:guessTargetId===game.targetId,spyCorrect:guessSpyId===game.spyId,correct:layoutCorrect&&guessTargetId===game.targetId&&guessSpyId===game.spyId,targetId:game.targetId,spyId:game.spyId}}
root.MysteryGridEngine=Object.freeze({generate,validatePlacements,people,letters,rooms:layouts[0].rooms.map(x=>x.name),layouts,operationNames:Object.freeze(operationNames.slice()),difficultyProfiles:Object.freeze(difficultyProfiles),advancedBuildings:Object.freeze(advancedBuildings),version:'3.3.0'});
})(window);