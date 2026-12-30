'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'../../public/games/deducto');
const context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'validators/final-clue.js'),'utf8'),context);
const {reveal}=context.window.DeductoFinalClue;
const page=fs.readFileSync(path.join(root,'saved-board-placement-test.html'),'utf8');
const people=[{id:'person-1',name:'Ada'},{id:'person-2',name:'Ben'},{id:'person-3',name:'Cy'}];
const spot=(personId,row,column,roomId)=>({personId,row,column,roomId,floor:'GF'});
const truth={victimId:'person-2',culpritId:'person-1',placements:[spot('person-1',0,0,'A'),spot('person-2',1,1,'A'),spot('person-3',2,2,'B')]};
const all=Object.fromEntries(truth.placements.map(p=>[p.personId,p]));

test('final clue stays locked until everyone is confirmed correctly',()=>{
 assert.equal(reveal({},truth,people),null);
 assert.equal(reveal({'person-1':all['person-1'],'person-2':all['person-2']},truth,people),null);
 assert.equal(reveal({...all,'person-3':{...all['person-3'],column:3}},truth,people),null);
 assert.equal(reveal({...all,'person-3':{...all['person-3'],floor:'UF'}},truth,people),null);
 assert.equal(reveal(all,null,people),null);
});
test('final clue names the victim once the board is correct',()=>{
 assert.equal(reveal(all,truth,people).text,'The victim was Ben.');
});
test('the page builds no victim clue of its own and uses no role-revealing ids',()=>{
 assert.ok(!page.includes('victim-identification'),'victim clue must only come from final-clue.js');
 assert.ok(!page.includes('The victim was'));
 assert.ok(!/'(chef|security)'/.test(page));
 assert.ok(!page.includes('requireFinalVictimClue'),'the placement solver must not receive the victim');
});
