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
 const map=values.map(x=>({...x,row:x.row-minRow,column:x.column-minCol}));
 const byCoord=new Map(map.map(x=>[x.row+','+x.column,x]));
 const rows=maxRow-minRow+1,columns=maxCol-minCol+1,grid=Array.from({length:rows},(_,r)=>Array.from({length:columns},(_,c)=>byCoord.get(r+','+c)||null));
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
 const rows=profile.rows,columns=profile.columns,total=rows*columns,count=profile.rooms;
 // Pick well-spaced room centres, then grow each room from its own connected frontier.
 const anchors=[];
 const candidates=[];
 for(let r=0;r<rows;r++)for(let c=0;c<columns;c++)candidates.push({row:r,column:c});
 const minDistance=Math.max(2,Math.floor(Math.min(rows,columns)/(Math.sqrt(count)+1)));
 while(anchors.length<count){
  const eligible=candidates.filter(p=>!anchors.some(a=>Math.abs(a.row-p.row)+Math.abs(a.column-p.column)<minDistance));
  const pool=eligible.length?eligible:candidates.filter(p=>!anchors.some(a=>a.row===p.row&&a.column===p.column));
  if(!pool.length)break;
  if(!anchors.length){const r=Math.floor(rows*.2+random()*rows*.6),c=Math.floor(columns*.2+random()*columns*.6);anchors.push({row:r,column:c});}
  else{
   const ranked=pool.map(p=>({p,d:Math.min(...anchors.map(a=>Math.abs(a.row-p.row)+Math.abs(a.column-p.column)))})).sort((a,b)=>b.d-a.d);
   const band=ranked.slice(0,Math.max(1,Math.ceil(ranked.length*.16)));
   anchors.push(band[Math.floor(random()*band.length)].p);
  }
 }
 const ids=anchors.map((_,i)=>'difficulty-room-'+(i+1));
 const assigned=new Map(),frontiers=anchors.map((a,i)=>{assigned.set(a.row+','+a.column,i);return new Set([a.row+','+a.column])});
 const sizes=anchors.map(()=>1),target=total/count;
 const neighbours=(r,c)=>[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([rr,cc])=>rr>=0&&rr<rows&&cc>=0&&cc<columns);
 while(assigned.size<total){
  const available=frontiers.map((set,i)=>({i,set,score:sizes[i]/target+random()*.22})).filter(x=>x.set.size).sort((a,b)=>a.score-b.score);
  if(!available.length)throw new Error('Could not complete a connected room layout.');
  const chosen=available[0],frontier=[...chosen.set],coord=frontier[Math.floor(random()*frontier.length)];
  chosen.set.delete(coord);
  const [r,c]=coord.split(',').map(Number);
  for(const [rr,cc] of neighbours(r,c)){const k=rr+','+cc;if(!assigned.has(k))chosen.set.add(k)}
  const next=neighbours(r,c).map(([rr,cc])=>rr+','+cc).filter(k=>!assigned.has(k));
  if(!next.length)continue;
  const k=next[Math.floor(random()*next.length)], [nr,nc]=k.split(',').map(Number);
  assigned.set(k,chosen.i);sizes[chosen.i]++;
  for(const [rr,cc] of neighbours(nr,nc)){const nk=rr+','+cc;if(!assigned.has(nk))chosen.set.add(nk)}
 }
 const modules=ids.map((id,i)=>({id,name:profile.names[i]||('Room '+(i+1)),rows:0,columns:0,row:anchors[i].row,column:anchors[i].column,turn:0,moduleId:'organic-room'}));
 const cells=[];
 for(let r=0;r<rows;r++)for(let c=0;c<columns;c++){
  const index=assigned.get(r+','+c),id=ids[index];
  cells.push({row:r,column:c,kind:'room',moduleIds:[id],roomIds:[id]});
 }
 const grid=Array.from({length:rows},(_,r)=>Array.from({length:columns},(_,c)=>cells[r*columns+c]||null));
 return {schemaVersion:2,archetype:'organic-'+level,name:'MysteryGrid '+level.replace('-',' ')+' floor plan',rows,columns,modules,cells,grid,roomCount:count,sharedCellCount:0,corridorCellCount:0,seed:seed??null,roomSizes:sizes};
}
function catalog(){return Object.entries(ARCHETYPES).map(([id,x])=>({id,name:x.label,modules:x.parts.length}))}
root.MysteryGridBuildingGenerator=Object.freeze({build,buildForDifficulty,catalog,modules:MODULES,version:'1.3.0'});
})(window);
