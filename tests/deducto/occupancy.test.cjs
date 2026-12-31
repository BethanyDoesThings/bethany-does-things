'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const context={window:{}};context.self=context.window;
for(const file of ['validators/occupancy.js','validators/spatial-relations.js','validators/investigation-solver.js','validators/investigation-truth-check.js','validators/character-square-coverage-validator.js','placement-engine.js'])
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../public/games/deducto',file),'utf8'),context);
const {DeductoOccupancy:Occupancy,DeductoInvestigationSolver:Solver,DeductoTruthCheck:Truth,DeductoPlacementEngine:Engine,DeductoCharacterSquareValidator:Coverage}=context.window;

const grid=(size)=>Array.from({length:size*size},(_,i)=>({row:Math.floor(i/size),column:i%size,floor:'GF',roomId:'A',countsAsRoom:true,blocked:false,characterAllowed:true,objectAllowed:true}));
const object=(row,column,extra={})=>({id:'o',objectId:'o',label:'sofa',roomId:'A',floor:'GF',row,column,width:1,height:1,occupiable:false,walkableOverlay:false,...extra});
const barred=(cells,objects)=>cells.map((c,i)=>Occupancy.blockedBy(objects)(c)?i:-1).filter(i=>i>=0);

test('a solid object closes its whole footprint',()=>{
 assert.deepEqual(barred(grid(4),[object(1,1,{width:3,height:2})]),[5,6,7,9,10,11]);
});
test('occupiable objects, walkable overlays and architectural features stay open',()=>{
 for(const extra of [{occupiable:true},{walkableOverlay:true},{sourceType:'architectural-feature'},{occupiable:undefined}])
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
