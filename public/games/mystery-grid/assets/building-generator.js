(function(root){
'use strict';
const MODULES={
 core6:{name:'Compact core',rows:6,columns:6},core8:{name:'Medium core',rows:8,columns:8},core10:{name:'Large core',rows:10,columns:10},
 wing46:{name:'Small wing',rows:4,columns:6},wing66:{name:'Standard wing',rows:6,columns:6},wing610:{name:'Long wing',rows:6,columns:10},
 tower44:{name:'Tower',rows:4,columns:4},annex48:{name:'Annex',rows:4,columns:8},lab68:{name:'Laboratory block',rows:6,columns:8}
};
const ARCHETYPES={
 'multi-wing-estate':{label:'Multi-Wing Estate',parts:[['core8',0,0],['wing610',-5,1],['wing610',7,1],['wing46',1,-5],['wing46',1,9],['tower44',-4,-4],['tower44',8,8]]},
 'research-campus':{label:'Research Campus',parts:[['core10',0,0],['lab68',-7,1],['lab68',9,1],['annex48',2,-6],['annex48',2,10],['tower44',-5,-5]]},
 'underground-complex':{label:'Underground Complex',parts:[['core8',0,0],['wing610',-5,1],['wing610',7,1],['annex48',1,-7],['annex48',1,9],['wing46',-5,10]]},
 'interconnected-offices':{label:'Interconnected Office Buildings',parts:[['core6',0,0],['core8',10,1],['core6',2,11],['wing46',-5,1],['wing46',11,10],['annex48',2,-6]]},
 'composite-16':{label:'10 × 10 Core + Four Overlapping 6 × 6 Sections',parts:[['core10',0,0],['wing66',-4,-4],['wing66',8,-4],['wing66',-4,8],['wing66',8,8]]},
 'branching-complex':{label:'Branching Complex',parts:[['core8',0,0],['wing46',-5,1],['wing46',9,1],['wing610',1,-7],['wing610',1,9],['tower44',-7,-7],['tower44',9,9]]},
 'l-shaped':{label:'L-Shaped Building',parts:[['core8',0,0],['wing610',7,1],['tower44',7,11]]},
 't-shaped':{label:'T-Shaped Building',parts:[['core8',0,0],['wing610',-5,1],['wing610',7,1]]},
 'u-shaped':{label:'U-Shaped Building',parts:[['core8',0,0],['wing610',-5,1],['wing610',7,1],['wing610',1,7]]},
 'cross-shaped':{label:'Cross-Shaped Building',parts:[['core6',0,0],['wing610',-5,0],['wing610',5,0],['wing46',0,-5],['wing46',0,6]]},
 'irregular-compound':{label:'Irregular Compound',parts:[['core8',0,0],['lab68',-7,-5],['annex48',8,3],['tower44',-5,9],['wing46',10,-5]]},
 'modular-clusters':{label:'Modular Room Clusters',parts:[['core6',0,0],['tower44',-5,1],['tower44',7,1],['annex48',1,-6],['lab68',1,6]]}
};
function hashSeed(value){let h=2166136261;for(const c of String(value||'mystery-grid')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let a=hashSeed(seed);return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function rotatePoint(r,c,rows,cols,turn){if(turn===1)return{r:c,c:rows-1-r};if(turn===2)return{r:rows-1-r,c:cols-1-c};if(turn===3)return{r:cols-1-c,c:r};return{r,c}}
function build(options={}){
 const random=rng(options.seed??Date.now()),requested=options.archetype||'composite-16',choices=Object.keys(ARCHETYPES),key=requested==='random'?choices[Math.floor(random()*choices.length)]:requested,base=ARCHETYPES[key]||ARCHETYPES['composite-16'];
 const parts=base.parts.map((p,i)=>({moduleId:p[0],r:p[1],c:p[2],turn:options.rotate===false?0:Math.floor(random()*4),id:'module-'+(i+1)}));
 const cells=new Map(),modules=[];
 for(let i=0;i<parts.length;i++){
  const part=parts[i],def=MODULES[part.moduleId],rotatedRows=part.turn%2?def.columns:def.rows,rotatedCols=part.turn%2?def.rows:def.columns;
  const module={...part,name:def.name,rows:rotatedRows,columns:rotatedCols};modules.push(module);
  // Connect the new module to the already placed footprint before adding its cells.
  if(i>0){
   let best=null,bestD=Infinity;
   for(let r=part.r;r<part.r+rotatedRows;r++)for(let c=part.c;c<part.c+rotatedCols;c++)for(const cell of cells.values()){
    const d=Math.abs(r-cell.row)+Math.abs(c-cell.column);if(d<bestD){bestD=d;best={r,c,er:cell.row,ec:cell.column}}
   }
   if(best&&bestD>1){let r=best.r,c=best.c;while(r!==best.er){r+=Math.sign(best.er-r);const k=r+','+c;if(!cells.has(k))cells.set(k,{row:r,column:c,kind:'corridor',moduleIds:[],roomIds:['connector-'+i]})}while(c!==best.ec){c+=Math.sign(best.ec-c);const k=r+','+c;if(!cells.has(k))cells.set(k,{row:r,column:c,kind:'corridor',moduleIds:[],roomIds:['connector-'+i]})}}
  }
  for(let r=0;r<def.rows;r++)for(let c=0;c<def.columns;c++){
   const p=rotatePoint(r,c,def.rows,def.columns,part.turn),rr=p.r+part.r,cc=p.c+part.c,k=rr+','+cc;
   if(!cells.has(k))cells.set(k,{row:rr,column:cc,kind:'room',moduleIds:[],roomIds:[]});
   const cell=cells.get(k);cell.moduleIds.push(part.id);const room=part.id+'-room';if(!cell.roomIds.includes(room))cell.roomIds.push(room);if(cell.moduleIds.length>1)cell.kind='shared';
  }
 }
 const values=[...cells.values()],minRow=Math.min(...values.map(x=>x.row)),minCol=Math.min(...values.map(x=>x.column)),maxRow=Math.max(...values.map(x=>x.row)),maxCol=Math.max(...values.map(x=>x.column));
 let map=values.map(x=>({...x,row:x.row-minRow,column:x.column-minCol}));
 const rows=maxRow-minRow+1,columns=maxCol-minCol+1;
 // Blank cells are permitted only where the building footprint meets the
 // exterior. Flood-fill empty cells from the board edge; any empty pocket
 // that cannot reach the exterior is an enclosed internal void and must be
 // converted into usable corridor space.
 const occupied=new Set(map.map(cell=>cell.row+','+cell.column)),exterior=new Set(),queue=[];
 for(let r=0;r<rows;r++)for(let c=0;c<columns;c++){
  if(r!==0&&c!==0&&r!==rows-1&&c!==columns-1)continue;
  const key=r+','+c;if(!occupied.has(key)&&!exterior.has(key)){exterior.add(key);queue.push([r,c])}
 }
 while(queue.length){
  const [r,c]=queue.shift();
  for(const [rr,cc] of [[r-1,c],[r+1,c],[r,c-1],[r,c+1]]){
   const key=rr+','+cc;
   if(rr>=0&&rr<rows&&cc>=0&&cc<columns&&!occupied.has(key)&&!exterior.has(key)){
    exterior.add(key);queue.push([rr,cc]);
   }
  }
 }
 const internalVoids=[];
 for(let r=0;r<rows;r++)for(let c=0;c<columns;c++){
  const key=r+','+c;if(occupied.has(key)||exterior.has(key))continue;
  const neighbours=[[r-1,c],[r+1,c],[r,c-1],[r,c+1]]
   .map(([rr,cc])=>map.find(cell=>cell.row===rr&&cell.column===cc)).filter(Boolean);
  const roomIds=[...new Set(neighbours.flatMap(cell=>cell.roomIds||[]))];
  const moduleIds=[...new Set(neighbours.flatMap(cell=>cell.moduleIds||[]))];
  internalVoids.push({row:r,column:c,kind:'corridor',moduleIds,roomIds:roomIds.length?roomIds:['internal-corridor']});
 }
 map=map.concat(internalVoids);
 const byCoord=new Map(map.map(x=>[x.row+','+x.column,x]));
 const grid=Array.from({length:rows},(_,r)=>Array.from({length:columns},(_,c)=>byCoord.get(r+','+c)||null));
 return {schemaVersion:1,archetype:key,name:base.label,rows,columns,modules:modules.map(m=>({...m,row:m.r-minRow,column:m.c-minCol})),cells:map,grid,roomCount:new Set(map.flatMap(x=>x.roomIds)).size,sharedCellCount:map.filter(x=>x.kind==='shared').length,corridorCellCount:map.filter(x=>x.kind==='corridor').length,seed:options.seed??null};
}

function buildForDifficulty(difficulty,seed){
 const profiles={
  easy:{rows:6,columns:6,rooms:5,names:['Entry Hall','Kitchen','Lounge','Study','Garden']},
  standard:{rows:10,columns:10,rooms:7,names:['Entrance','Kitchen','Dining Room','Lounge','Library','Bedroom','Garden']},
  hard:{rows:14,columns:14,rooms:9,names:['Grand Entrance','Kitchen','Dining Hall','Library','Gallery','Study','Bedrooms','Conservatory','Courtyard']},
  'extra-hard':{rows:30,columns:30,rooms:14,names:['Main Foyer','Kitchen','Dining Hall','Grand Lounge','Library','Study','Gallery','East Wing','West Wing','Conservatory','Workshop','Guest Suites','Courtyard','Garden']}
 };
 const level=String(difficulty||'standard').toLowerCase(),profile=profiles[level]||profiles.standard,random=rng(seed??Date.now());
 const rows=profile.rows,columns=profile.columns,roomCount=profile.rooms;
 // Start with a single floor plate and divide it into whole, usable rooms.
 // Every split leaves at least a 2-cell depth on both sides, preventing
 // single-cell "rooms" and long one-cell corridors from appearing.
 const regions=[{r:0,c:0,h:rows,w:columns}];
 while(regions.length<roomCount){
  const candidates=regions.map((region,index)=>({region,index,area:region.h*region.w,canH:region.h>=4,canW:region.w>=4}))
   .filter(x=>x.canH||x.canW).sort((a,b)=>b.area-a.area);
  if(!candidates.length)throw new Error('The selected board is too small for the requested room count.');
  const topArea=candidates[0].area,top=candidates.filter(x=>x.area>=topArea*.72);
  const chosen=top[Math.floor(random()*top.length)],region=chosen.region;
  let splitH=region.h>=4&&(region.w<4||random()<.5);
  if(!splitH&&region.w<4)splitH=true;
  const length=splitH?region.h:region.w,cut=2+Math.floor(random()*(length-3));
  const first=splitH?{r:region.r,c:region.c,h:cut,w:region.w}:{r:region.r,c:region.c,h:region.h,w:cut};
  const second=splitH?{r:region.r+cut,c:region.c,h:region.h-cut,w:region.w}:{r:region.r,c:region.c+cut,h:region.h,w:region.w-cut};
  regions.splice(chosen.index,1,first,second);
 }
 // Keep every room as a solid, connected footprint with at least two cells
 // in each dimension; this avoids isolated texture tiles and thin corridors.
 const cellsByRoom=regions.map((region,index)=>({region,index,cells:[]}));
 const owner=Array.from({length:rows},()=>Array(columns).fill(-1));
 regions.forEach((region,index)=>{for(let r=region.r;r<region.r+region.h;r++)for(let c=region.c;c<region.c+region.w;c++)owner[r][c]=index});
 const ids=regions.map((_,i)=>'difficulty-room-'+(i+1));
 // Nibble selected corners from larger rooms and hand those cells to
 // their neighbour. This creates broad L-shaped/stepped outlines while
 // keeping every room connected and avoiding isolated one-cell rooms.
 function connectedAfterRemoval(roomIndex,removeKey){
  const points=[];for(let r=0;r<rows;r++)for(let c=0;c<columns;c++)if(owner[r][c]===roomIndex&&r+','+c!==removeKey)points.push([r,c]);
  if(points.length<4)return false;
  const seen=new Set(),queue=[points[0]],pointSet=new Set(points.map(([r,c])=>r+','+c));
  while(queue.length){const [r,c]=queue.pop(),k=r+','+c;if(seen.has(k))continue;seen.add(k);for(const [rr,cc] of [[r-1,c],[r+1,c],[r,c-1],[r,c+1]])if(pointSet.has(rr+','+cc)&&!seen.has(rr+','+cc))queue.push([rr,cc]);}
  return seen.size===points.length;
 }
 const cornerOrder=[[0,0],[0,1],[1,0],[1,1]];
 for(let i=0;i<regions.length;i++){
  const region=regions[i];if(region.h<3||region.w<3||random()>.72)continue;
  const corners=cornerOrder.map(([vr,vc])=>({r:vr?region.r+region.h-1:region.r,c:vc?region.c+region.w-1:region.c})).sort(()=>random()-.5);
  let cuts=0;
  for(const point of corners){
   if(cuts>=2)break;
   const k=point.r+','+point.c,recipient=[[point.r-1,point.c],[point.r+1,point.c],[point.r,point.c-1],[point.r,point.c+1]]
    .filter(([rr,cc])=>rr>=0&&rr<rows&&cc>=0&&cc<columns&&owner[rr][cc]!==i)
    .map(([rr,cc])=>owner[rr][cc]).find(x=>x>=0);
   if(recipient===undefined||!connectedAfterRemoval(i,k))continue;
   owner[point.r][point.c]=recipient;cuts++;
  }
 }
 const modules=regions.map((region,i)=>({id:ids[i],name:profile.names[i]||('Room '+(i+1)),rows:region.h,columns:region.w,row:region.r,column:region.c,turn:0,moduleId:'divided-room'}));
 const cells=[];
 for(let r=0;r<rows;r++)for(let c=0;c<columns;c++){
  const index=owner[r][c],id=ids[index];
  cells.push({row:r,column:c,kind:'room',moduleIds:[id],roomIds:[id]});
 }
 const grid=Array.from({length:rows},(_,r)=>Array.from({length:columns},(_,c)=>cells[r*columns+c]||null));
 return {schemaVersion:3,archetype:'floorplan-'+level,name:'MysteryGrid '+level.replace('-',' ')+' floor plan',rows,columns,modules,cells,grid,roomCount,sharedCellCount:0,corridorCellCount:0,seed:seed??null,roomSizes:regions.map(x=>x.h*x.w)};
}
function catalog(){return Object.entries(ARCHETYPES).map(([id,x])=>({id,name:x.label,modules:x.parts.length}))}
root.MysteryGridBuildingGenerator=Object.freeze({build,buildForDifficulty,catalog,modules:MODULES,version:'1.5.0'});
})(window);
