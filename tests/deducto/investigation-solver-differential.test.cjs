'use strict';
// Compares the fast solver with a separate brute-force checker on small random boards.
// The checker is written from the rules and shares no code with the solver.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const file=process.env.SOLVER||path.join(__dirname,'../../public/games/deducto/validators/investigation-solver.js');
const context={window:{}};vm.runInNewContext(fs.readFileSync(file,'utf8'),context);
const solve=context.window.DeductoInvestigationSolver.solve;

function rng(seed){return n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);};}

// Independent statement of the current spatial meaning (room-local, one-square anchors).
function plainRelation(c,o){
 if(c.roomId!==o.roomId)return 'outside-room';
 const dy=Math.sign(c.row-o.row),dx=Math.sign(c.column-o.column);
 return (dy<0?'north':dy>0?'south':'')+(dx<0?'west':dx>0?'east':'')||'not-related';
}
const NAMES=['lamp','piano','desk'];
function allows(q,c,board){
 const obj=id=>board.evidence.find(e=>e.objectId===id);
 // Stated independently of the solver: a reference that names a floor is only true there.
 const elsewhere=ref=>ref.floor!==undefined&&ref.floor!==c.floor;
 const relation=(cell,o)=>o.floor!==undefined&&o.floor!==cell.floor?'outside-room':plainRelation(cell,o);
 if(q.type==='character-not-object')return elsewhere(q)||!q.roomIds.includes(c.roomId);
 if(q.type!=='object-direction'&&elsewhere(q))return false;
 if(q.anchorObjectId!==undefined&&elsewhere(obj(q.anchorObjectId)))return false;
 switch(q.type){
  case 'character-room':return c.roomId===q.roomId;
  case 'character-object':return q.roomIds.includes(c.roomId)&&board.evidence.some(e=>!elsewhere(e)&&e.roomId===c.roomId&&e.label===q.objectLabel);
  case 'object-direction':return relation(c,obj(q.objectId))===q.relation;
  case 'architectural-direction':return c.roomId===q.roomId&&obj(q.anchorObjectId).roomId===q.roomId&&relation(c,obj(q.featureId))===q.relation;
  case 'combined-spatial':return c.roomId===q.roomId&&obj(q.anchorObjectId).roomId===q.roomId&&q.constraints.every(r=>relation(c,obj(r.objectId))===r.relation);
  default:return true;
 }
}
const compare={north:(a,b)=>a.row<b.row,south:(a,b)=>a.row>b.row,east:(a,b)=>a.column>b.column,west:(a,b)=>a.column<b.column};

function exhaustive({people,cells,clues,evidence}){
 const placed=new Map(),found=[];
 (function place(i){
  if(i===people.length){
   for(const q of clues)if(q.type==='character-relative'&&!compare[q.relation](placed.get(q.personId),placed.get(q.otherPersonId)))return;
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
   if(clues.some(q=>q.personId===id&&q.type!=='character-relative'&&q.type!=='victim-identification'&&!allows(q,c,{evidence})))continue;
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
  const c=cells[random(cells.length)],rel=plainRelation(c,e);
  const kind=random(7);
  if(kind===0)clues.push({type:'character-room',personId,roomId:c.roomId});
  if(kind===1)clues.push({type:'character-object',personId,objectLabel:e.label,roomIds:[e.roomId]});
  if(kind===2)clues.push({type:'character-not-object',personId,objectLabel:e.label,roomIds:[e.roomId]});
  if(kind===3&&rel!=='outside-room')clues.push({type:'object-direction',personId,objectId:e.objectId,relation:rel});
  if(kind===4&&rel!=='outside-room')clues.push({type:'architectural-direction',personId,featureId:e.objectId,anchorObjectId:e.objectId,roomId:e.roomId,relation:rel});
  if(kind===5&&rel!=='outside-room'&&plainRelation(c,f)!=='outside-room')clues.push({type:'combined-spatial',personId,roomId:c.roomId,anchorObjectId:e.objectId,constraints:[{objectId:e.objectId,relation:rel},{objectId:f.objectId,relation:plainRelation(c,f)}]});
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
  const same=c.floor===e.floor,rel=same?plainRelation(c,e):'outside-room',rel2=c.floor===f.floor?plainRelation(c,f):'outside-room',kind=random(7);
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
  const truthful=clues.filter(q=>q.type==='character-relative'?compare[q.relation](at.get(q.personId),at.get(q.otherPersonId)):allows(q,at.get(q.personId),{evidence}));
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
