'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const context={window:{}};context.self=context.window;
for(const file of ['validators/occupancy.js','validators/spatial-relations.js','validators/investigation-solver.js','validators/investigation-truth-check.js','validators/character-square-coverage-validator.js','validators/character-placement.js','placement-engine.js'])
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../public/games/deducto',file),'utf8'),context);
const {DeductoOccupancy:Occupancy,DeductoInvestigationSolver:Solver,DeductoTruthCheck:Truth,DeductoPlacementEngine:Engine,DeductoCharacterSquareValidator:Coverage,DeductoCharacterPlacement:Placement}=context.window;

const grid=(size)=>Array.from({length:size*size},(_,i)=>({row:Math.floor(i/size),column:i%size,floor:'GF',roomId:'A',countsAsRoom:true,blocked:false,characterAllowed:true,objectAllowed:true}));
const object=(row,column,extra={})=>({id:'o',objectId:'o',label:'sofa',roomId:'A',floor:'GF',row,column,width:1,height:1,occupiable:false,walkableOverlay:false,...extra});
const barred=(cells,objects)=>cells.map((c,i)=>Occupancy.blockedBy(objects)(c)?i:-1).filter(i=>i>=0);

test('a solid object closes its whole footprint',()=>{
 assert.deepEqual(barred(grid(4),[object(1,1,{width:3,height:2})]),[5,6,7,9,10,11]);
});
test('occupiable objects, walkable overlays and architectural features stay open',()=>{
 for(const extra of [{occupiable:true},{walkableOverlay:true},{sourceType:'architectural-feature'},{sourceType:'architectural-feature',charactersCanStand:true},{occupiable:undefined}])
  assert.deepEqual(barred(grid(3),[object(1,1,extra)]),[],JSON.stringify(extra));
});
test('furniture on one floor does not close the same square on another',()=>{
 const blocked=Occupancy.blockedBy([object(0,0)]);
 assert.equal(blocked({row:0,column:0,floor:'GF'}),true);assert.equal(blocked({row:0,column:0,floor:'UF'}),false);
});
test('the rule agrees with the player placement engine and the coverage validator',()=>{
 for(const [occupiable,walkableOverlay] of [[false,false],[true,false],[false,true],[true,true]]){
  const cells=grid(4),people=[{id:'p'}],engine=Engine.create({rows:4,columns:4,cells,people});
  const spec=object(1,1,{width:2,height:2,occupiable,walkableOverlay});
  assert.equal(engine.placeObject(spec).ok,true);
  const placedObject=engine.objects.get('o'),shared=Occupancy.blockedBy([spec]);
  cells.forEach((cell,index)=>{
   assert.equal(engine.canUse('p',index).ok,!shared(cell),'engine, square '+index);
   const report=Coverage.validate({cells,people,placements:[{personId:'p',index}],objects:[placedObject],culpritId:'p',victimId:'p',expectedCharacterCount:1});
   assert.equal(report.errors.some(e=>/non-occupiable/.test(e)),shared(cell),'coverage validator, square '+index);
  });
 }
});
test('the solver never places anyone on furniture and does not alter the board',()=>{
 const cells=grid(3),before=JSON.stringify(cells),people=[{id:'v'},{id:'a'}],evidence=[object(0,0,{width:2,height:1})];
 const result=Solver.solve({people,cells,clues:[],evidence,activeFloorKey:'GF',maxSolutions:1000});
 assert.ok(result.solutionCount>0);
 for(const s of result.solutions)for(const x of s)assert.ok(!(x.cell.row===0&&x.cell.column<2));
 assert.equal(JSON.stringify(cells),before);
});
test('the truth check rejects a character standing on furniture',()=>{
 const cells=grid(3),truth={victimId:'v',culpritId:'a',placements:[{personId:'v',row:0,column:0,roomId:'A',floor:'GF'},{personId:'a',row:1,column:1,roomId:'A',floor:'GF'}]};
 assert.equal(Truth.rules({...truth,evidence:[]},cells).squaresPermitted,true);
 assert.equal(Truth.rules({...truth,evidence:[object(0,0)]},cells).squaresPermitted,false);
 assert.equal(Truth.rules({...truth,evidence:[object(0,0,{occupiable:true})]},cells).squaresPermitted,true);
});

const feature=(charactersCanStand,extra={})=>({id:'f',sourceType:'architectural-feature',label:'Sofa',floor:'GF',row:0,column:0,width:2,height:2,footprint:[{row:0,column:0},{row:1,column:0},{row:1,column:1}],...(charactersCanStand===undefined?{}:{charactersCanStand}),...extra});

test('a map feature closes its actual squares only when it says No',()=>{
 assert.deepEqual(barred(grid(3),[feature(false)]),[0,3,4]);
 for(const value of [true,undefined])assert.deepEqual(barred(grid(3),[feature(value)]),[]);
});
test('names and types never decide whether a feature can be stood on',()=>{
 for(const [label,featureType] of [['Tank','fireplace'],['Toilet','doorway'],['Dining Table','other'],['Column','column']])
  assert.deepEqual(barred(grid(3),[feature(undefined,{label,featureType})]),[],label);
});
test('loading a board closes "No" features to characters and objects, and leaves the saved map alone',()=>{
 const saved=[{id:'a',charactersCanStand:false,footprint:[{x:1,y:0},{x:2,y:0}]},{id:'b',footprint:[{x:0,y:1}]},{id:'c',charactersCanStand:true,footprint:[{x:1,y:1}]}];
 const before=JSON.stringify(saved),cells=Occupancy.closeSquares(grid(3),saved);
 assert.equal(cells.map((c,i)=>c.characterAllowed?-1:i).filter(i=>i>=0).join(),'1,2');
 assert.equal(cells.map((c,i)=>c.objectAllowed?-1:i).filter(i=>i>=0).join(),'1,2');
 assert.ok(cells.every(c=>!c.blocked));
 assert.equal(JSON.stringify(saved),before);
 // Player placement and object placement then refuse those squares.
 const engine=Engine.create({rows:3,columns:3,cells,people:[{id:'p'}]});
 assert.equal(engine.canUse('p',1).ok,false);assert.equal(engine.canUse('p',4).ok,true);
 assert.equal(engine.placeObject(object(0,1)).ok,false);
 assert.equal(engine.toggleManualX(1).ok,false);
 assert.equal(engine.coverage().unresolved.some(x=>x.index===1||x.index===2),false);
});
test('the solver and truth check respect a "No" feature without the board flag',()=>{
 const cells=grid(3),people=[{id:'v'},{id:'a'}];
 const result=Solver.solve({people,cells,clues:[],evidence:[feature(false)],activeFloorKey:'GF',maxSolutions:1000});
 assert.ok(result.solutionCount>0);
 for(const s of result.solutions)for(const x of s)assert.ok(![0,3,4].includes(x.cell.row*3+x.cell.column));
 const truth={victimId:'v',culpritId:'a',placements:[{personId:'v',row:0,column:0,roomId:'A',floor:'GF'},{personId:'a',row:2,column:2,roomId:'A',floor:'GF'}]};
 assert.equal(Truth.rules({...truth,evidence:[feature(false)]},cells).squaresPermitted,false);
 assert.equal(Truth.rules({...truth,evidence:[feature(true)]},cells).squaresPermitted,true);
});

const bench=object(0,0,{width:3,height:3,occupiable:true,label:'bench'});
test('an occupiable object holds one character in the solver, truth check, validator and engine',()=>{
 const cells=grid(3),people=[{id:'v'},{id:'a'}];
 assert.equal(Solver.solve({people,cells,clues:[],evidence:[bench],activeFloorKey:'GF',maxSolutions:1000}).status,'NONE');
 const truth={victimId:'v',culpritId:'a',placements:[{personId:'v',row:0,column:0,roomId:'A',floor:'GF'},{personId:'a',row:1,column:1,roomId:'A',floor:'GF'}]};
 const rules=Truth.rules({...truth,evidence:[bench]},cells);assert.equal(rules.furnitureNotShared,false);assert.equal(rules.valid,false);
 assert.equal(Truth.rules({...truth,evidence:[]},cells).valid,true);
 const engine=Engine.create({rows:3,columns:3,cells,people});engine.placeObject(bench);
 assert.equal(engine.togglePossible('v',0).ok,true);assert.equal(engine.togglePossible('a',4).ok,true);
 assert.equal(engine.confirm('v',0).ok,true);assert.equal(engine.canUse('a',4).ok,false);
 const report=Coverage.validate({cells,people,placements:[{personId:'v',index:0},{personId:'a',index:4}],objects:[engine.objects.get('o')],culpritId:'a',victimId:'v',expectedCharacterCount:2});
 assert.ok(report.errors.some(e=>/More than one character occupies bench/.test(e)),report.errors.join());
});
test('the placement generator never gives two characters the same occupiable object',()=>{
 // Two rooms; most of each room is one large bench.
 const size=8,cells=grid(size).map(c=>({...c,roomId:c.column<4?'A':'B'}));
 const seat=i=>cells[i].row<6&&cells[i].column<3?'left':cells[i].row<6&&cells[i].column>4?'right':null;
 let found=0,seed=7;const random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 for(let n=0;n<200;n++){
  const result=Placement.find({cells,eligible:()=>true,count:5,random,seat});
  if(!result.placements)continue;found++;
  const used=result.placements.map(p=>seat(p.index)).filter(Boolean);
  assert.equal(new Set(used).size,used.length,used.join());
 }
 assert.ok(found>150,'arrangements found: '+found);
});
