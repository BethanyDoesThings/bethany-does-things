'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
globalThis.window=globalThis;
const G=path.join(__dirname,'../../public/games/deducto');
for(const f of ['assets/investigation-object-library.js','assets/characters/character-profile-generator.js','validators/character-placement.js','validators/spatial-relations.js','validators/occupancy.js','validators/investigation-solver.js','validators/investigation-truth-check.js','play/boards.js','play/puzzle.js'])require(path.join(G,f));
const P=DeductoPlayPuzzle,B=DeductoPlayBoards,made=[],N=Number(process.env.PER_LEVEL)||6;
const SIZES=(process.env.SIZES||'8,12,16,20,40x20,40').split(',').map(n=>Number(n)||n),across=n=>Number(String(n).split('x')[0]),down=n=>Number(String(n).split('x').at(-1));
for(const size of SIZES)for(const difficulty of Object.keys(P.DIFFICULTY))for(let s=1;s<=N;s++){const t=Date.now();made.push({c:P.make({difficulty,seed:s*7717,size}),size,difficulty,s,ms:Date.now()-t});}
const view=c=>({cells:c.cells,open:c.open,objects:c.objects,people:c.people.map(p=>p.first)});

test('every request produces a case at the chosen difficulty',()=>{
 for(const {c,size,difficulty} of made){assert.ok(c);assert.equal(c.cells.length,across(size)*down(size));assert.ok(c.people.length>=down(size)-1&&c.people.length<=down(size));assert.equal(c.difficulty,difficulty);const k=P.rules(difficulty,down(size)),v=view(c),d=P.deduce(v,c.clues.map(x=>P.read(x.text,v)),k.limits);assert.ok(d.solved&&k.fits(d));}
 for(const size of SIZES)for(const d of Object.keys(P.DIFFICULTY)){const l=made.filter(m=>m.difficulty===d&&m.size===size),ms=l.map(m=>m.ms).sort((a,b)=>a-b);console.log(size,d,'ms median',ms[ms.length>>1],'max',ms.at(-1),'clues',Math.min(...l.map(m=>m.c.clues.length))+'-'+Math.max(...l.map(m=>m.c.clues.length)),'boards',new Set(l.map(m=>m.c.boardId)).size);}
});
test('each case has one answer, reached without guessing, from the sentences alone',()=>{
 for(const {c} of made){const v=view(c),q=c.clues.map(x=>P.read(x.text,v)),d=P.deduce(v,q);
  assert.ok(d.solved);assert.deepEqual(d.left.map(l=>l[0]),c.where);assert.deepEqual(P.answers(v,q),[c.where]);
  assert.equal(new Set(q.map(x=>x.person)).size,c.people.length);assert.ok(q.every(x=>x.size>=2));}
});
test('no clue leaves a long list of squares, and nobody has a second clue that adds nothing',()=>{
 for(const {c} of made){const v=view(c),q=c.clues.map(x=>P.read(x.text,v)),left=l=>v.open.filter((o,i)=>o&&l.every(k=>k.allow[i])).length;
  q.forEach(k=>{assert.ok(k.size<=(k.type==='same-room'?6:8),k.text);});
  c.people.forEach((_,p)=>{const own=q.filter(k=>k.person===p);assert.equal(new Set(own.map(k=>k.label)).size,own.length);if(own.length>1)own.forEach(k=>assert.ok(left(own.filter(x=>x!==k))>left(own),k.text));});}
});
test('no diagonal clue, no coordinate, no answer in the wording',()=>{
 for(const {c} of made)for(const {text} of c.clues){assert.doesNotMatch(text,/diagonal|north-?east|north-?west|south-?east|south-?west|victim|culprit/i);assert.doesNotMatch(text,/\b[A-H][1-8]\b/);}
});
test('"right next to" means a touching square in the same room, and older saved wording still reads the same',()=>{
 let seen=0;
 for(const {c} of made)for(const {text} of c.clues){assert.doesNotMatch(text,/ beside /);if(!/ right next to /.test(text))continue;seen++;
  const v=view(c),q=P.read(text,v),o=c.objects[c.clues.find(x=>x.text===text).item];assert.deepEqual(P.read(text.replace(' right next to ',' beside '),v).allow,q.allow);
  q.allow.forEach((ok,i)=>{if(ok)assert.equal(Math.abs(v.cells[i].row-o.row)+Math.abs(v.cells[i].column-o.column),1);});}
 assert.ok(seen);
});
test('the culprit and victim are the only two in their room, and no other room holds two',()=>{
 for(const {c} of made){const count={};c.where.forEach((i,p)=>{if(c.cells[i].countsAsRoom)(count[c.cells[i].roomId]??=[]).push(p);});
  const pairs=Object.values(count).filter(l=>l.length===2);assert.equal(pairs.length,1);assert.deepEqual(new Set(pairs[0]),new Set([c.culprit,c.victim]));
  assert.equal(new Set(c.where.map(i=>c.cells[i].row)).size,c.where.length);assert.equal(new Set(c.where.map(i=>c.cells[i].column)).size,c.where.length);}
});
test('items on a board have clearly different names, and people different first names',()=>{
 for(const {c} of made){assert.equal(new Set(c.people.map(p=>p.first)).size,c.people.length);
  c.clues.forEach(q=>assert.doesNotMatch(q.text,/ not /));
  c.objects.forEach((a,i)=>c.objects.slice(i+1).forEach(b=>{const room=o=>c.cells.find(x=>x.row===o.row&&x.column===o.column).roomName;
   if(c.cells.length>700&&a.label===b.label)assert.notEqual(room(a),room(b));else assert.ok(!P.alike(a.label,b.label),a.label+' / '+b.label);}));}
});
test('the same seed gives the same case, and a tampered case is refused',()=>{
 const {c,size,difficulty,s}=made[0];assert.deepEqual(P.make({difficulty,seed:s*7717,size}),c);
 assert.ok(P.approve(c));
 assert.ok(!P.approve({...c,clues:c.clues.slice(0,3)}));
 assert.ok(!P.approve({...c,where:[c.where[1],c.where[0],...c.where.slice(2)]}));
});
test('every starter board is the size it says and can produce a case',()=>{
 for(const b of B.list){assert.ok(b.rows.length===down(b.size)&&b.rows.every(l=>l.length===across(b.size)));assert.equal(P.make({seed:11,boardId:b.id,difficulty:'easy'}).boardId,b.id);}
});
