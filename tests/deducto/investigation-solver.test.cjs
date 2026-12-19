'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('../../public/games/deducto/validators/investigation-solver.js'),'utf8'),context);
const solve=context.window.DeductoInvestigationSolver.solve;
function fixture(){const cells=[];for(let row=0;row<3;row++)for(let column=0;column<3;column++)cells.push({row,column,floor:'GF',roomId:row===0?'incident':row===1?'library':'garden'});return {people:[{id:'security'},{id:'chef'},{id:'a'}],cells,evidence:[],culpritId:'security',victimId:'chef',activeFloorKey:'GF',objectRelation:()=> 'not-related'};}
test('returns unique for one valid arrangement',()=>{const f=fixture(),clues=[{personId:'security',type:'character-room',roomId:'incident'},{personId:'chef',type:'character-room',roomId:'incident'},{personId:'a',type:'character-room',roomId:'garden'}];assert.equal(solve({...f,clues}).status,'UNIQUE');});
test('returns multiple when more than one arrangement exists',()=>assert.equal(solve(fixture()).status,'MULTIPLE'));
test('returns none for impossible clue domains',()=>{const f=fixture();assert.equal(solve({...f,clues:f.people.map(p=>({personId:p.id,type:'character-room',roomId:'missing'}))}).status,'NONE');});
test('returns inconclusive on search limit',()=>{const r=solve({...fixture(),nodeLimit:1});assert.equal(r.status,'INCONCLUSIVE');assert.equal(r.nodes,1);});
test('enforces row and column uniqueness',()=>{const f=fixture();f.cells=f.cells.map(c=>({...c,roomId:'incident'}));assert.notEqual(solve(f).status,'UNIQUE');});
test('enforces culprit and victim as the only pair in one room',()=>{const f=fixture();f.cells=f.cells.map(c=>({...c,roomId:'incident'}));assert.notEqual(solve(f).status,'UNIQUE');});
