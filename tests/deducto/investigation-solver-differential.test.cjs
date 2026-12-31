'use strict';
// Compares the fast solver with a separate brute-force checker on small random boards.
// The checker is written from the rules and shares no code with the solver.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const file=process.env.SOLVER||path.join(__dirname,'../../public/games/deducto/validators/investigation-solver.js');
const context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../public/games/deducto/validators/occupancy.js'),'utf8'),context);vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../public/games/deducto/validators/spatial-relations.js'),'utf8'),context);vm.runInNewContext(fs.readFileSync(file,'utf8'),context);
const solve=context.window.DeductoInvestigationSolver.solve;

function rng(seed){return n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);};}

// Independent statement of the spatial rules. It does not use spatial-relations.js:
// diagonals are found by arithmetic from each reference square, not by walking
// back from the character.
const footprint=o=>{if(o.footprint)return o.footprint.map(p=>[p.row,p.column]);const list=[];
 for(let y=0;y<(o.height||1);y++)for(let x=0;x<(o.width||1);x++)list.push([o.row+y,o.column+x]);return list;};
function diagonalHits(c,o,cells){
 const squares=footprint(o),ys=squares.map(p=>p[0]),xs=squares.map(p=>p[1]);
 if(c.row>=Math.min(...ys)&&c.row<=Math.max(...ys)||c.column>=Math.min(...xs)&&c.column<=Math.max(...xs))return [];
 return squares.filter(([y,x])=>{
  const dy=c.row-y,dx=c.column-x;if(Math.abs(dy)!==Math.abs(dx))return false;
  for(let t=0;t<Math.abs(dy);t++)if(!cells.some(z=>z.floor===c.floor&&z.row===y+t*Math.sign(dy)&&z.column===x+t*Math.sign(dx)&&z.roomId===c.roomId))return false;
  return true;
 }).map(([y,x])=>({distance:Math.abs(c.row-y),name:(c.row<y?'north':'south')+(c.column<x?'west':'east')}));
}
function plainRelation(c,o,cells){
 if(o.roomId!==undefined&&c.roomId!==o.roomId)return 'outside-room';
 const squares=footprint(o),ys=squares.map(p=>p[0]),xs=squares.map(p=>p[1]);
 const rows=c.row>=Math.min(...ys)&&c.row<=Math.max(...ys),columns=c.column>=Math.min(...xs)&&c.column<=Math.max(...xs);
 if(columns&&!rows)return c.row<Math.min(...ys)?'north':'south';
 if(rows&&!columns)return c.column<Math.min(...xs)?'west':'east';
 if(!rows&&!columns)return diagonalHits(c,o,cells)[0]?.name||'not-related';
 const distance=Math.min(...squares.map(([y,x])=>Math.abs(c.row-y)+Math.abs(c.column-x)));
 return distance===1?'next-to':'not-related';
}
const adjacentDiagonal=(c,o,cells)=>(o.roomId===undefined||c.roomId===o.roomId)&&diagonalHits(c,o,cells).some(h=>h.distance===1);
const NAMES=['lamp','piano','desk'];
function allows(q,c,board){
 const obj=id=>board.evidence.find(e=>e.objectId===id);
 // Stated independently of the solver: a reference that names a floor is only true there.
 const elsewhere=ref=>ref.floor!==undefined&&ref.floor!==c.floor;
 const is=(cell,o,name)=>(o.floor===undefined||o.floor===cell.floor)&&(name==='diagonally-adjacent'?adjacentDiagonal(cell,o,board.cells):plainRelation(cell,o,board.cells)===name);
 if(q.type==='character-not-object')return elsewhere(q)||!q.roomIds.includes(c.roomId);
 if(q.type!=='object-direction'&&elsewhere(q))return false;
 if(q.anchorObjectId!==undefined&&elsewhere(obj(q.anchorObjectId)))return false;
 switch(q.type){
  case 'character-room':return c.roomId===q.roomId;
  case 'character-object':return q.roomIds.includes(c.roomId)&&board.evidence.some(e=>!elsewhere(e)&&e.roomId===c.roomId&&e.label===q.objectLabel);
  case 'object-direction':return is(c,obj(q.objectId),q.relation);
  case 'architectural-direction':return c.roomId===q.roomId&&obj(q.anchorObjectId).roomId===q.roomId&&is(c,obj(q.featureId),q.relation);
  case 'combined-spatial':return c.roomId===q.roomId&&obj(q.anchorObjectId).roomId===q.roomId&&q.constraints.every(r=>is(c,obj(r.objectId),r.relation));
  default:return true;
 }
}
const compare={north:(a,b)=>a.row<b.row,south:(a,b)=>a.row>b.row,east:(a,b)=>a.column>b.column,west:(a,b)=>a.column<b.column,
 'diagonally-adjacent':(a,b,cells)=>a.floor===b.floor&&a.roomId===b.roomId&&adjacentDiagonal(a,{row:b.row,column:b.column},cells)};
for(const name of ['northeast','southeast','southwest','northwest'])compare[name]=(a,b,cells)=>a.floor===b.floor&&a.roomId===b.roomId&&plainRelation(a,{row:b.row,column:b.column},cells)===name;

function exhaustive({people,cells,clues,evidence}){
 const placed=new Map(),found=[];
 (function place(i){
  if(i===people.length){
   for(const q of clues)if(q.type==='character-relative'&&!compare[q.relation](placed.get(q.personId),placed.get(q.otherPersonId),cells))return;
   // Room rule, stated independently of the solver: list the rooms that ended
   // with exactly two people. There must be one such room, holding the victim if
   // the final clue names one. All other head counts are allowed.
   // A room is a floor plus a room name.
   const twos=[];
   for(const floor of new Set([...placed.values()].map(c=>c.floor))){
    const here=[...placed].filter(([,c])=>c.floor===floor&&c.countsAsRoom!==false);
    for(const room of new Set(here.map(([,c])=>c.roomId))){const ids=here.filter(([,c])=>c.roomId===room).map(([id])=>id);if(ids.length===2)twos.push(ids);}
   }
   const named=clues.filter(q=>q.type==='victim-identification').map(q=>q.personId)[0];
   if(twos.length===1&&(named===undefined||twos[0].includes(named)))found.push(people.map(p=>placed.get(p.id)));
   return;
  }
  const id=people[i].id;
  for(const c of cells){
   if(c.blocked||[...placed.values()].some(u=>u.floor===c.floor&&(u.row===c.row||u.column===c.column)))continue;
   if(clues.some(q=>q.personId===id&&q.type!=='character-relative'&&q.type!=='victim-identification'&&!allows(q,c,{evidence,cells})))continue;
   placed.set(id,c);place(i+1);placed.delete(id);
  }
 })(0);
 return found;
}

const signature=list=>list.map(c=>c.row+','+c.column).join(';');
function randomCase(random,rows,cols,count){
 const rooms=2+random(4),openRooms=random(3)===0?1:0,cells=[];
 for(let row=0;row<rows;row++)for(let column=0;column<cols;column++)
  {const n=random(rooms);cells.push({row,column,floor:'',roomId:'R'+n,countsAsRoom:n>=openRooms,blocked:random(100)<20,characterAllowed:true});}
 const people=['culprit','victim'].concat(Array.from({length:count-2},(_,i)=>'p'+i)).map(id=>({id}));
 const evidence=Array.from({length:2+random(3)},(_,i)=>{const c=cells[random(cells.length)];return{objectId:'o'+i,label:NAMES[random(3)],roomId:c.roomId,row:c.row,column:c.column,width:1,height:1};});
 const clues=[];
 for(let n=random(count*2+3);n>0;n--){
  const personId=people[random(count)].id,e=evidence[random(evidence.length)],f=evidence[random(evidence.length)];
  const c=cells[random(cells.length)],rel=plainRelation(c,e,cells);
  const kind=random(7);
  if(kind===0)clues.push({type:'character-room',personId,roomId:c.roomId});
  if(kind===1)clues.push({type:'character-object',personId,objectLabel:e.label,roomIds:[e.roomId]});
  if(kind===2)clues.push({type:'character-not-object',personId,objectLabel:e.label,roomIds:[e.roomId]});
  if(kind===3&&rel!=='outside-room')clues.push({type:'object-direction',personId,objectId:e.objectId,relation:rel});
  if(kind===4&&rel!=='outside-room')clues.push({type:'architectural-direction',personId,featureId:e.objectId,anchorObjectId:e.objectId,roomId:e.roomId,relation:rel});
  if(kind===5&&rel!=='outside-room'&&plainRelation(c,f,cells)!=='outside-room')clues.push({type:'combined-spatial',personId,roomId:c.roomId,anchorObjectId:e.objectId,constraints:[{objectId:e.objectId,relation:rel},{objectId:f.objectId,relation:plainRelation(c,f,cells)}]});
  if(kind===6){const other=people[random(count)].id;if(other!==personId)clues.push({type:'character-relative',personId,otherPersonId:other,relation:['north','south','east','west'][random(4)]});}
 }
 if(random(2))clues.push({type:'victim-identification',personId:'victim'});
 return {people,cells,evidence,clues};
}

const SHAPES=[['square',4,4,4,2000],['spare columns',4,6,4,2000],['spare rows',6,4,4,2000],['spare rows and columns',5,6,3,2000],['one spare column',4,5,4,2000],['five people, larger rooms',5,6,5,1200]];
for(const [name,rows,cols,count,trials] of SHAPES)test('matches exhaustive search: '+name,()=>{
 const random=rng(rows*1000+cols*10+count),seen={NONE:0,UNIQUE:0,MULTIPLE:0},wrong={};let crowded=0;
 for(let i=0;i<trials;i++){
  const board=randomCase(random,rows,cols,count),all=exhaustive(board);
  const expected=all.length===0?'NONE':all.length===1?'UNIQUE':'MULTIPLE';seen[expected]++;
  const result=solve({...board,activeFloorKey:'',nodeLimit:1e6});
  const valid=new Set(all.map(signature));
  if(all.some(list=>list.some(c=>c.countsAsRoom!==false&&list.filter(o=>o.floor===c.floor&&o.roomId===c.roomId).length>2)))crowded++;
  const solutionsReal=result.solutions.every(s=>valid.has(signature(board.people.map(p=>s.find(x=>x.personId===p.id).cell))));
  if(result.status!==expected||!solutionsReal){const key=expected+' reported as '+result.status;wrong[key]=(wrong[key]||0)+1;}
 }
 assert.ok(seen.NONE&&seen.UNIQUE&&seen.MULTIPLE,'all three outcomes must be exercised '+JSON.stringify(seen));
 if(count>=5)assert.ok(crowded>50,'rooms with three or more must be exercised, saw '+crowded);
 assert.deepEqual(wrong,{},JSON.stringify(seen));
});

// Hand-made boards. Each cell lists [row, column, area]. Areas starting "x" are exterior.
const board=(list,names,clues=[])=>({people:names.map(id=>({id})),cells:list.map(([row,column,roomId])=>({row,column,floor:'',roomId,countsAsRoom:roomId[0]!=='x'})),clues,evidence:[],activeFloorKey:'',nodeLimit:1e6});
const diagonal=areas=>areas.map((a,i)=>[i,i,a]),victim={type:'victim-identification',personId:'v'};
const both=(b,expected)=>{const r=solve(b),all=exhaustive(b);assert.equal(r.status,expected);assert.equal(all.length===0?'NONE':all.length===1?'UNIQUE':'MULTIPLE',expected);return r;};

test('four outcomes: NONE, UNIQUE, MULTIPLE, INCONCLUSIVE',()=>{
 both(board(diagonal(['A','B']),['v','a']),'NONE');
 both(board(diagonal(['A','A']),['v','a']),'MULTIPLE');          // who stands where
 both(board(diagonal(['A','A']),['v','a'],[{type:'character-room',personId:'a',roomId:'A'},{type:'character-relative',personId:'a',otherPersonId:'v',relation:'north'}]),'UNIQUE');
 assert.equal(solve({...board(diagonal(['A','A','B','C']),['v','a','b','c']),nodeLimit:1}).status,'INCONCLUSIVE');
});
const where=(personId,roomId)=>({type:'character-room',personId,roomId});
const five=['v','a','b','c','d'],six=[...five,'e'];
test('other rooms may hold zero, one, three or four',()=>{
 const run=areas=>{const names=six.slice(0,areas.length);return solve(board(diagonal(areas),names,[...names.map((n,i)=>where(n,areas[i])),victim])).status;};
 for(const areas of [['A','A','B'],['A','A','B','B','B'],['A','A','B','B','B','B']])assert.ok(['UNIQUE','MULTIPLE'].includes(run(areas)),areas.join(''));
 both(board(diagonal(['A','A','B','B','B']),five,[where('a','A'),victim]),'MULTIPLE');
 both(board(diagonal(['A','A','B','C','D']),five,[victim]),'MULTIPLE');       // ones, and unused rooms
});
test('any other room with exactly two is rejected',()=>both(board(diagonal(['A','A','B','B']),['v','a','b','c']),'NONE'));
test('the victim cannot be in a room of three or more',()=>{
 both(board(diagonal(['A','A','A']),['v','a','b'],[victim]),'NONE');
 both(board(diagonal(['A','A','A','B','B']),five,[where('v','A'),where('a','A'),where('b','A'),victim]),'NONE');
});
test('exterior areas have no room limit and cannot hold the victim pair',()=>{
 both(board(diagonal(['A','A','x','x','x']),five,[victim]),'MULTIPLE');
 both(board(diagonal(['A','A','x','x']),['v','a','b','c'],[victim]),'MULTIPLE');     // two outdoors is fine
 both(board(diagonal(['x','x','A']),['v','a','b'],[victim]),'NONE');
});
test('victim and culprit never share a row or column',()=>{
 both(board([[0,0,'A'],[0,1,'A']],['v','a']),'NONE');
 both(board([[0,0,'A'],[1,0,'A']],['v','a']),'NONE');
});
test('asking for one solution never turns MULTIPLE into UNIQUE',()=>assert.equal(solve({...board(diagonal(['A','A']),['v','a']),maxSolutions:1}).status,'MULTIPLE'));

test('hidden culprit and victim fields cannot change the player result',()=>{
 const random=rng(99),view=r=>JSON.stringify([r.status,r.solutions,r.nodes,r.remainingDomains]);
 for(let i=0;i<500;i++){
  const b={...randomCase(random,4,5,4),activeFloorKey:''},plain=view(solve(b));
  for(const culpritId of ['culprit','victim','p0','p1','nobody'])for(const victimId of ['culprit','p0',undefined])
   assert.equal(view(solve({...b,culpritId,victimId})),plain);
 }
});
test('two possible culprits stay MULTIPLE',()=>{
 // v is fixed; either a or b could be the one sharing v's room.
 const b=board([[0,0,'A'],[1,1,'A'],[2,2,'B']],['v','a','b'],[{type:'character-relative',personId:'v',otherPersonId:'a',relation:'north'},{type:'character-relative',personId:'v',otherPersonId:'b',relation:'north'},victim]);
 assert.equal(both({...b,culpritId:'a'},'MULTIPLE').solutionCount,2);
});

// ---- Several floors. Every floor reuses the same row, column and room names. ----
function floorCase(random,floorNames,rows,cols,count){
 const rooms=2+random(2),openRooms=random(4)===0?1:0,cells=[];
 for(const floor of floorNames)for(let row=0;row<rows;row++)for(let column=0;column<cols;column++){
  const n=random(rooms);cells.push({row,column,floor,roomId:'R'+n,countsAsRoom:n>=openRooms,blocked:random(100)<15,characterAllowed:true});
 }
 const people=['culprit','victim'].concat(Array.from({length:count-2},(_,i)=>'p'+i)).map(id=>({id}));
 const evidence=Array.from({length:3+random(3)},(_,i)=>{const c=cells[random(cells.length)];return{objectId:'o'+i,label:NAMES[random(3)],floor:c.floor,roomId:c.roomId,row:c.row,column:c.column,width:1,height:1};});
 const clues=[];
 for(let n=random(count*(count>4?4:2)+2);n>0;n--){
  const personId=people[random(count)].id,e=evidence[random(evidence.length)],f=evidence[random(evidence.length)];
  const own=cells.filter(c=>c.floor===e.floor&&c.roomId===e.roomId),c=random(2)&&own.length?own[random(own.length)]:cells[random(cells.length)];
  const same=c.floor===e.floor,rel=same?plainRelation(c,e,cells):'outside-room',rel2=c.floor===f.floor?plainRelation(c,f,cells):'outside-room',kind=random(7);
  if(kind===0)clues.push({type:'character-room',personId,floor:c.floor,roomId:c.roomId});
  if(kind===1)clues.push({type:'character-object',personId,objectLabel:e.label,floor:e.floor,roomIds:[e.roomId]});
  if(kind===2)clues.push({type:'character-not-object',personId,objectLabel:e.label,floor:e.floor,roomIds:[e.roomId]});
  if(kind===3&&rel!=='outside-room')clues.push({type:'object-direction',personId,objectId:e.objectId,relation:rel});
  if(kind===4&&rel!=='outside-room')clues.push({type:'architectural-direction',personId,featureId:e.objectId,anchorObjectId:e.objectId,floor:e.floor,roomId:e.roomId,relation:rel});
  if(kind===5&&rel!=='outside-room'&&rel2!=='outside-room')clues.push({type:'combined-spatial',personId,floor:c.floor,roomId:c.roomId,anchorObjectId:e.objectId,constraints:[{objectId:e.objectId,relation:rel},{objectId:f.objectId,relation:rel2}]});
  if(kind===6){const other=people[random(count)].id;if(other!==personId)clues.push({type:'character-relative',personId,otherPersonId:other,relation:['north','south','east','west'][random(4)]});}
 }
 // Half the cases start from one legal hidden layout and keep only true clues,
 // so that UNIQUE answers occur often enough to be tested.
 if(random(2))for(let attempt=0;attempt<300;attempt++){
  const at=new Map();
  for(const p of people){const free=cells.filter(c=>!c.blocked&&![...at.values()].some(u=>u.floor===c.floor&&(u.row===c.row||u.column===c.column)));if(!free.length)break;at.set(p.id,free[random(free.length)]);}
  if(at.size!==count)continue;
  const heads={};for(const [id,c] of at)if(c.countsAsRoom)(heads[c.floor+c.roomId]=heads[c.floor+c.roomId]||[]).push(id);
  const twos=Object.values(heads).filter(ids=>ids.length===2);
  if(twos.length!==1||!twos[0].includes('victim'))continue;
  const truthful=clues.filter(q=>q.type==='character-relative'?compare[q.relation](at.get(q.personId),at.get(q.otherPersonId),cells):allows(q,at.get(q.personId),{evidence,cells}));
  for(const p of people)truthful.push({type:'character-room',personId:p.id,floor:at.get(p.id).floor,roomId:at.get(p.id).roomId});
  if(random(2))truthful.push({type:'victim-identification',personId:'victim'});
  return {people,cells,evidence,clues:truthful};
 }
 if(random(2))clues.push({type:'victim-identification',personId:'victim'});
 return {people,cells,evidence,clues};
}
const FLOOR_SHAPES=[['two floors, spare rows and columns',['GF','UF'],3,3,4,1200],['two floors, five people',['GF','UF'],3,3,5,300],['three floors',['BS','GF','UF'],2,3,4,800],['two floors, every row used',['GF','UF'],2,3,4,1000]];
for(const [name,floorKeys,rows,cols,count,trials] of FLOOR_SHAPES)test('matches exhaustive search: '+name,()=>{
 const random=rng(rows*7000+cols*300+count*11+floorKeys.length),seen={NONE:0,UNIQUE:0,MULTIPLE:0},wrong={};let sharedLines=0,sameName=0;
 for(let i=0;i<trials;i++){
  const board=floorCase(random,floorKeys,rows,cols,count),all=exhaustive(board);
  const expected=all.length===0?'NONE':all.length===1?'UNIQUE':'MULTIPLE';seen[expected]++;
  if(all.some(list=>list.some(a=>list.some(b=>a.floor!==b.floor&&(a.row===b.row||a.column===b.column)))))sharedLines++;
  if(all.some(list=>list.some(a=>list.some(b=>a.floor!==b.floor&&a.roomId===b.roomId))))sameName++;
  const result=solve({...board,floorKeys,nodeLimit:1e6}),valid=new Set(all.map(list=>list.map(c=>c.floor+c.row+','+c.column).join(';')));
  const real=result.solutions.every(s=>valid.has(board.people.map(p=>s.find(x=>x.personId===p.id).cell).map(c=>c.floor+c.row+','+c.column).join(';')));
  if(result.status!==expected||!real){const key=expected+' reported as '+result.status;wrong[key]=(wrong[key]||0)+1;}
 }
 assert.ok(seen.NONE&&seen.UNIQUE&&seen.MULTIPLE,'all three outcomes must be exercised '+JSON.stringify(seen));
 assert.ok(sharedLines>20&&sameName>20,'floors must actually interact '+sharedLines+' '+sameName);
 assert.deepEqual(wrong,{},JSON.stringify(seen));
});

const level=(floor,row,column,roomId)=>({row,column,floor,roomId,countsAsRoom:true});
const tower=(list,clues=[])=>({people:list.map((_,i)=>({id:i?'p'+i:'v'})),cells:list,clues:[...list.map((c,i)=>({type:'character-room',personId:i?'p'+i:'v',floor:c.floor,roomId:c.roomId})),...clues],evidence:[],floorKeys:['GF','UF'],nodeLimit:1e6});
test('the same room name on two floors is two rooms',()=>{
 both(tower([level('GF',0,0,'A'),level('UF',1,1,'A')]),'NONE');                       // one on each floor is not a pair
 both(tower([level('GF',0,0,'A'),level('GF',1,1,'A'),level('UF',0,0,'A')]),'MULTIPLE'); // a pair plus one, not three
 both(tower([level('GF',0,0,'A'),level('GF',1,1,'A'),level('UF',0,0,'A'),level('UF',1,1,'A')]),'NONE'); // two pairs
});
test('rows and columns are separate on each floor, and enforced within one',()=>{
 both(tower([level('GF',0,0,'A'),level('GF',1,1,'A'),level('UF',0,0,'B')]),'MULTIPLE');
 both(tower([level('GF',0,0,'A'),level('GF',0,1,'A'),level('UF',1,1,'B')]),'NONE');
});
test('a multi-floor room reference without a floor is refused',()=>{
 const b=tower([level('GF',0,0,'A'),level('GF',1,1,'A')]);
 assert.throws(()=>solve({...b,clues:[{type:'character-room',personId:'v',roomId:'A'}]}),/which floor/);
});

// ---- Diagonals: blocky rooms, wide, tall and irregular footprints, character
// diagonals and barred squares. ----
const DIAGONAL=['northeast','southeast','southwest','northwest','diagonally-adjacent'];
const SHAPE_SET=[[[0,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[2,0]],[[0,0],[1,0],[1,1]],[[0,1],[1,0]]];
function diagonalCase(random,rows,cols,count,floorNames){
 const cells=[];
 for(const floor of floorNames){
  const cut=1+random(cols-1),bend=random(rows);
  for(let row=0;row<rows;row++)for(let column=0;column<cols;column++){
   const n=random(100)<10?2:(column<cut+(row>bend?1:0)?0:1);
   cells.push({row,column,floor,roomId:'R'+n,countsAsRoom:true,blocked:random(100)<8,characterAllowed:true});
  }
 }
 const people=['culprit','victim'].concat(Array.from({length:count-2},(_,i)=>'p'+i)).map(id=>({id}));
 const evidence=Array.from({length:3},(_,i)=>{
  const c=cells[random(cells.length)],shape=SHAPE_SET[random(SHAPE_SET.length)];
  const squares=shape.map(([y,x])=>({row:c.row+y,column:c.column+x}));
  return {objectId:'o'+i,floor:c.floor,...(random(2)?{roomId:c.roomId}:{}),footprint:squares};
 });
 const clues=[],excluded=[];
 for(let n=1+random(count+2);n>0;n--){
  const personId=people[random(count)].id,e=evidence[random(evidence.length)];
  if(random(3)){
   // Prefer a relationship that some square actually has.
   const options=cells.flatMap(c=>c.floor!==e.floor?[]:diagonalHits(c,e,cells).filter(()=>e.roomId===undefined||c.roomId===e.roomId).map(h=>h.distance===1&&random(2)?'diagonally-adjacent':h.name));
   clues.push({type:'object-direction',personId,objectId:e.objectId,relation:options.length?options[random(options.length)]:DIAGONAL[random(5)]});
  }else{const other=people[random(count)].id;if(other!==personId)clues.push({type:'character-relative',personId,otherPersonId:other,relation:DIAGONAL[random(5)]});}
 }
 if(random(2))for(let n=random(4);n>0;n--){const c=cells[random(cells.length)];excluded.push({personId:people[random(count)].id,floor:c.floor,row:c.row,column:c.column});}
 return {people,cells,evidence,clues,excluded};
}
for(const [name,floorKeys,rows,cols,count,trials] of [['one floor',['GF'],5,5,3,1500],['one floor, four people',['GF'],4,5,4,900],['two floors',['GF','UF'],3,4,3,500]])
test('matches exhaustive search: diagonals and barred squares, '+name,()=>{
 const random=rng(rows*911+cols*37+count+floorKeys.length),seen={NONE:0,UNIQUE:0,MULTIPLE:0},wrong={};
 for(let i=0;i<trials;i++){
  const board=diagonalCase(random,rows,cols,count,floorKeys);
  // The checker handles barred squares by filtering complete arrangements.
  const all=exhaustive(board).filter(list=>!board.excluded.some(x=>{const c=list[board.people.findIndex(p=>p.id===x.personId)];return c.floor===x.floor&&c.row===x.row&&c.column===x.column;}));
  const expected=all.length===0?'NONE':all.length===1?'UNIQUE':'MULTIPLE';seen[expected]++;
  const before=JSON.stringify(board);
  const result=solve({...board,floorKeys,nodeLimit:1e6,maxSolutions:1e6}),sign=list=>list.map(c=>c.floor+c.row+','+c.column).join(';');
  assert.equal(JSON.stringify(board),before,'the solver must not alter its input');
  const got=result.solutions.map(s=>sign(board.people.map(p=>s.find(x=>x.personId===p.id).cell))).sort();
  if(result.status!==expected||!result.complete||got.join('|')!==all.map(sign).sort().join('|')){const key=expected+' reported as '+result.status;wrong[key]=(wrong[key]||0)+1;}
 }
 assert.ok(seen.NONE&&seen.UNIQUE&&seen.MULTIPLE,'all three outcomes must be exercised '+JSON.stringify(seen));
 assert.deepEqual(wrong,{},JSON.stringify(seen));
});

// ---- Furniture: whole footprints are closed to characters. ----
function furnitureCase(random,floorNames,rows,cols,count){
 const board=floorCase(random,floorNames,rows,cols,count);
 const furniture=Array.from({length:1+random(3)},(_,i)=>{
  const c=board.cells[random(board.cells.length)],kind=random(5);
  return {objectId:'f'+i,label:'crate',floor:c.floor,roomId:c.roomId,row:c.row,column:c.column,width:1+random(2),height:1+random(2),
   occupiable:kind===0,walkableOverlay:kind===1};
 });
 return {...board,evidence:board.evidence.concat(furniture)};
}
test('matches exhaustive search: furniture squares are closed',()=>{
 const random=rng(4242),seen={NONE:0,UNIQUE:0,MULTIPLE:0},wrong={};let mattered=0;
 for(let i=0;i<2500;i++){
  const floorKeys=i%3?['GF']:['GF','UF'],board=furnitureCase(random,floorKeys,i%3?4:3,i%3?5:3,i%3?4:3);
  // Stated independently: search the whole board, then discard any arrangement
  // with someone under solid furniture. The squares themselves stay on the board,
  // because furniture does not interrupt a diagonal.
  const solid=board.evidence.filter(o=>o.occupiable===false&&!o.walkableOverlay);
  const under=c=>solid.some(o=>o.floor===c.floor&&c.row>=o.row&&c.row<o.row+o.height&&c.column>=o.column&&c.column<o.column+o.width);
  // Occupiable crates hold one character each.
  const crowded=a=>board.evidence.some(o=>o.occupiable===true&&!o.walkableOverlay&&a.filter(c=>o.floor===c.floor&&c.row>=o.row&&c.row<o.row+o.height&&c.column>=o.column&&c.column<o.column+o.width).length>1);
  const every=exhaustive(board),all=every.filter(arrangement=>!arrangement.some(under)&&!crowded(arrangement));
  if(every.length!==all.length)mattered++;
  const expected=all.length===0?'NONE':all.length===1?'UNIQUE':'MULTIPLE';seen[expected]++;
  const before=JSON.stringify(board);
  const result=solve({...board,floorKeys,nodeLimit:1e6,maxSolutions:1e6});
  assert.equal(JSON.stringify(board),before);
  const sign=list=>list.map(c=>c.floor+c.row+','+c.column).join(';');
  const got=result.solutions.map(s=>sign(board.people.map(p=>s.find(x=>x.personId===p.id).cell))).sort();
  if(result.status!==expected||got.join('|')!==all.map(sign).sort().join('|')){const key=expected+' reported as '+result.status;wrong[key]=(wrong[key]||0)+1;}
 }
 assert.ok(seen.NONE&&seen.UNIQUE&&seen.MULTIPLE,JSON.stringify(seen));
 assert.ok(mattered>200,'furniture must change outcomes often enough to be tested: '+mattered);
 assert.deepEqual(wrong,{},JSON.stringify(seen));
});

// ---- Occupiable objects hold one character at a time. ----
test('matches exhaustive search: one character per occupiable object',()=>{
 const random=rng(9931),seen={NONE:0,UNIQUE:0,MULTIPLE:0},wrong={};let mattered=0;
 for(let i=0;i<2500;i++){
  const floorKeys=i%3?['GF']:['GF','UF'],base=floorCase(random,floorKeys,i%3?4:3,i%3?5:3,i%3?4:3);
  const seats=Array.from({length:1+random(3)},(_,n)=>{
   const c=base.cells[random(base.cells.length)],kind=random(6);
   return {objectId:'s'+n,label:'bench',floor:c.floor,roomId:c.roomId,row:c.row,column:c.column,width:2+random(2),height:1+random(2),
    occupiable:kind!==0,walkableOverlay:kind===1,...(kind===2?{sourceType:'architectural-feature',charactersCanStand:true}:{})};
  });
  const board={...base,evidence:base.evidence.concat(seats)};
  // Stated independently: search without the rule, then discard arrangements with
  // two people on one occupiable object. Features and walk-over items are exempt.
  const limited=board.evidence.filter(o=>o.occupiable===true&&!o.walkableOverlay&&o.sourceType!=='architectural-feature');
  const solid=board.evidence.filter(o=>o.occupiable===false&&!o.walkableOverlay&&o.sourceType!=='architectural-feature');
  const on=(c,o)=>o.floor===c.floor&&c.row>=o.row&&c.row<o.row+o.height&&c.column>=o.column&&c.column<o.column+o.width;
  const every=exhaustive(board).filter(a=>!a.some(c=>solid.some(o=>on(c,o))));
  const all=every.filter(a=>!limited.some(o=>a.filter(c=>on(c,o)).length>1));
  if(every.length!==all.length)mattered++;
  const expected=all.length===0?'NONE':all.length===1?'UNIQUE':'MULTIPLE';seen[expected]++;
  const result=solve({...board,floorKeys,nodeLimit:1e6,maxSolutions:1e6});
  const sign=list=>list.map(c=>c.floor+c.row+','+c.column).join(';');
  const got=result.solutions.map(s=>sign(board.people.map(p=>s.find(x=>x.personId===p.id).cell))).sort();
  if(result.status!==expected||got.join('|')!==all.map(sign).sort().join('|')){const key=expected+' reported as '+result.status;wrong[key]=(wrong[key]||0)+1;}
 }
 assert.ok(seen.NONE&&seen.UNIQUE&&seen.MULTIPLE,JSON.stringify(seen));
 assert.ok(mattered>150,'the rule must change outcomes often enough to be tested: '+mattered);
 assert.deepEqual(wrong,{},JSON.stringify(seen));
});
