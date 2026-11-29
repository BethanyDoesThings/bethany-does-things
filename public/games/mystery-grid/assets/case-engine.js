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
const roomForRow=row=>Math.floor(row/2);
const permutations=a=>a.length? a.flatMap((v,i)=>permutations(a.filter((_,j)=>j!==i)).map(rest=>[v,...rest])):[[]];
const allPermutations=permutations([0,1,2,3,4,5]);
const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
function generate(){
 let solution=shuffle(allPermutations)[0];
 let targetCol=solution[Math.floor(Math.random()*6)];
 let possibleRows=letters.map((_,i)=>i).filter(r=>solution[r]!==targetCol);
 let targetRow=possibleRows[Math.floor(Math.random()*possibleRows.length)];
 const constraints=[];
 function countSolutions(){return allPermutations.filter(perm=>constraints.every(c=>perm[people.findIndex(p=>p.id===c.person)]===c.value))}
 const clueTemplates=[
  (p,col)=>p.name+' was recorded in column '+(col+1)+'.',
  (p,col)=>'The observation log places the '+p.name.toLowerCase()+' in column '+(col+1)+'.',
  (p,col)=>'Column '+(col+1)+' was the only column where the '+p.name.toLowerCase()+' was seen.'
 ];
 people.forEach((p,row)=>constraints.push({person:p.id,kind:'column',value:solution[row],text:clueTemplates[Math.floor(Math.random()*clueTemplates.length)](p,solution[row])}));
 for(const clue of shuffle(constraints)){const index=constraints.indexOf(clue);constraints.splice(index,1);if(countSolutions().length!==1)constraints.splice(index,0,clue)}
 const clues=constraints.map((c,i)=>({id:'clue-'+(i+1),text:c.text}));
 const answers=countSolutions();
 if(answers.length!==1)throw new Error('Could not generate a unique spy case.');
 const spyRow=solution.findIndex(c=>c===targetCol);
 return {id:'MG-'+Math.random().toString(36).slice(2,8).toUpperCase(),title:'Operation: Quiet Signal',rows:6,columns:6,people:people.map((p,row)=>({...p,solution:{row,col:solution[row]}})),target:{row:targetRow,col:targetCol,room:rooms[roomForRow(targetRow)]},spyId:people[spyRow].id,rooms,clues,solutionCount:answers.length};
}
function validatePlacements(game,placements){
 const ids=Object.keys(placements);if(ids.length!==6)return {ok:false,reason:'Place all six associates first.'};
 const values=Object.values(placements);const rows=values.map(p=>p.row),cols=values.map(p=>p.col);
 if(new Set(rows).size!==6)return {ok:false,reason:'Two associates cannot occupy the same row.'};
 if(new Set(cols).size!==6)return {ok:false,reason:'Two associates cannot occupy the same column.'};
 const contact=ids.find(id=>placements[id].col===game.target.col);const layoutCorrect=game.people.every(p=>placements[p.id]&&placements[p.id].col===p.solution.col);
 return {ok:true,spyId:contact||null,correct:contact===game.spyId&&layoutCorrect,layoutCorrect};
}
root.MysteryGridEngine=Object.freeze({generate,validatePlacements,people,letters,rooms,version:'1.0.0'});
})(window);