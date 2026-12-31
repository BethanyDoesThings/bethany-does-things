'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const context={window:{}};
for(const file of ['occupancy.js','spatial-relations.js','investigation-solver.js','clue-selector.js','investigation-truth-check.js'])
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../public/games/deducto/validators',file),'utf8'),context);
const {DeductoSpatial:Spatial,DeductoInvestigationSolver:Solver,DeductoClueSelector:Selector,DeductoTruthCheck:Truth}=context.window;

const grid=(rows,columns,room=()=>'A')=>Array.from({length:rows*columns},(_,i)=>{const row=Math.floor(i/columns),column=i%columns;return {row,column,floor:'GF',roomId:room(row,column),countsAsRoom:true,blocked:false,characterAllowed:true};});
const at=(cells,row,column)=>cells.find(c=>c.row===row&&c.column===column);
const same=(a,b)=>a.row===b.row&&a.column===b.column;
// Candidate clues are synthetic "stand on one of these squares" clues, solved by the real solver.
function setup(people,cells,evidence=[]){
 const extra=new Map();
 const clue=(personId,squares,family='object-direction')=>{const id='e'+extra.size;extra.set(id,squares);return {type:'object-direction',personId,objectId:id,relation:'next-to',family,candidates:squares};};
 const options=(clues,more)=>({people,cells,clues,activeFloorKey:'GF',nodeLimit:1e6,
  evidence:evidence.concat([...extra].map(([objectId,squares])=>({objectId,squares}))),
  objectRelation:(cell,o)=>o.squares.some(s=>same(s,cell))?'next-to':'not-related',...more});
 const solve=async(clues,more)=>Solver.solve(options(clues,more));
 const accepts=(c,cell)=>c.candidates.some(s=>same(s,cell));
 return {clue,solve,accepts,options};
}
const run=(s,people,cells,pool,truth,more={})=>Selector.select({people,pool,truth,squares:cells,accepts:s.accepts,solve:s.solve,familyOf:c=>c.family,...more});

test('barred squares narrow one person only, and do not change the board',()=>{
 const cells=grid(2,2),people=[{id:'v'},{id:'a'}],before=JSON.stringify(cells);
 const all=Solver.solve({people,cells,clues:[],evidence:[],activeFloorKey:'GF',maxSolutions:100});
 assert.equal(all.solutionCount,4);
 const barred=Solver.solve({people,cells,clues:[],evidence:[],activeFloorKey:'GF',maxSolutions:100,excluded:[{personId:'v',floor:'GF',row:0,column:0}]});
 assert.equal(barred.solutionCount,3);
 assert.ok(barred.solutions.every(s=>!same(s.find(x=>x.personId==='v').cell,{row:0,column:0})));
 assert.ok(barred.solutions.some(s=>same(s.find(x=>x.personId==='a').cell,{row:0,column:0})),'others may still use the square');
 assert.equal(JSON.stringify(cells),before);
});
test('reaching the solution limit is reported as an incomplete search',()=>{
 const cells=grid(5,5),people=[{id:'v'},{id:'a'}];
 const capped=Solver.solve({people,cells,clues:[],evidence:[],activeFloorKey:'GF',maxSolutions:32,nodeLimit:1e6});
 assert.equal(capped.solutionCount,32);assert.equal(capped.status,'MULTIPLE');assert.equal(capped.complete,false);
 const full=Solver.solve({people,cells,clues:[],evidence:[],activeFloorKey:'GF',maxSolutions:1e6,nodeLimit:1e6});
 assert.equal(full.complete,true);assert.equal(full.solutionCount,400);
 assert.equal(Solver.solve({people,cells,clues:[],evidence:[],activeFloorKey:'GF',nodeLimit:1}).complete,false);
});

// A selector run whose first screenful of solutions cannot be told apart by any
// clue, while a later one can. The solver stand-in shows only the first kind
// until asked a direct question.
test('a capped list of inseparable solutions is not mistaken for the end of the search',async()=>{
 const people=[{id:'v'},{id:'a'}],cells=grid(8,8),truth=new Map([['v',at(cells,0,0)],['a',at(cells,1,1)]]);
 const s=setup(people,cells);
 const pool=[s.clue('v',[at(cells,0,0),at(cells,0,2),at(cells,2,0)]),s.clue('a',[at(cells,1,1),at(cells,1,3)]),
  s.clue('a',[at(cells,1,1),at(cells,3,3),at(cells,5,5)])];
 const hidden=[[{personId:'v',cell:at(cells,0,0)},{personId:'a',cell:at(cells,1,1)}]];
 let shown=0;
 const solve=async(clues,more)=>{
  if(more.stopAfterFirst)return s.solve(clues,more);
  const real=await s.solve(clues,{...more,maxSolutions:1000});
  if(real.status==='UNIQUE')return real;
  shown++;return {...real,solutions:hidden,solutionCount:1,status:'MULTIPLE',complete:false};
 };
 const result=await run({...s,solve},people,cells,pool,truth);
 assert.ok(shown>0);
 assert.equal(result.selected.length,3,'the third clue is found by asking about it directly');
 assert.notEqual(result.proof,'unique','two arrangements still fit');
});
test('the selector reaches unique when the candidate pool allows it',async()=>{
 const people=[{id:'v'},{id:'a'},{id:'b'}],cells=grid(4,4,(row)=>row<2?'A':'B');
 const truth=new Map([['v',at(cells,0,0)],['a',at(cells,1,1)],['b',at(cells,2,2)]]);
 const s=setup(people,cells);
 const pool=people.flatMap(p=>{const t=truth.get(p.id);return [s.clue(p.id,cells.filter(c=>c.roomId===t.roomId),'combined-spatial'),s.clue(p.id,cells.filter(c=>c.row===t.row)),s.clue(p.id,cells.filter(c=>c.column===t.column),'architectural-direction')];});
 const result=await run(s,people,cells,pool,truth);
 assert.equal(result.proof,'unique');assert.equal(result.result.complete,true);
 assert.equal(new Set(result.selected.map(c=>c.personId)).size,3);
 const again=await run(s,people,cells,pool,truth);
 assert.deepEqual(again.selected.map(c=>c.objectId),result.selected.map(c=>c.objectId),'repeatable');
});
test('pool-exhausted is reported when no clue can separate the solutions',async()=>{
 const people=[{id:'v'},{id:'a'}],cells=grid(8,8),truth=new Map([['v',at(cells,0,0)],['a',at(cells,1,1)]]),s=setup(people,cells);
 const pool=[s.clue('v',cells),s.clue('a',cells)];
 const result=await run(s,people,cells,pool,truth);
 assert.equal(result.proof,'pool-exhausted');assert.equal(result.selected.length,2);
});
test('a search that runs out of budget is reported as unproven, never unique',async()=>{
 const people=[{id:'v'},{id:'a'}],cells=grid(8,8),truth=new Map([['v',at(cells,0,0)],['a',at(cells,1,1)]]),s=setup(people,cells);
 const pool=[s.clue('v',cells),s.clue('a',cells),s.clue('a',[at(cells,1,1),at(cells,2,2)])];
 const result=await run({...s,solve:(clues,more)=>s.solve(clues,{...more,nodeLimit:1})},people,cells,pool,truth);
 assert.equal(result.proof,'unproven');
});

// Character diagonals. r is pinned down; a is free between two squares.
function characterCase(pinReference){
 const people=[{id:'v'},{id:'r'},{id:'a'}],cells=grid(5,5,(row,column)=>row<4?'A':'B');
 const truth=new Map([['r',at(cells,3,0)],['a',at(cells,1,2)],['v',at(cells,4,4)]]);
 const s=setup(people,cells);
 const pool=[s.clue('v',[at(cells,4,4),at(cells,4,3)]),
  s.clue('r',pinReference?[at(cells,3,0)]:[at(cells,3,0),at(cells,2,0)]),s.clue('a',[at(cells,1,2),at(cells,0,1)])];
 const spatial=Spatial.create(cells);
 const characterClues=(subject,reference)=>Selector.characterClues({subject,reference,subjectCell:truth.get(subject),referenceCell:truth.get(reference),spatial,squares:cells,relations:[...Spatial.DIAGONALS,Spatial.ADJACENT_DIAGONAL]});
 return {people,cells,truth,s,pool,characterClues};
}
test('a character diagonal is used once its reference position is proven',async()=>{
 const c=characterCase(true);
 const result=await run(c.s,c.people,c.cells,c.pool,c.truth,{characterClues:c.characterClues});
 const used=result.selected.filter(q=>q.type==='character-relative');
 assert.ok(used.length>=1);
 assert.equal(used[0].personId,'a');assert.equal(used[0].otherPersonId,'r');assert.equal(used[0].relation,'northeast');
 assert.equal((await Selector.verifyReferences({clues:result.selected,truth:c.truth,solve:c.s.solve})).ok,true);
});
test('a character clue cannot use an unproven reference',async()=>{
 const c=characterCase(false),clue={type:'character-relative',personId:'a',otherPersonId:'r',relation:'northeast',candidates:[]};
 const check=await Selector.verifyReferences({clues:c.pool.concat(clue),truth:c.truth,solve:c.s.solve});
 assert.equal(check.ok,false);assert.equal(check.failed,clue);
 const result=await run(c.s,c.people,c.cells,c.pool,c.truth,{characterClues:c.characterClues});
 assert.ok(result.selected.every(q=>q.otherPersonId!=='r'),'r is never used as a reference');
});
test('two character clues cannot prove each other',async()=>{
 const c=characterCase(false);
 const circle=[{type:'character-relative',personId:'a',otherPersonId:'r',relation:'northeast'},{type:'character-relative',personId:'r',otherPersonId:'a',relation:'southwest'}];
 assert.equal((await Selector.verifyReferences({clues:c.pool.concat(circle),truth:c.truth,solve:c.s.solve})).ok,false);
});
test('an immediate diagonal clue never leaves only one square to stand on',()=>{
 const cells=grid(5,5),spatial=Spatial.create(cells),base={subject:'a',reference:'r',subjectCell:at(cells,1,1),referenceCell:at(cells,2,2),spatial,squares:cells,relations:['northwest','diagonally-adjacent']};
 // Named immediate directions are never offered; adjacency has four squares.
 assert.deepEqual(Array.from(Selector.characterClues(base),q=>q.relation),['northwest','diagonally-adjacent']);
 const onlyOne=cells.filter(c=>!['1,3','3,1','3,3','0,0'].includes(c.row+','+c.column));
 assert.equal(Selector.characterClues({...base,standable:onlyOne}).length,0);
});
test('the solver refuses a character relationship it does not know',()=>{
 const cells=grid(3,3);
 assert.throws(()=>Solver.solve({people:[{id:'v'},{id:'a'}],cells,evidence:[],activeFloorKey:'GF',clues:[{type:'character-relative',personId:'a',otherPersonId:'v',relation:'near'}]}),/Unknown character relationship/);
});
test('the solver uses the shared geometry for diagonal object clues',()=>{
 const cells=grid(4,4),evidence=[{objectId:'o',roomId:'A',row:3,column:0,floor:'GF'}];
 const squares=relation=>new Set(Solver.solve({people:[{id:'v'},{id:'a'}],cells,evidence,activeFloorKey:'GF',maxSolutions:1e4,clues:[{type:'object-direction',personId:'v',objectId:'o',relation}]}).solutions.map(s=>{const c=s.find(x=>x.personId==='v').cell;return c.row+','+c.column;}));
 assert.deepEqual([...squares('northeast')].sort(),['0,3','1,2','2,1']);
 assert.deepEqual([...squares('diagonally-adjacent')],['2,1']);
});
test('clue validation finds clues that are not true for the hidden answer',()=>{
 const cells=grid(4,4),truth={victimId:'v',placements:[{personId:'v',row:1,column:2,floor:'GF'},{personId:'a',row:0,column:1,floor:'GF'}],evidence:[{objectId:'o',roomId:'A',row:3,column:0,floor:'GF'}]};
 const good=[{type:'object-direction',personId:'v',objectId:'o',relation:'northeast'},{type:'character-relative',personId:'a',otherPersonId:'v',relation:'diagonally-adjacent'}];
 const bad=[{type:'object-direction',personId:'a',objectId:'o',relation:'northeast'},{type:'character-relative',personId:'v',otherPersonId:'a',relation:'northeast'}];
 assert.deepEqual(Array.from(Truth.checkClues(good.concat(bad),truth,cells)),bad);
});
