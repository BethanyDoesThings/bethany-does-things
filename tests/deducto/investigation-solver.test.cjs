'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('../../public/games/deducto/validators/occupancy.js'),'utf8'),context);vm.runInNewContext(fs.readFileSync(require.resolve('../../public/games/deducto/validators/spatial-relations.js'),'utf8'),context);vm.runInNewContext(fs.readFileSync(require.resolve('../../public/games/deducto/validators/investigation-solver.js'),'utf8'),context);
const solve=context.window.DeductoInvestigationSolver.solve;
function fixture(full=false){
 const cells=[];
 for(let row=0;row<3;row++)for(let column=0;column<3;column++){
  const index=row*3+column,active=full||[0,4,8].includes(index);
  cells.push({row,column,floor:'GF',roomId:index===0||index===4?'incident':index===8?'garden':'other',blocked:!active,characterAllowed:active});
 }
 return {people:[{id:'security'},{id:'chef'},{id:'a'}],cells,evidence:[{objectId:'marker',roomId:'incident',row:0,column:0,width:1,height:1}],culpritId:'security',victimId:'chef',activeFloorKey:'GF',objectRelation:(cell)=>cell.row===1&&cell.column===1?'southeast':'not-related'};
}
test('returns unique for one valid arrangement',()=>{
 const f=fixture(),clues=[{personId:'security',type:'object-direction',objectId:'marker',relation:'southeast'},{personId:'chef',type:'character-room',roomId:'incident'},{personId:'a',type:'character-room',roomId:'garden'}];
 const r=solve({...f,clues});assert.equal(r.status,'UNIQUE');assert.equal(r.solutionCount,1);
});
test('returns multiple when more than one arrangement exists',()=>assert.equal(solve(fixture(true)).status,'MULTIPLE'));
test('comparative clues constrain one character relative to another',()=>{
 const f=fixture();
 // The solver no longer knows who the culprit is, so the clues must say where "a" was.
 const clues=[{type:'character-relative',personId:'security',otherPersonId:'chef',relation:'north'},{type:'character-room',personId:'a',roomId:'garden'}];
 const r=solve({...f,clues});
 assert.equal(r.status,'UNIQUE');
 const positions=new Map(r.solutions[0].map(x=>[x.personId,x.cell]));
 assert.ok(positions.get('security').row<positions.get('chef').row);
});
test('exclusion clues remove rooms containing the excluded object type',()=>{
 const f=fixture(true);
 f.cells=f.cells.map(c=>({...c,roomId:c.column===0?'incident':c.column===1?'library':'garden'}));
 f.evidence=[{objectId:'book',label:'book',roomId:'library'}];
 const clues=[{personId:'security',type:'character-not-object',objectLabel:'book',roomIds:['library']}];
 const r=solve({...f,clues});
 assert.ok(r.solutions.every(s=>s.find(x=>x.personId==='security').cell.roomId!=='library'));
});
test('combined architectural clues enforce both the room anchor and feature relationship',()=>{
 const f=fixture();
 f.evidence.push({featureId:'door',id:'door',roomId:'incident',footprint:[{row:0,column:0}]});
 const clues=[
  {personId:'security',type:'architectural-adjacency',featureId:'door',anchorObjectId:'marker',roomId:'incident',relation:'southeast'},
  {personId:'chef',type:'character-room',roomId:'incident'},
  {personId:'a',type:'character-room',roomId:'garden'}
 ];
 const r=solve({...f,clues});
 assert.equal(r.status,'UNIQUE');
 const security=r.solutions[0].find(x=>x.personId==='security').cell;
 assert.equal(security.roomId,'incident');
 assert.equal(security.row,1);assert.equal(security.column,1);
});
test('returns none for impossible clue domains',()=>{const f=fixture();assert.equal(solve({...f,clues:f.people.map(p=>({personId:p.id,type:'character-room',roomId:'missing'}))}).status,'NONE');});

test('accepts a correctly ordered final clue identifying the configured victim',()=>{
 const f=fixture(),clues=[
  {personId:'security',type:'object-direction',objectId:'marker',relation:'southeast'},
  {personId:'chef',type:'character-room',roomId:'incident'},
  {personId:'a',type:'character-room',roomId:'garden'},
  {id:'C4',type:'victim-identification',personId:'chef',text:'The victim was the chef.'}
 ];
 const r=solve({...f,clues,requireFinalVictimClue:true});
 assert.equal(r.status,'UNIQUE');assert.equal(r.finalVictimClueValid,true);
});
test('the truth check rejects a wrong culprit or placement',()=>{
 const truthContext={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('../../public/games/deducto/validators/investigation-truth-check.js'),'utf8'),truthContext);
 const check=truthContext.window.DeductoTruthCheck.check;
 const truth={victimId:'chef',culpritId:'security',placements:[['security',1,1,'incident'],['chef',0,0,'incident'],['a',2,2,'garden']].map(([personId,row,column,roomId])=>({personId,row,column,roomId,floor:'GF'}))};
 const cells=fixture().cells;
 const clues=[{personId:'security',type:'object-direction',objectId:'marker',relation:'southeast'},{personId:'chef',type:'character-room',roomId:'incident'},{personId:'a',type:'character-room',roomId:'garden'},{type:'victim-identification',personId:'chef'}];
 const r=solve({...fixture(),clues,requireFinalVictimClue:true});
 assert.equal(check(r,truth,cells).matches,true);
 assert.equal(check(r,{...truth,culpritId:'a'},cells).matches,false);
 assert.equal(check(r,{...truth,placements:truth.placements.map(p=>p.personId==='a'?{...p,column:3}:p)},cells).matches,false);
});
test('rejects a victim-identification clue when it is not the last clue',()=>{
 const f=fixture(),clues=[
  {id:'C1',type:'victim-identification',personId:'chef',text:'The victim was the chef.'},
  {id:'C2',type:'character-room',personId:'a',roomId:'garden'}
 ];
 const r=solve({...f,clues,requireFinalVictimClue:true});
 assert.equal(r.status,'NONE');assert.equal(r.finalVictimClueValid,false);
});
test('requires a final victim-identification clue for player-facing validation',()=>{
 const r=solve({...fixture(),requireFinalVictimClue:true});
 assert.equal(r.status,'NONE');assert.equal(r.finalVictimClueValid,false);
});

test('returns a satisfiable first solution without claiming uniqueness',()=>{const r=solve({...fixture(true),nodeLimit:1000,maxSolutions:1,stopAfterFirst:true});assert.equal(r.status,'SAT');assert.equal(r.solutionCount,1);});
test('returns inconclusive on search limit',()=>{const r=solve({...fixture(true),nodeLimit:1});assert.equal(r.status,'INCONCLUSIVE');assert.equal(r.nodes,1);});
test('enforces one character per row and column',()=>{const f=fixture(true);f.cells=f.cells.map(c=>({...c,roomId:'incident'}));assert.notEqual(solve(f).status,'UNIQUE');});
test('enforces culprit and victim as the only pair in a room',()=>{const f=fixture(true);f.cells=f.cells.map(c=>({...c,roomId:'incident'}));assert.notEqual(solve(f).status,'UNIQUE');});
