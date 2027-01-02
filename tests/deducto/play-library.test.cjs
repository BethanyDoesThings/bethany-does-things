'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),site=require('./support/site.cjs');
globalThis.window=globalThis;
for(const f of ['assets/investigation-object-library.js','assets/characters/character-profile-generator.js','validators/character-placement.js','validators/spatial-relations.js','validators/occupancy.js','validators/investigation-solver.js','validators/investigation-truth-check.js','play/boards.js','play/puzzle.js'])require(path.join(__dirname,'../../public/games/deducto',f));
const all={character:true,occupyingObject:true,blockingObject:true,walkableObject:true};
const ROOMS={L:['Grand Library','room'],K:['Kitchen','room'],B:['Master Bedroom','room'],H:['Back Hallway','room'],G:['Rose Garden','exterior']};
const PLAN=['LLLHKKKK','LLLHKKKK','LLLHKKKK','LLLHKKKK','BBBBBBGG','BBBBBBGG','BBBBBBGG','BBBBBB..'];
const floor=(rows,id)=>({floorId:id,name:id,spaces:Object.entries(ROOMS).map(([k,[name,type]])=>({id:k,name,type,color:'#abcdef'})),
 squares:rows.flatMap((l,y)=>[...l].map((c,x)=>({squareId:id+x+','+y,x,y,spaceId:c==='.'?null:c,playable:c!=='.',placementPermissions:c==='.'?{}:all,occupancy:{secret:1}})))});
const map=(rows=PLAN,size=8,tall=size)=>({board:{name:'Rose House',boardId:'MNS-001',status:'draft',dimensions:{columns:size,rows:tall},sourceNote:'private'},gridAlignment:{x:10,y:12,scale:80},
 floors:{GF:floor(rows,'FLOOR-GF'),UF:floor(Array(8).fill('........'),'FLOOR-UF')},
 architecturalFeatures:{floors:{GF:[{id:'f',name:'Fireplace',notes:'private',charactersCanStand:false,footprint:[{x:0,y:0}]}]}},
 artworkAssociations:[{floorId:'FLOOR-GF',alignment:{left:1,top:2,width:103,height:104}}]});
const save=async(s,m,art=true)=>{const form=new FormData();form.append('name','Rose House');form.append('map',JSON.stringify(m));if(art)form.append('artwork_GF',new File([new Uint8Array([1,2,3])],'plan.png',{type:'image/png'}));
 const r=await s.call('/api/deducto/maps',{method:'POST',body:form,admin:true});assert.equal(r.status,201);return (await r.json()).id;};
const setStatus=(s,id,status,admin=true)=>s.call('/api/deducto/maps/'+id+'/status',{method:'POST',admin,headers:{'Content-Type':'application/json'},body:JSON.stringify({status})});
const listed=async s=>(await (await s.call('/api/deducto/play/boards')).json()).boards;

test('players see a board only while it is approved, and only an administrator can approve',async()=>{
 const s=await site(),id=await save(s,map()),art='/api/deducto/play/boards/'+id+'/artwork/GF';
 assert.deepEqual(await listed(s),[]);assert.equal((await s.call(art)).status,404);
 assert.equal((await setStatus(s,id,'approved',false)).status,401);assert.deepEqual(await listed(s),[]);
 assert.equal((await setStatus(s,id,'approved')).status,200);
 const [b]=await listed(s);assert.equal(b.id,id);
 const text=JSON.stringify(b);for(const hidden of ['private','secret','objectKey','plan.png'])assert.ok(!text.includes(hidden),hidden);
 const r=await s.call(b.floors.GF.artwork.url);assert.equal(r.status,200);assert.deepEqual([...new Uint8Array(await r.arrayBuffer())],[1,2,3]);
 // The editor reads the saved status back, so an edit keeps the board approved.
 const again=(await (await s.call('/api/deducto/maps/'+id,{admin:true})).json()).map;assert.equal(again.board.status,'approved');assert.equal(again.board.sourceNote,'private');
 await setStatus(s,id,'draft');assert.deepEqual(await listed(s),[]);assert.equal((await s.call(art)).status,404);
});
test('the player side cannot write, and the library itself still needs a login',async()=>{
 const s=await site(),id=await save(s,map());
 for(const method of ['POST','DELETE','PUT'])assert.equal((await s.call('/api/deducto/play/boards',{method})).status,405);
 assert.equal((await s.call('/api/deducto/maps')).status,401);assert.equal((await s.call('/api/deducto/maps/'+id)).status,401);
 assert.equal((await setStatus(s,id,'retired')).status,400);
});
test('deleting a map needs a login, and removes only that map and its pictures',async()=>{
 const s=await site(),a=await save(s,map()),b=await save(s,map()),del=(id,admin)=>s.call('/api/deducto/maps/'+id,{method:'DELETE',admin}),ids=async()=>(await (await s.call('/api/deducto/maps',{admin:true})).json()).maps.map(m=>m.id);
 await setStatus(s,a,'approved');assert.equal(s.files.size,2);
 assert.equal((await del(a,false)).status,401);assert.equal((await ids()).length,2);assert.equal(s.files.size,2);
 assert.equal((await del(a,true)).status,200);assert.deepEqual(await ids(),[b]);assert.equal(s.files.size,1);assert.ok([...s.files.keys()][0].includes(b));
 assert.deepEqual(await listed(s),[]);assert.equal((await del(a,true)).status,404);assert.equal((await s.call('/api/deducto/maps/'+b+'/artwork/GF',{admin:true})).status,200);
});
test('a 12 x 12 board is listed for its own size only, and a 40 x 40 board can be approved',async()=>{
 const s=await site(),m=map(Array(12).fill('LLLLLLKKKKKK'),12);m.floors={GF:m.floors.GF};const id=await save(s,m,false);
 assert.equal((await setStatus(s,id,'approved')).status,200);assert.deepEqual(await listed(s),[]);
 const at=async n=>(await (await s.call('/api/deducto/play/boards?size='+n)).json()).boards;
 assert.deepEqual((await at(12)).map(b=>b.id),[id]);assert.deepEqual(await at(20),[]);assert.deepEqual(await at(24),[]);
 const big=map(Array(40).fill('L'.repeat(20)+'K'.repeat(20)),40);big.floors={GF:big.floors.GF};
 const bigId=await save(s,big,false);assert.equal((await setStatus(s,bigId,'approved')).status,200);assert.deepEqual((await at(40)).map(b=>b.id),[bigId]);
});
test('a 40 x 20 board is kept apart from 40 x 40, and other shapes are refused',async()=>{
 const s=await site(),at=async n=>(await (await s.call('/api/deducto/play/boards?size='+n)).json()).boards,one=(cols,rows)=>{const m=map(Array(rows).fill('L'.repeat(cols/2)+'K'.repeat(cols/2)),cols,rows);m.floors={GF:m.floors.GF};return m;};
 const id=await save(s,one(40,20),false);assert.equal((await setStatus(s,id,'approved')).status,200);
 assert.deepEqual((await at('40x20')).map(b=>b.id),[id]);assert.deepEqual(await at(40),[]);assert.deepEqual(await at(20),[]);assert.deepEqual(await at('20x40'),[]);
 const [b]=(await at('40x20')).flatMap(DeductoPlayBoards.fromSaved);assert.equal(b.size,'40x20');assert.equal(DeductoPlayBoards.widthOf(b.cells),40);
 const form=new FormData();form.append('name','x');form.append('map',JSON.stringify(one(20,40)));assert.equal((await s.call('/api/deducto/maps',{method:'POST',body:form,admin:true})).status,400);
});
test('a saved floor plan keeps its rooms, closed squares and alignment, and makes fair puzzles',async()=>{
 const s=await site(),id=await save(s,map());await setStatus(s,id,'approved');
 const boards=DeductoPlayBoards.fromSaved((await listed(s))[0]);assert.equal(boards.length,1);const b=boards[0],at=(x,y)=>b.cells[y*8+x];
 assert.deepEqual(b.art.image,{left:1,top:2,width:103,height:104});assert.deepEqual(b.art.grid,{x:10,y:12,scale:80});
 assert.equal(at(0,0).characterAllowed,false,'feature marked No');assert.equal(at(3,0).characterAllowed,false,'hallway');assert.equal(at(7,7).blocked,true);
 assert.equal(at(7,5).countsAsRoom,false);assert.equal(at(7,5).characterAllowed,true);assert.equal(at(1,1).roomName,'Grand Library');
 for(let seed=1;seed<=6;seed++){const c=DeductoPlayPuzzle.make({seed,difficulty:seed%2?'easy':'standard',choices:boards});assert.ok(c);assert.ok(DeductoPlayPuzzle.approve(c));
  assert.equal(c.boardName,'Rose House');assert.ok(c.where.every(i=>b.cells[i].characterAllowed));assert.ok(c.objects.every(o=>b.cells[o.row*8+o.column].objectAllowed));}
});
test('a board with nowhere to hide a pair gives no puzzle instead of a bad one',()=>{
 const m=map(Array(8).fill('LLLLLLLL'));assert.equal(DeductoPlayPuzzle.make({seed:1,choices:DeductoPlayBoards.fromSaved({id:'x',name:'One room',floors:m.floors})}),null);
});
