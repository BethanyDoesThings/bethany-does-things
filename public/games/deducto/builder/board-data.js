(function(root){'use strict';
// Reads and writes the same saved-map format as the Playable Square Editor, so boards
// move freely between the two. Records are replaced, never changed in place: undo
// only has to keep the earlier lists.
// Squares across and down. Every size is square except 40 x 20, which is for long houses.
const SIZES=[[8,8],[12,12],[16,16],[20,20],[40,20],[40,40]],FLOORS=[['GF','Ground Floor'],['UF','Upper Floor'],['MZ','2nd Floor / Mezzanine'],['F3','3rd Floor'],['F4','4th Floor'],['AT','Attic'],['BS','Basement']];
const OPEN={character:true,occupyingObject:true,blockingObject:true,walkableObject:true,wallMountedObject:false,structuralObject:false},SHUT=Object.fromEntries(Object.keys(OPEN).map(k=>[k,false]));
const TYPES=[['fireplace','Fireplace'],['staircase','Stairs'],['entrance','Entrance'],['exit','Exit'],['doorway','Doorway'],['archway','Archway'],['column','Column or pillar'],['garden','Garden area'],['courtyard','Courtyard'],['fountain','Fountain or water'],['landmark','Landmark'],['other','Furniture or other']];
const COLOURS=['#f6a5a5','#9ecbff','#a8e6a1','#ffd37a','#cdb0ff','#8fe3d4','#ffb0dd','#d8c3a5','#b9c8ea','#e6e07a','#f2b48a','#b5d99c','#e0a8f0','#94d2e6','#d9d9d9'];
const column=n=>{let s='';while(n>0){const r=(n-1)%26;s=String.fromCharCode(65+r)+s;n=Math.floor((n-1)/26);}return s;};
const coord=(x,y)=>column(x+1)+String(y+1).padStart(2,'0');
const empty=(floor,x,y)=>({squareId:'MNS001-'+floor+'-'+coord(x,y),coordinate:{column:column(x+1),row:y+1},x,y,spaceId:null,spaceType:'void',playable:false,classification:'external-empty',fixedFeature:null,placementPermissions:{...SHUT},occupancy:{status:'empty',entityId:null}});
const blank=(floor,cols,rows)=>Array.from({length:cols*rows},(_,i)=>empty(floor,i%cols,Math.floor(i/cols)));
const openKind=type=>type==='room'?'open-floor':'walkable';
const assign=(cell,space)=>cell.spaceId===space.id?cell:{...cell,spaceId:space.id,spaceType:space.type,playable:true,classification:openKind(space.type),fixedFeature:null,placementPermissions:{...OPEN}};
const isBlocked=cell=>!!cell.spaceId&&!cell.playable||cell.classification==='structural';
// Only squares in a room or area can be closed or opened.
const block=(cell,on)=>!cell.spaceId||isBlocked(cell)===on?cell:{...cell,playable:!on,classification:on?'reserved':openKind(cell.spaceType),fixedFeature:null,placementPermissions:on?{...SHUT}:{...OPEN}};
const newFloor=(key,cols,rows=cols,name=FLOORS.find(f=>f[0]===key)?.[1]||key)=>({floorId:'FLOOR-'+key,name,spaces:[],cells:blank(key,cols,rows),features:[],art:null,box:{...EMPTY_BOX},opacity:75});
const newBoard=(size=20,rows=size)=>({id:null,status:'draft',name:'',size,rows,grid:{x:2,y:2,scale:96},moved:true,floors:{GF:newFloor('GF',size,rows)},base:{}});
const nextId=(list,prefix)=>{let n=1;const id=()=>prefix+String(n).padStart(3,'0');while(list.some(x=>x.id===id()))n++;return id();};
const addSpace=(floor,key,name,type='room')=>{const used=floor.spaces.map(s=>s.color),space={id:nextId(floor.spaces,key+'-CUSTOM-'),name,type,color:type==='corridor'?'#9988ad':COLOURS.find(c=>!used.includes(c))||COLOURS[floor.spaces.length%COLOURS.length]};floor.spaces.push(space);return space;};
function changeSpace(floor,id,patch){
 floor.spaces=floor.spaces.map(s=>s.id===id?{...s,...patch}:s);
 if(patch.type)floor.cells=floor.cells.map(c=>c.spaceId===id?{...c,spaceType:patch.type,classification:c.playable?openKind(patch.type):c.classification}:c);
}
function removeSpace(floor,key,id){floor.spaces=floor.spaces.filter(s=>s.id!==id);floor.cells=floor.cells.map(c=>c.spaceId===id?empty(key,c.x,c.y):c);}
function area(floor,size,footprint){
 const cells=footprint.map(p=>floor.cells[p.y*size+p.x]),types=[...new Set(cells.map(c=>c.spaceType).filter(t=>t&&t!=='void'))];
 return {type:types.length===1?types[0]:types.length?'mixed':'unassigned',spaceIds:[...new Set(cells.map(c=>c.spaceId).filter(Boolean))]};
}
const footprint=(floor,size,squares)=>[...squares].sort((a,b)=>a-b).map(i=>{const {squareId,coordinate,x,y}=floor.cells[i];return {squareId,coordinate:{...coordinate},x,y};});
const addFeature=(floor,key,size,{name,type='other',stand=false},squares)=>{const f={id:nextId(floor.features,'AF-'+key+'-'),type,name,footprint:footprint(floor,size,squares),areaAssociation:null,orientation:'unspecified',notes:'',mappingMethod:'drag-rectangle',updatedAt:new Date().toISOString(),charactersCanStand:stand};f.areaAssociation=area(floor,size,f.footprint);floor.features.push(f);return f;};
const changeFeature=(floor,id,patch)=>{floor.features=floor.features.map(f=>f.id===id?{...f,...patch,updatedAt:new Date().toISOString()}:f);};
// board.size is the number of squares across, and board.rows the number down.
// A new number of squares keeps the picture and the rooms: each new square takes whatever
// was under its middle. boxes gives some floors a new grid outline at the same time, and
// squares that were outside the old outline start empty.
function resize(board,size,rows=size,boxes={}){
 const was=board.size,tall=board.rows;
 for(const [key,f] of Object.entries(board.floors)){
  const old=f.cells,a=f.box,b=boxes[key],line=(n,all,before,lo,hi)=>{const at=b?((b[lo]+(n+.5)/all*(b[hi]-b[lo])-a[lo])/(a[hi]-a[lo]))*before+1e-9:(n+.5)*before/all;return at>=0&&at<before?Math.floor(at):-1;};
  const across=Array.from({length:size},(_,x)=>line(x,size,was,'l','r')),down=Array.from({length:rows},(_,y)=>line(y,rows,tall,'t','b')),from=c=>across[c.x]<0||down[c.y]<0?-1:down[c.y]*was+across[c.x];
  f.cells=blank(key,size,rows).map(c=>{const o=old[from(c)];return o?{...o,squareId:c.squareId,coordinate:c.coordinate,x:c.x,y:c.y}:c;});
  f.features=f.features.map(x=>{const on=new Set(x.footprint.map(p=>p.y*was+p.x)),squares=f.cells.flatMap((c,i)=>on.has(from(c))?[i]:[]);return {...x,footprint:footprint(f,size,squares)};}).filter(x=>x.footprint.length);
  if(b)f.box={...b};
 }
 board.size=size;board.rows=rows;
}
// Changes the number of squares. When the board's shape changes too, each floor's grid is
// drawn again with even squares around the same house. look(floor) gives its picture's size.
function reshape(board,size,rows,look){
 const was=board.rows/board.size,tall=rows/size,boxes={},same=(a,b)=>['l','t','r','b'].every(k=>Math.abs(a[k]-b[k])<.002);
 if(was!==tall)for(const [key,f] of Object.entries(board.floors)){const [w,h]=f.art?look(f):[1000,1000];boxes[key]=!f.art?{...EMPTY_BOX}:same(f.box,houseBox(w,h,was))?houseBox(w,h,tall):evenBox(f.box,w,h,tall);if(!f.art)f.box={...EMPTY_BOX};}
 resize(board,size,rows,boxes);
}
const number=(v,otherwise)=>Number.isFinite(Number(v??NaN))?Number(v):otherwise;
const EMPTY_BOX=Object.freeze({l:.02,t:.02,r:.98,b:.98});
// On screen the picture keeps its own shape and the grid is a box on it, as fractions of
// the picture. Saved maps hold the opposite: a grid of even squares and a picture stretched to fit.
function fromMap(map,record={}){
 const d=map?.board?.dimensions,size=Number(d?.columns),rows=Number(d?.rows);
 if(!SIZES.some(([a,b])=>a===size&&b===rows)||!Object.keys(map.floors||{}).length)throw new Error('This saved board has a size or floors that cannot be read.');
 const g=map.gridAlignment||{},grid={x:number(g.x,10),y:number(g.y,10),scale:number(g.scale,80)||80},high=grid.scale*rows/size,floors={};
 for(const [key,f] of Object.entries(map.floors)){
  const floorId=f.floorId||key,out={...newFloor(key,size,rows,f.name||key),floorId,spaces:(f.spaces||[]).map(s=>({...s})),opacity:75};
  for(const s of Object.values(f.squares||[])){
   let x=Number(s.x??NaN),y=Number(s.y??NaN);
   if(!Number.isInteger(x)||!Number.isInteger(y)){x=[...String(s.coordinate?.column||'').toUpperCase()].reduce((n,ch)=>n*26+ch.charCodeAt(0)-64,0)-1;y=Number(s.coordinate?.row)-1;}
   if(!(x>=0&&y>=0&&x<size&&y<rows))continue;const base=out.cells[y*size+x];
   out.cells[y*size+x]={...base,...s,x,y,placementPermissions:{...base.placementPermissions,...s.placementPermissions}};
  }
  out.features=(map.architecturalFeatures?.floors?.[key]||[]).map(x=>({...x,footprint:(x.footprint||[]).filter(p=>p.x>=0&&p.y>=0&&p.x<size&&p.y<rows).map(p=>({...p}))}));
  const asset=(map.artworkManifest||[]).find(a=>a.floorKey===key);
  if(asset){
   const link=(map.artworkAssociations||[]).find(a=>a.floorId===floorId)||{},a=link.alignment||{},L=number(a.left,0),T=number(a.top,0),W=number(a.width,100)||100,H=number(a.height,100)||100;
   out.art={url:asset.url,file:null,fileName:asset.fileName||'Saved picture',w:link.imageDimensions?.width||1000,h:link.imageDimensions?.height||1000,measured:!!link.imageDimensions?.width};
   out.box={l:(grid.x-L)/W,t:(grid.y-T)/H,r:(grid.x+grid.scale-L)/W,b:(grid.y+high-T)/H};out.opacity=number(a.opacity,75);
  }
  floors[key]=out;
 }
 return {id:map.board.mapId||record.id||null,status:map.board.status||record.status||'draft',name:map.board.name||record.name||'',size,rows,grid,moved:false,floors,base:map};
}
// The largest grid that still leaves every floor's whole picture on the stage. scale is the
// grid's width, and tall is its height for each 1 of width.
function gridFor(floors,tall=1){
 const boxes=Object.values(floors).filter(f=>f.art).map(f=>f.box);if(!boxes.length)return {x:2,y:2,scale:96};
 const scale=100*Math.min(1,...boxes.flatMap(b=>[b.r-b.l,(b.b-b.t)/tall])),place=(lo,hi,span)=>{const wide=boxes.map(b=>span/(b[hi]-b[lo])),least=Math.max(0,...boxes.map((b,i)=>b[lo]*wide[i])),most=Math.min(100-span,...boxes.map((b,i)=>100-(1-b[lo])*wide[i]));return Math.max(0,Math.min(100-span,(least+most)/2));};
 return {x:place('l','r',scale),y:place('t','b',scale*tall),scale};
}
// The picture standard. The game's viewer is wide and its squares are always even, so the
// best picture is a 3:2 landscape with the house filling a square in the middle, or a shape
// twice as wide as it is tall on a 40 x 20 board. tall is the board's height for each 1 of width.
const PICTURE=Object.freeze({width:3000,height:2000,leastWidth:1536,leastHeight:1024,house:.92,narrow:1.3,wide:1.8,uneven:1.1,dots:36});
// The space in the middle where the house goes, as a grid box for a picture of this size.
function houseBox(w,h,tall=1){const side=Math.min(w,h/tall)*PICTURE.house,x=side/w/2,y=side*tall/h/2;return {l:.5-x,t:.5-y,r:.5+x,b:.5+y};}
// The nearest box with even squares: as big as the longer side where the picture has room.
function evenBox(box,w,h,tall=1){
 const a=(box.r-box.l)*w,b=(box.b-box.t)*h,side=Math.min(Math.max(a,b/tall),w,h/tall),place=(lo,hi,all,len)=>Math.max(0,Math.min(all-len,(lo+hi)/2*all-len/2))/all;
 const l=place(box.l,box.r,w,side),t=place(box.t,box.b,h,side*tall);return {l,t,r:l+side/w,b:t+side*tall/h};
}
// How many times as wide as tall each square is on the picture. 1 is even.
const stretch=(box,w,h,tall=1)=>(box.r-box.l)*w*tall/((box.b-box.t)*h);
const times=v=>(Math.round(v*10)/10).toFixed(1).replace(/\.0$/,'');
// How one floor's picture measures up, in plain words. w and h are the picture's own size.
function pictureNotes(f,size,w,h,rows=size){
 const notes=[],shape=w/h,s=stretch(f.box,w,h,rows/size),dots=Math.min((f.box.r-f.box.l)*w/size,(f.box.b-f.box.t)*h/rows);
 if(shape<PICTURE.narrow)notes.push({warn:true,text:`The picture is ${w} × ${h}, which is ${shape<.95?'taller than it is wide':shape<1.1?'nearly square':'a little narrow'}. The game’s viewer is wide, so the sides will be filled with a blur. Use a 3:2 landscape picture.`});
 else if(shape>PICTURE.wide*(rows<size?1.25:1))notes.push({warn:true,text:`The picture is ${w} × ${h}, which is very wide. Use a 3:2 landscape picture.`});
 if(s>PICTURE.uneven||s<1/PICTURE.uneven)notes.push({warn:true,uneven:true,text:`The squares are ${times(Math.max(s,1/s))} times as ${s>1?'wide as they are tall':'tall as they are wide'}. The game makes every square even, so the picture will look ${s>1?'squeezed in from the sides':'squashed down'}.${rows===size&&s>=1.5?' This looks like a long house, so choose 40 × 20 as the board size.':''}`});
 if(dots<PICTURE.dots)notes.push({warn:true,text:`Each square covers only ${Math.round(dots)} dots of the picture, so it may look blurry up close. Use a bigger picture, such as ${PICTURE.width} × ${PICTURE.height}.`});
 return notes;
}
const round=v=>Math.round(v*1e4)/1e4;
function toMap(board){
 const n=board.size,rows=board.rows,high=rows/n,g=board.moved?gridFor(board.floors,high):board.grid,base=board.base||{},list=Object.entries(board.floors),{artworkManifest,...rest}=base;
 return {...rest,schemaVersion:'1.0.0',standard:'Deducto Playable Square Data Standard',gridAlignment:{x:round(g.x),y:round(g.y),scale:round(g.scale),unit:'percent-of-board-stage',uniformScale:true},
  board:{boardId:'MNS-001',configurationId:'MNS-001-PSDS-DRAFT',version:'1.0.0-draft',sourceNote:'Made in the Board Builder.',...base.board,mapId:board.id||undefined,name:board.name.trim()||'Untitled Deducto Map',status:board.status,
   boardProfile:n===40&&rows===40?'extra-hard':n+'x'+rows,dimensions:{columns:n,rows,totalSquares:n*rows},coordinateSystem:{format:'excel-column-row',origin:'top-left',columnDirection:'left-to-right',rowDirection:'top-to-bottom',rowIndexing:'one-based'},squareGeometry:{uniform:true,width:1,height:1,unit:'board-unit'}},
  floors:Object.fromEntries(list.map(([k,f])=>[k,{floorId:f.floorId,name:f.name,spaces:f.spaces,squares:f.cells}])),
  architecturalFeatures:{schemaVersion:'1.0.0',standard:'Deducto Architectural Feature Mapping Standard',floors:Object.fromEntries(list.map(([k,f])=>[k,f.features.map(x=>({...x,areaAssociation:x.areaAssociation?.type==='board-wide'?x.areaAssociation:area(f,n,x.footprint)}))]))},
  artworkAssociations:list.filter(([,f])=>f.art).map(([k,f])=>{const w=g.scale/(f.box.r-f.box.l),h=g.scale*high/(f.box.b-f.box.t);
   return {artworkId:'MNS001-'+k+'-ARTWORK',fileName:f.art.fileName,floorId:f.floorId,boardId:'MNS-001',boardDimensions:{columns:n,rows},alignment:{unit:'percent-of-board-stage',left:round(g.x-f.box.l*w),top:round(g.y-f.box.t*h),width:round(w),height:round(h),opacity:f.opacity},imageDimensions:{width:f.art.w,height:f.art.h}};})};
}
// The game closes an area called a corridor or hallway, whatever its kind: see play/boards.js.
const corridor=s=>s.type==='corridor'||/\b(corridor|hallway|passageway)\b/i.test(s.name);
// Plain-language notes on one floor. "stop" notes prevent saving.
function check(board,key){
 const f=board.floors[key],n=board.size,notes=[],count={},q=list=>list.map(s=>'“'+s.name+'”').join(', ');for(const c of f.cells)if(c.spaceId)(count[c.spaceId]??=[]).push(c.y*n+c.x);
 const none=f.spaces.filter(s=>!count[s.id]),split=f.spaces.filter(s=>{const all=new Set(count[s.id]);if(!all.size)return false;const go=[[...all][0]];all.delete(go[0]);while(go.length){const i=go.pop();for(const j of [i-n,i+n,i%n?i-1:-1,i%n<n-1?i+1:-1])if(all.delete(j))go.push(j);}return all.size>0;});
 const loose=f.cells.filter(c=>!c.spaceId).length,halls=f.spaces.filter(s=>corridor(s)&&count[s.id]),unnamed=f.spaces.filter(s=>!s.name.trim()),lost=f.features.filter(x=>!x.name.trim());
 if(unnamed.length)notes.push({stop:true,text:'A room needs a name.'});
 if(lost.length)notes.push({warn:true,text:'A furniture item has no name. You can name it in the old editor.'});
 if(!f.spaces.length)notes.push({text:'No rooms yet on '+f.name+'.'});
 if(none.length)notes.push({warn:true,text:'No squares yet: '+q(none)+'.'});
 if(split.length)notes.push({warn:true,text:'In separate pieces: '+q(split)+'. Check for stray squares.'});
 if(halls.length)notes.push({text:'Corridors, where nobody can stand: '+q(halls)+'.'});
 if(f.spaces.length&&loose)notes.push({text:loose+' squares are not in any room, so they count as outside the house.'});
 return notes;
}
root.DeductoBoardData=Object.freeze({SIZES,FLOORS,TYPES,coord,empty,assign,block,isBlocked,newFloor,newBoard,addSpace,changeSpace,removeSpace,addFeature,changeFeature,footprint,corridor,resize,reshape,fromMap,toMap,gridFor,check,PICTURE,houseBox,evenBox,stretch,pictureNotes});
})(typeof self!=='undefined'?self:globalThis);
