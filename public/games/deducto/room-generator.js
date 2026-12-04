(function(root){
'use strict';
const ROOM_TYPES=[
 {id:'entry',name:'Entrance Hall'},{id:'kitchen',name:'Kitchen'},{id:'dining-room',name:'Dining Room'},
 {id:'living-room',name:'Lounge'},{id:'study',name:'Study'},{id:'library',name:'Library'},
 {id:'bedroom',name:'Bedroom'},{id:'bathroom',name:'Bathroom'},{id:'utility',name:'Laundry Room'},
 {id:'conservatory',name:'Conservatory'},{id:'garden',name:'Garden'},{id:'courtyard',name:'Courtyard'},
 {id:'gallery',name:'Gallery'},{id:'museum',name:'Museum'},{id:'warehouse',name:'Workshop'},{id:'outdoor-areas',name:'Patio'}
];
const PALETTE=[
 ['#ead9b8','#c5b28e'],['#dcd4f1','#b8add8'],['#c9e3d2','#a5c6b1'],['#f0d2bd','#cba991'],
 ['#cbdfee','#a4bfd4'],['#efd0df','#c9a3b9'],['#d9dfc3','#b3bd96'],['#ded2c1','#b9a58b']
];
function hashSeed(value){let h=2166136261;for(const c of String(value||'deducto')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let a=hashSeed(seed);return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function shuffle(a,random){const out=[...a];for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
function connected(owner,roomId,rows,cols,removed){
 const points=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)if(owner[r][c]===roomId&&!(removed&&removed[0]===r&&removed[1]===c))points.push([r,c]);
 if(points.length<4)return false;
 const keys=new Set(points.map(([r,c])=>r+','+c)),seen=new Set(),queue=[points[0]];
 while(queue.length){const [r,c]=queue.pop(),k=r+','+c;if(seen.has(k))continue;seen.add(k);for(const [rr,cc] of [[r-1,c],[r+1,c],[r,c-1],[r,c+1]])if(keys.has(rr+','+cc)&&!seen.has(rr+','+cc))queue.push([rr,cc])}
 return seen.size===points.length;
}
function generate(options={}){
 const rows=options.rows||8,columns=options.columns||8,seed=options.seed??Date.now(),random=rng(seed);
 if(rows!==8||columns!==8)throw new Error('Deducto room generator currently supports an 8 × 8 board.');
 const target=6+Math.floor(random()*3),regions=[{r:0,c:0,h:rows,w:columns}];
 while(regions.length<target){
  const candidates=regions.map((region,index)=>({region,index,area:region.h*region.w,vertical:region.w>=4&&region.h>=2,horizontal:region.h>=4&&region.w>=2}))
   .filter(x=>x.vertical||x.horizontal).sort((a,b)=>b.area-a.area);
  if(!candidates.length)break;
  const topArea=candidates[0].area,top=candidates.filter(x=>x.area>=topArea*.68),chosen=top[Math.floor(random()*top.length)],region=chosen.region;
  let vertical=chosen.vertical&&(!chosen.horizontal||random()<.5);
  const length=vertical?region.w:region.h,cut=2+Math.floor(random()*(length-3));
  const first=vertical?{r:region.r,c:region.c,h:region.h,w:cut}:{r:region.r,c:region.c,h:cut,w:region.w};
  const second=vertical?{r:region.r,c:region.c+cut,h:region.h,w:region.w-cut}:{r:region.r+cut,c:region.c,h:region.h-cut,w:region.w};
  regions.splice(chosen.index,1,first,second);
 }
 const owner=Array.from({length:rows},()=>Array(columns).fill(-1));
 regions.forEach((box,id)=>{for(let r=box.r;r<box.r+box.h;r++)for(let c=box.c;c<box.c+box.w;c++)owner[r][c]=id});
 // Transfer selected corner cells to neighbouring rooms to introduce stepped, irregular room outlines.
 regions.forEach((box,id)=>{
  if(box.h<3||box.w<3||random()>.62)return;
  const corners=shuffle([[box.r,box.c],[box.r,box.c+box.w-1],[box.r+box.h-1,box.c],[box.r+box.h-1,box.c+box.w-1]],random);
  let moved=0;
  for(const [r,c] of corners){
   if(moved>=1+Math.floor(random()*2))break;
   const neighbours=[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([rr,cc])=>rr>=0&&rr<rows&&cc>=0&&cc<columns&&owner[rr][cc]>=0&&owner[rr][cc]!==id);
   if(!neighbours.length||!connected(owner,id,rows,columns,[r,c]))continue;
   const [rr,cc]=neighbours[Math.floor(random()*neighbours.length)];
   owner[r][c]=owner[rr][cc];moved++;
  }
 });
 const typeChoices=shuffle(ROOM_TYPES,random).slice(0,regions.length);
 const rooms=regions.map((box,id)=>{
  const type=typeChoices[id],palette=PALETTE[id%PALETTE.length];
  return {id:'room-'+(id+1),name:type.name,roomType:type.id,color:palette[0],gridLine:palette[1],area:0};
 });
 const cells=[];
 for(let r=0;r<rows;r++)for(let c=0;c<columns;c++){
  const room=rooms[owner[r][c]];room.area++;
  cells.push({row:r,column:c,roomId:room.id,roomName:room.name,roomType:room.roomType,roomColor:room.color,gridLine:room.gridLine,floor:0});
 }
 const sizes=rooms.map(room=>room.area);
 if(sizes.some(size=>size<4))throw new Error('Generated a room that is too small; retry with a new seed.');
 return {rows,columns,seed,rooms,cells,roomCount:rooms.length};
}
root.DeductoRoomGenerator=Object.freeze({generate,roomTypes:ROOM_TYPES,version:'1.0.0'});
})(window);