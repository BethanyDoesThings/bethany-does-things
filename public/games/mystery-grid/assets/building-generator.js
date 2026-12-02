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
 const profiles={easy:{rows:6,columns:6,bandRows:[2,1,1,1,1]},standard:{rows:10,columns:10,bandRows:[2,2,2,2,2]},hard:{rows:14,columns:14,bandRows:[2,3,3,3,3]},'extra-hard':{rows:30,columns:30,bandRows:[2,7,7,7,7]}};
 const profile=profiles[String(difficulty||'standard').toLowerCase()]||profiles.standard;
 const labels=['Central Room','North Wing','East Wing','South Wing','West Wing'];
 const modules=[],cells=[];let row=0;
 profile.bandRows.forEach((height,index)=>{const id='difficulty-room-'+(index+1);modules.push({id,name:labels[index],rows:height,columns:profile.columns,row,column:0,turn:0,moduleId:'custom-'+height+'x'+profile.columns});for(let r=row;r<row+height;r++)for(let c=0;c<profile.columns;c++)cells.push({row:r,column:c,kind:'room',moduleIds:[id],roomIds:[id]});row+=height;});
 return {schemaVersion:1,archetype:'difficulty-'+String(difficulty||'standard').toLowerCase(),name:(String(difficulty||'Standard').replace('-',' ')+' MysteryGrid Layout'),rows:profile.rows,columns:profile.columns,modules,cells,grid:Array.from({length:profile.rows},(_,r)=>Array.from({length:profile.columns},(_,c)=>cells.find(x=>x.row===r&&x.column===c)||null)),roomCount:modules.length,sharedCellCount:0,corridorCellCount:0,seed:seed??null};
}
function catalog(){return Object.entries(ARCHETYPES).map(([id,x])=>({id,name:x.label,modules:x.parts.length}))}
root.MysteryGridBuildingGenerator=Object.freeze({build,buildForDifficulty,catalog,modules:MODULES,version:'1.2.0'});
})(window);
