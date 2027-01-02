'use strict';
// The Board Builder's saved-map format, and its save route.
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),site=require('./support/site.cjs');
globalThis.window=globalThis;const G=path.join(__dirname,'../../public/games/deducto');
for(const f of ['validators/occupancy.js','play/boards.js','builder/board-data.js'])require(path.join(G,f));
const D=DeductoBoardData,near=(a,b,why)=>assert.ok(Math.abs(a-b)<.001,`${why}: ${a} is not ${b}`);
function sample(){
 const b=D.newBoard(8),f=b.floors.GF;b.name='Rose House';
 const [l,c,g]=[['Library','room'],['Hall','corridor'],['Garden','exterior']].map(([n,t])=>D.addSpace(f,'GF',n,t));
 f.cells=f.cells.map(q=>q.y<7?D.assign(q,q.x<4?l:q.x<5?c:g):q);f.cells[0]=D.block(f.cells[0],true);
 D.addFeature(f,'GF',8,{name:'Bed'},[9,10]);f.art={url:'blob:x',file:null,fileName:'plan.png',w:1600,h:900};f.box={l:.1,t:.2,r:.9,b:.8};return b;
}
const reopen=b=>{const m=JSON.parse(JSON.stringify(D.toMap(b)));m.artworkManifest=Object.entries(b.floors).filter(([,f])=>f.art).map(([floorKey,f])=>({floorKey,fileName:f.art.fileName,url:'/x'}));return D.fromMap(m);};
test('a saved board opens again exactly as it was',()=>{
 const b=sample(),c=reopen(b),f=c.floors.GF;
 assert.deepEqual(f.cells,b.floors.GF.cells);assert.deepEqual(f.spaces,b.floors.GF.spaces);assert.deepEqual(f.features,b.floors.GF.features);
 for(const k of ['l','t','r','b'])near(f.box[k],b.floors.GF.box[k],k);assert.equal(f.art.w,1600);
 assert.deepEqual(D.toMap(c).gridAlignment,D.toMap(b).gridAlignment);assert.deepEqual(D.toMap(c).artworkAssociations,D.toMap(b).artworkAssociations);
});
test('the whole picture and the grid stay on the stage, wherever the grid is on the picture',()=>{
 for(const box of [{l:.1,t:.2,r:.9,b:.8},{l:0,t:0,r:1,b:1},{l:.5,t:.1,r:.9,b:.95},{l:.02,t:.6,r:.3,b:.98}]){const b=sample();b.floors.GF.box=box;const m=D.toMap(b),g=m.gridAlignment,a=m.artworkAssociations[0].alignment;
  assert.ok(a.left>=-.001&&a.top>=-.001&&a.left+a.width<=100.001&&a.top+a.height<=100.001,JSON.stringify(a));assert.ok(g.x>=0&&g.y>=0&&g.x+g.scale<=100.001);
  near(a.left+box.l*a.width,g.x,'left');near(a.top+box.b*a.height,g.y+g.scale,'bottom');}
});
test('an unchanged older board keeps its own alignment',()=>{
 const m=D.toMap(sample());m.gridAlignment={x:10,y:10,scale:80};m.artworkAssociations[0].alignment={left:4,top:-3,width:91,height:112,opacity:70};m.artworkManifest=[{floorKey:'GF',url:'/x'}];
 const out=D.toMap(D.fromMap(m));assert.deepEqual([out.gridAlignment.x,out.gridAlignment.y,out.gridAlignment.scale],[10,10,80]);assert.deepEqual(out.artworkAssociations[0].alignment,{unit:'percent-of-board-stage',left:4,top:-3,width:91,height:112,opacity:70});
});
test('the game reads the board: corridor, blocked and furniture squares are closed',()=>{
 const m=D.toMap(sample()),[g]=DeductoPlayBoards.fromSaved({id:'1',name:'x',gridAlignment:m.gridAlignment,floors:{GF:{...m.floors.GF,features:m.architecturalFeatures.floors.GF}}}),open=i=>g.cells[i].characterAllowed&&!g.cells[i].blocked;
 assert.ok(open(1));for(const i of [0,4,9,10,63])assert.ok(!open(i),'square '+i);assert.ok(!g.cells[6].countsAsRoom);
});
test('editing: kind, delete, unblock and board size',()=>{
 const b=sample(),f=b.floors.GF,lib=f.spaces[0];D.changeSpace(f,lib.id,{type:'exterior'});assert.equal(f.cells[1].spaceType,'exterior');assert.ok(D.isBlocked(f.cells[0]));
 f.cells[0]=D.block(f.cells[0],false);assert.ok(f.cells[0].playable);
 D.resize(b,16);assert.equal(f.cells.length,256);assert.equal(f.cells.filter(c=>c.spaceId===lib.id).length,4*28);assert.equal(f.features[0].footprint.length,8);assert.equal(new Set(f.cells.map(c=>c.squareId)).size,256);
 const two=D.addSpace(f,'GF','Den');assert.equal(new Set(f.spaces.map(s=>s.id)).size,4);D.removeSpace(f,'GF',lib.id);assert.ok(f.cells.every(c=>c.spaceId!==lib.id));
 assert.ok(D.check(b,'GF').some(n=>n.warn&&n.text.includes(two.name)));
});
test('changing to 40 x 20 draws even squares around the same house and keeps the rooms on it',()=>{
 const W=4096,H=2475,b=D.newBoard(40),f=b.floors.GF,house={l:.04,t:.23,r:.92,b:.86},[left,right]=['Garage','Kitchen'].map(n=>D.addSpace(f,'GF',n));
 f.art={url:'blob:x',file:null,fileName:'barn.png',w:W,h:H};f.box={...house};f.cells=f.cells.map(c=>D.assign(c,c.x<20?left:right));
 D.reshape(b,40,20,x=>[x.art.w,x.art.h]);assert.deepEqual([b.size,b.rows,f.cells.length],[40,20,800]);near(D.stretch(f.box,W,H,.5),1,'even squares');
 near(f.box.l,house.l,'left');near(f.box.r,house.r,'right');assert.ok(f.box.t<house.t&&f.box.b>house.b);assert.deepEqual(D.pictureNotes(f,40,W,H,20),[]);
 // Rows above and below the old grid start empty. On the picture, every room is where it was.
 for(const c of f.cells){const y=f.box.t+(c.y+.5)/20*(f.box.b-f.box.t);assert.equal(c.spaceId,y<house.t||y>house.b?null:c.x<20?left.id:right.id);}
 const c=reopen(b);assert.deepEqual([c.size,c.rows],[40,20]);assert.deepEqual(c.floors.GF.cells,f.cells);for(const k of ['l','t','r','b'])near(c.floors.GF.box[k],f.box[k],k);
 const m=D.toMap(b),a=m.artworkAssociations[0].alignment;near(a.width/a.height/(W/H),1,'picture keeps its shape');assert.ok(a.top>=-.001&&a.top+a.height<=100.001);
 // A new picture with nothing drawn gets the guide's own space for the house.
 const n=D.newBoard(20);n.floors.GF.art={w:3000,h:2000};n.floors.GF.box=D.houseBox(3000,2000);D.reshape(n,40,20,()=>[3000,2000]);assert.deepEqual(n.floors.GF.box,D.houseBox(3000,2000,.5));
});
test('pictures are measured against the guide',()=>{
 const f=D.newFloor('GF',20),notes=(w,h,box,n=20)=>{f.box=box||D.houseBox(w,h);return D.pictureNotes(f,n,w,h).map(q=>q.text);};
 assert.deepEqual(notes(3000,2000,null,40),[]);assert.deepEqual(notes(1536,1024),[]);near(D.stretch(D.houseBox(3000,2000),3000,2000),1,'house square');
 assert.match(notes(1536,1024,null,40).join(),/blurry/);assert.match(notes(1284,1225).join(),/nearly square/);assert.match(notes(2000,3000).join(),/taller than it is wide/);assert.match(notes(4096,1800).join(),/very wide/);
 const wide={l:.04,t:.23,r:.92,b:.86},text=notes(4096,2475,wide,40).join();assert.match(text,/2\.3 times as wide as they are tall/);assert.match(text,/squeezed in/);
 for(const box of [wide,{l:.5,t:.1,r:.6,b:.9},{l:0,t:0,r:1,b:1}]){const e=D.evenBox(box,4096,2475);near(D.stretch(e,4096,2475),1,'even');assert.ok(e.l>=0&&e.t>=0&&e.r<=1.0001&&e.b<=1.0001);}
});
test('saving keeps the picture, and removes it only when asked',async()=>{
 const s=await site(),send=async(b,extra={})=>{const form=new FormData();form.append('name',b.name);form.append('map',JSON.stringify(D.toMap(b)));for(const [k,v] of Object.entries(extra))form.append(k,v);const r=await s.call('/api/deducto/maps',{method:'POST',body:form,admin:true});assert.equal(r.status,201);return r.json();};
 const b=sample(),first=await send(b,{artwork_GF:new File([new Uint8Array([1,2,3])],'plan.png',{type:'image/png'})});assert.equal(first.artworkCount,1);b.id=first.id;
 b.name='New name';const again=await send(b);assert.equal(again.id,first.id);assert.equal(again.artworkCount,1);assert.equal(s.files.size,1);
 const {map}=await (await s.call('/api/deducto/maps/'+first.id,{admin:true})).json();assert.equal(D.fromMap(map).name,'New name');
 b.floors.GF.art=null;assert.equal((await send(b,{remove_artwork_GF:'1'})).artworkCount,0);assert.equal(s.files.size,0);
});
