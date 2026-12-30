'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const file=process.env.TRUTH_CHECK||path.join(__dirname,'../../public/games/deducto/validators/investigation-truth-check.js');
const context={window:{}};vm.runInNewContext(fs.readFileSync(file,'utf8'),context);
const {check}=context.window.DeductoTruthCheck;

// Each entry is [person, floor, row, column, area]. Areas starting "x" are exterior.
// "v" is the victim and "k" the culprit. The solver answer is set to the same
// arrangement, so only the rule checks can reject it.
function run(entries,{claim={},answer,squares={}}={}){
 const cells=entries.map(([,floor,row,column,roomId])=>({floor,row,column,roomId,countsAsRoom:roomId[0]!=='x'}));
 // squares[i] overrides the board record under the i-th entry.
 for(const [i,flags] of Object.entries(squares))Object.assign(cells[i],flags);
 const placements=entries.map(([personId,floor,row,column,roomId])=>({personId,floor,row,column,roomId}));
 const solution=placements.map((p,i)=>({personId:p.personId,cell:cells[i]}));
 const truth={victimId:'v',culpritId:'k',placements,...claim};
 return check({status:'UNIQUE',solutions:[answer?answer(solution):solution]},truth,cells);
}
const G='GF';
const rejected=(name,entries,failing,options)=>test('rejects: '+name,()=>{
 const r=run(entries,options);assert.equal(r.matches,false);assert.equal(r[failing],false,failing+' '+JSON.stringify(r));
});
const accepted=(name,entries)=>test('accepts: '+name,()=>assert.equal(run(entries).matches,true));

accepted('one pair and single occupants',[['v',G,0,0,'A'],['k',G,1,1,'A'],['a',G,2,2,'B']]);
accepted('another room holding three',[['v',G,0,0,'A'],['k',G,1,1,'A'],['a',G,2,2,'B'],['b',G,3,3,'B'],['c',G,4,4,'B']]);
accepted('an exterior area holding exactly two',[['v',G,0,0,'A'],['k',G,1,1,'A'],['a',G,2,2,'x'],['b',G,3,3,'x']]);

rejected('victim and culprit in an exterior area while another room holds the only pair',
 [['v',G,0,0,'x'],['k',G,1,1,'x'],['a',G,2,2,'B'],['b',G,3,3,'B']],'pairIsVictimAndCulprit');
rejected('victim and culprit in an exterior area and no room pair',[['v',G,0,0,'x'],['k',G,1,1,'x'],['a',G,2,2,'B']],'onePairRoom');
rejected('victim in a room, culprit in an exterior area',[['v',G,0,0,'A'],['k',G,1,1,'x'],['a',G,2,2,'B'],['b',G,3,3,'B']],'pairIsVictimAndCulprit');
rejected('a second room with exactly two',[['v',G,0,0,'A'],['k',G,1,1,'A'],['a',G,2,2,'B'],['b',G,3,3,'B']],'onePairRoom');
rejected('a third person in the victim room',[['v',G,0,0,'A'],['k',G,1,1,'A'],['a',G,2,2,'A']],'onePairRoom');
rejected('victim paired with someone other than the culprit',[['v',G,0,0,'A'],['a',G,1,1,'A'],['k',G,2,2,'B']],'pairIsVictimAndCulprit');
rejected('the only pair does not include the victim',[['v',G,0,0,'A'],['k',G,1,1,'B'],['a',G,2,2,'B']],'pairIsVictimAndCulprit');
rejected('victim and culprit on the same square',[['v',G,0,0,'A'],['k',G,0,0,'A']],'victimAndCulpritApart');
rejected('victim and culprit in the same row',[['v',G,0,0,'A'],['k',G,0,1,'A']],'victimAndCulpritApart');
rejected('victim and culprit in the same column',[['v',G,0,0,'A'],['k',G,1,0,'A']],'victimAndCulpritApart');
rejected('the same room name on two different floors',[['v',G,0,0,'A'],['k','UF',1,1,'A']],'onePairRoom');
rejected('a room claim that disagrees with the board',[['v',G,0,0,'A'],['k',G,1,1,'A'],['a',G,2,2,'B']],'onBoard',
 {claim:{placements:[['v',0,0,'A'],['k',1,1,'A'],['a',2,2,'C']].map(([personId,row,column,roomId])=>({personId,floor:G,row,column,roomId}))}});
rejected('a placement on a square the board does not have',[['v',G,0,0,'A'],['k',G,1,1,'A']],'onBoard',
 {claim:{placements:[['v',0,0],['k',7,7]].map(([personId,row,column])=>({personId,floor:G,row,column,roomId:'A'}))}});
rejected('one person listed twice',[['v',G,0,0,'A'],['k',G,1,1,'A'],['k',G,2,2,'B']],'onBoard');
rejected('a solver answer that differs from the hidden arrangement',[['v',G,0,0,'A'],['k',G,1,1,'A'],['a',G,2,2,'B']],'placementsMatch',
 {answer:s=>[s[0],s[1],{personId:'a',cell:{floor:G,row:3,column:3,roomId:'B'}}]});

// Square permissions. The arrangement is otherwise legal, so only the permission
// check can reject it.
const legal=[['v',G,0,0,'A'],['k',G,1,1,'A'],['a',G,2,2,'B'],['b',G,3,3,'x']];
const who=['the victim','the culprit','another character','a character in an exterior area'];
for(const [name,flags] of [['blocked',{blocked:true}],['characterAllowed false',{characterAllowed:false}]])
 who.forEach((person,i)=>test('rejects: '+person+' on a square marked '+name,()=>{
  const r=run(legal,{squares:{[i]:flags}});
  assert.equal(r.squaresPermitted,false);assert.equal(r.valid,false);assert.equal(r.matches,false);
  // Nothing else is wrong with the arrangement.
  assert.ok(r.onBoard&&r.onePairRoom&&r.pairIsVictimAndCulprit&&r.victimAndCulpritApart&&r.placementsMatch);
 }));
test('accepts: squares explicitly permitted, or with no permission flags',()=>{
 const open={blocked:false,characterAllowed:true};
 assert.equal(run(legal,{squares:{0:open,1:open,2:open,3:open}}).matches,true);
 assert.equal(run(legal).matches,true);
});
test('accepts: a blocked square that nobody stands on',()=>{
 const cells=legal.map(([,floor,row,column,roomId])=>({floor,row,column,roomId,countsAsRoom:roomId!=='x'}));
 cells.push({floor:G,row:4,column:4,roomId:'B',blocked:true,characterAllowed:false});
 const placements=legal.map(([personId,floor,row,column,roomId])=>({personId,floor,row,column,roomId}));
 assert.equal(context.window.DeductoTruthCheck.rules({victimId:'v',culpritId:'k',placements},cells).valid,true);
});
