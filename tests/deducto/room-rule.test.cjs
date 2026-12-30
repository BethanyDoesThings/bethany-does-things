'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const context={window:{}};
for(const file of ['validators/character-placement.js','validators/character-square-coverage-validator.js','placement-engine.js'])
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../public/games/deducto',file),'utf8'),context);
const {DeductoCharacterPlacement:placement,DeductoCharacterSquareValidator:coverage,DeductoPlacementEngine:engine}=context.window;
const rng=seed=>()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
// size x size board split into vertical strips; strips listed in "open" are exterior.
const board=(size,strips,open=[])=>Array.from({length:size*size},(_,i)=>{const n=Math.floor((i%size)*strips/size);return{row:Math.floor(i/size),column:i%size,floor:'GF',roomId:'S'+n,countsAsRoom:!open.includes(n),characterAllowed:true,blocked:false};});

function assertLegal(cells,list){
 const used=list.map(p=>cells[p.index]);
 assert.equal(new Set(used.map(c=>c.row)).size,used.length);assert.equal(new Set(used.map(c=>c.column)).size,used.length);
 const count={};used.filter(c=>c.countsAsRoom).forEach(c=>count[c.roomId]=(count[c.roomId]||0)+1);
 assert.equal(Object.values(count).filter(n=>n===2).length,1);
 assert.equal(used[0].roomId,used[1].roomId);assert.equal(used[0].countsAsRoom,true);
}
// size x size board cut into blocks, so that rooms share rows and columns.
const blocks=(size,down,across,open=[])=>Array.from({length:size*size},(_,i)=>{const row=Math.floor(i/size),column=i%size,n=Math.floor(row*down/size)*across+Math.floor(column*across/size);return{row,column,floor:'GF',roomId:'B'+n,countsAsRoom:!open.includes(n),characterAllowed:true,blocked:false};});
test('cast size is bounded by rows and columns, not by room count',()=>{
 for(const strips of [2,4,8])assert.equal(placement.capacity(board(8,strips),()=>true).maximum,8);
});
test('generated arrangements always obey the room rule, using full casts',()=>{
 let crowded=0;
 for(const [size,down,across,open] of [[8,2,4,[7]],[12,3,3,[]],[16,4,4,[15]],[20,4,5,[]],[40,6,6,[]]]){
  const cells=blocks(size,down,across,open);
  for(let seed=1;seed<=15;seed++){
   const r=placement.find({cells,eligible:()=>true,count:size,random:rng(seed)});assert.ok(r.placements,`no arrangement ${size}/${down}x${across}`);
   assert.equal(r.placements.length,size);assertLegal(cells,r.placements);
   const count={};r.placements.forEach(p=>count[p.roomId]=(count[p.roomId]||0)+1);if(Object.values(count).some(n=>n>2))crowded++;
  }
  assert.equal(placement.largest({cells,eligible:()=>true,random:rng(3)}),size);
 }
 assert.ok(crowded>0);
});
test('room shape can force the automatic cast below the number of rows',()=>{
 // Four rooms two columns wide hold at most two each, so only the pair room may hold two: 2+1+1+1.
 assert.equal(placement.find({cells:board(8,4),eligible:()=>true,count:6,random:rng(1)}).placements,null);
 assert.equal(placement.largest({cells:board(8,4),eligible:()=>true,random:rng(1)}),5);
});
test('impossible casts return no arrangement',()=>{
 const oneRoom=board(5,1);
 assert.equal(placement.find({cells:oneRoom,eligible:()=>true,count:3,random:rng(1)}).placements,null);   // third would join the pair
 assert.equal(placement.find({cells:board(6,2),eligible:()=>true,count:4,random:rng(1)}).placements,null); // the other two would form a second pair
 assert.equal(placement.find({cells:board(8,4),eligible:()=>true,count:9,random:rng(1)}).placements,null);  // more than rows
});

test('final check and coverage check apply the same room rule',()=>{
 const cells=board(5,5),spots=[0,6,12,18,24],people=['culprit','victim','a','b','c'].map(id=>({id}));
 const run=(rooms,open=[])=>{
  const custom=cells.map((c,i)=>{const k=spots.indexOf(i);return k<0?c:{...c,roomId:rooms[k],countsAsRoom:!open.includes(rooms[k])};});
  const game=engine.create({rows:5,columns:5,cells:custom,people,victimId:'victim',culpritId:'culprit'});
  people.forEach((p,k)=>{game.togglePossible(p.id,spots[k]);assert.equal(game.confirm(p.id,spots[k]).ok,true);});
  const report=coverage.validate({cells:custom,people,placements:people.map((p,k)=>({personId:p.id,index:spots[k]})),culpritId:'culprit',victimId:'victim',expectedCharacterCount:5,objects:[]});
  return [game.validateFinal().ok,report.ok];
 };
 assert.deepEqual(run(['A','A','B','C','D']),[true,true]);
 assert.deepEqual(run(['A','A','B','B','B']),[true,true]);   // three elsewhere is allowed
 assert.deepEqual(run(['A','A','B','B','C']),[false,false]); // second pair
 assert.deepEqual(run(['A','A','A','B','C']),[false,false]); // victim's room holds three
 assert.deepEqual(run(['A','A','x','x','C'],['x']),[true,true]);
});

test('placement keeps rows, columns and rooms separate on each floor',()=>{
 const floor=name=>blocks(8,2,4).map(c=>({...c,floor:name})),cells=[...floor('GF'),...floor('UF')];
 assert.equal(placement.capacity(cells,()=>true).maximum,16);
 for(let seed=1;seed<=30;seed++){
  const r=placement.find({cells,eligible:()=>true,count:13,random:rng(seed)});assert.ok(r.placements);
  const used=r.placements.map(p=>cells[p.index]);
  assert.equal(new Set(used.map(c=>c.floor+c.row)).size,13);assert.equal(new Set(used.map(c=>c.floor+'/'+c.column)).size,13);
  const count={};used.forEach(c=>count[c.floor+c.roomId]=(count[c.floor+c.roomId]||0)+1);
  assert.equal(Object.values(count).filter(n=>n===2).length,1);
  assert.equal(used[0].floor+used[0].roomId,used[1].floor+used[1].roomId);
 }
});
test('coverage check treats the same room name on two floors as two rooms',()=>{
 const cells=[level(0,0,'GF'),level(1,1,'GF'),level(0,0,'UF')];
 function level(row,column,floor){return{row,column,floor,roomId:'A',characterAllowed:true,blocked:false};}
 const people=['culprit','victim','a'].map(id=>({id}));
 const report=coverage.validate({cells,people,placements:people.map((p,i)=>({personId:p.id,index:i})),culpritId:'culprit',victimId:'victim',expectedCharacterCount:3,objects:[]});
 assert.equal(report.ok,true,report.errors.join(' '));
});
