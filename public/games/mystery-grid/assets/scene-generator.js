(function(root){
'use strict';
function hashSeed(value){let h=2166136261;for(const c of String(value||'scene')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function randomFor(value){let a=hashSeed(value);return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function make(building,theme,iconLibrary,options={}){
 if(!building||!Array.isArray(building.cells))throw new Error('A generated building plan is required.');
 if(!theme)throw new Error('A theme definition is required.');
 const random=randomFor(options.seed||building.seed||building.archetype),names=theme.rooms||['Room'],modules=building.modules||[];
 const roomByModule=new Map(),rooms=[];
 const outdoorNames=['Garden','Courtyard','Rose Garden','Sculpture Garden','Terrace','Orchard','Greenhouse Grounds','Poolside','Outdoor Pavilion','Woodland Clearing','Park Grounds'];
 const outdoorModules=new Set();
 modules.forEach((module,index)=>{
  const makeOutdoor=modules.length>=4&&random()<0.28;
  const outdoor=makeOutdoor;
  const name=outdoor?outdoorNames[Math.floor(random()*outdoorNames.length)]:(names[index%names.length]||('Room '+(index+1))),id='room-'+module.id;
  if(outdoor)outdoorModules.add(module.id);
  roomByModule.set(module.id,id);
  rooms.push({id,name,moduleId:module.id,moduleName:module.name,area:0,objectIds:[],environment:outdoor?'outdoor':'indoor'});
 });
 const roomLookup=new Map(rooms.map(room=>[room.id,room]));
 const floorLibrary=root.MysteryGridFloorTextures;let floorRules=options.floorRules||{},roomTypeRules=options.roomTypeRules||{};if(!options.floorRules&&root.localStorage){try{const saved=JSON.parse(root.localStorage.getItem('mysteryGridRules')||'{}');floorRules=saved.rooms?.floorTextures||{};roomTypeRules=saved.rooms?.roomTypes||{}}catch(e){floorRules={};roomTypeRules={}}}
 function roomType(room){const n=String(room.name||'');const patterns={study:/study|office|research|laboratory/i,bedroom:/bedroom|guest suite|guest room/i,museum:/museum/i,library:/library/i,kitchen:/kitchen/i,'living-room':/lounge|living room/i,'dining-room':/dining/i,bathroom:/bath|washroom/i,gallery:/gallery|exhibition/i,entry:/entry|entrance|foyer|hall/i,utility:/utility|laundry|storage|workshop/i,warehouse:/warehouse|garage|basement/i,garden:/garden|lawn|grounds|park|orchard/i,courtyard:/courtyard|terrace|patio|poolside/i,conservatory:/conservatory|greenhouse/i,corridor:/corridor|passage/i};return Object.entries(patterns).find(([,re])=>re.test(n))?.[0]||'living-room'}
 rooms.forEach(room=>{room.roomType=roomType(room);const rule=roomTypeRules[room.roomType]||{};const spaceTypes={'inside-room':{environment:'indoor',kind:'room'},'garden-landscape':{environment:'outdoor',kind:'landscape'},'hallway-walkway':{environment:/walkway|promenade|path/i.test(room.name)?'outdoor':'indoor',kind:'circulation'},'pavilion-atrium':{environment:/atrium/i.test(room.name)?'indoor':'outdoor',kind:'pavilion'},'shed-garage':{environment:'indoor',kind:'outbuilding'},patio:{environment:'outdoor',kind:'patio'}};const selectedSpace=spaceTypes[rule.spaceType]||spaceTypes['inside-room'];const scope=selectedSpace.environment;room.spaceType=rule.spaceType||'inside-room';room.spaceKind=selectedSpace.kind;room.environment=scope;const allowed=Array.isArray(rule.allowedFloorTextures)&&rule.allowedFloorTextures.length?rule.allowedFloorTextures:null;const eligible=(floorLibrary?.textures||[]).filter(t=>(!allowed||allowed.includes(t.id))&&t.scope.includes(scope));const preferred=eligible.find(t=>t.id===floorRules?.preferredByRoom?.[room.name]);room.floorTextureId=preferred&&random()<.78?preferred.id:(eligible.length?eligible[Math.floor(random()*eligible.length)].id:(floorLibrary?floorLibrary.choose(room.name,scope,floorRules,random):'stone'));});
 const cells=building.cells.map(cell=>{
  if(cell.kind==='corridor')return {...cell,roomId:'corridor',roomName:'Connecting Corridor',environment:'indoor',floorTextureId:floorLibrary?'stone':'',objectId:null};
  const moduleId=cell.moduleIds[0],roomId=roomByModule.get(moduleId)||'room-unassigned',room=roomLookup.get(roomId);
  if(room)room.area++;
  return {...cell,roomId,roomName:room?.name||'Unassigned',environment:room?.environment||'indoor',spaceType:room?.spaceType||'auto',spaceKind:room?.spaceKind||'room',floorTextureId:room?.floorTextureId||'stone',sharedRoomIds:(cell.moduleIds||[]).slice(1).map(id=>roomByModule.get(id)).filter(Boolean),objectId:null};
 });
 const byRoom=new Map();cells.filter(c=>c.kind!=='corridor').forEach(c=>{if(!byRoom.has(c.roomId))byRoom.set(c.roomId,[]);byRoom.get(c.roomId).push(c)});
 let savedRules={};if(root.localStorage){try{savedRules=JSON.parse(root.localStorage.getItem('mysteryGridRules')||'{}')}catch(e){savedRules={}}}
 const objectRules=options.objectRules||savedRules.objects||{},roomTypeEligibility=objectRules.roomTypeEligibility||{};
 const enabled=new Set(options.enabledIconIds||objectRules.enabledObjectIds||[]),enabledCategories=new Set(objectRules.enabledCategories||[]),all=(iconLibrary?.items||[]).filter(item=>(enabled.size===0?item.enabledByDefault!==false:enabled.has(item.id))&&(!enabledCategories.size||enabledCategories.has(item.category))&&!['structural','spy'].includes(item.category));
 function objectRoomType(room){const n=String(room.name||'').toLowerCase();if(room.environment==='outdoor'||/garden|courtyard|terrace|orchard|poolside|pavilion|woodland|park|outdoor|patio/.test(n))return 'outdoor';if(/bedroom/.test(n))return 'bedroom';if(/kitchen/.test(n))return 'kitchen';if(/dining/.test(n))return 'dining-room';if(/bath|washroom/.test(n))return 'bathroom';if(/office|study|laboratory|research/.test(n))return 'office';if(/library/.test(n))return 'library';if(/corridor|hall|entry|foyer/.test(n))return 'entry';if(/laundry|utility/.test(n))return 'utility';if(/security|restricted|bunker/.test(n))return 'restricted';return 'living-room'}
 function allowedInRoom(item,room){const configuredTypes=roomTypeEligibility[item.id];if(Array.isArray(configuredTypes)){const outdoorAllowed=configuredTypes.includes('outdoor-areas')&&room.environment==='outdoor';return configuredTypes.includes(room.roomType)||outdoorAllowed}if(item.room==='any')return true;return defaultRoomTypes(item).includes(objectRoomType(room))}
 function defaultRoomTypes(item){const r=String(item.room||'any').toLowerCase();const map={'bedroom':['bedroom'],'living-room':['living-room'],'dining-room':['dining-room'],'kitchen':['kitchen'],'bathroom':['bathroom'],'office':['office'],'library':['library'],'entry':['entry'],'outdoor':['outdoor'],'garden':['outdoor'],'courtyard':['outdoor'],'patio':['outdoor'],'laundry':['utility'],'utility':['utility'],'security':['restricted'],'restricted':['restricted']};return map[r]||['bedroom','living-room','dining-room','kitchen','bathroom','office','library','utility','entry','outdoor','restricted']}
 const featured=new Set(theme.featured||[]),eligible=all.filter(item=>theme.categories?.includes(item.category));
 const pool=[...new Map([...eligible,...all.filter(item=>item.category==='outdoor')].map(item=>[item.id,item])).values()];
 const roomPools=new Map(rooms.map(room=>{const categories=roomTypeRules[room.roomType]?.allowedObjectCategories;return [room.id,pool.filter(item=>allowedInRoom(item,room)&&(!Array.isArray(categories)||categories.includes(item.category)))];}));
 const objectPool=pool.map(item=>({iconId:item.id,name:item.name,glyph:item.glyph,category:item.category,footprint:item.footprint||'1x1',allowedRoomTypes:roomTypeEligibility[item.id]||defaultRoomTypes(item)}));

 const objects=[];
 for(const room of rooms){
  const spaces=byRoom.get(room.id)||[],availablePool=roomPools.get(room.id)||[];if(spaces.length<4||!availablePool.length)continue;
  const density=roomTypeRules[room.roomType]?.objectDensity||'normal',baseCount=spaces.length>=20?3:spaces.length>=9?2:1,count=Math.min(3,Math.max(0,baseCount+(density==='busy'?1:density==='sparse'?-1:0)));
  const used=new Set();
  for(let n=0;n<count;n++){
   const candidates=spaces.filter(cell=>!cell.objectId),available=availablePool.filter(item=>!used.has(item.id)),choices=available.length?available:availablePool;
   const preferred=choices.filter(item=>featured.has(item.id)),useFeatured=preferred.length>0&&random()<0.35,source=useFeatured?preferred:choices;
   const item=source[Math.floor(random()*source.length)],cell=candidates[Math.floor(random()*candidates.length)];
   if(!item||!cell)continue;
   const object={id:'scene-object-'+(objects.length+1),iconId:item.id,name:item.name,glyph:item.glyph,category:item.category,roomId:room.id,roomName:room.name,row:cell.row,column:cell.column,footprint:item.footprint||'1x1'};
   cell.objectId=object.id;objects.push(object);room.objectIds.push(object.id);
  }
 }
 const cellIndex=new Map(cells.map(c=>[c.row+','+c.column,c]));
 return {schemaVersion:1,objectPool,buildingArchetype:building.archetype,buildingSeed:building.seed,themeId:theme.id,themeName:theme.name,rows:building.rows,columns:building.columns,rooms,cells,objects,summary:{roomCount:rooms.length,corridorCount:cells.filter(c=>c.kind==='corridor').length,sharedCount:cells.filter(c=>c.kind==='shared').length,objectCount:objects.length,occupiedCellCount:cells.filter(c=>c.objectId).length}};
}
root.MysteryGridSceneGenerator=Object.freeze({generate:make,version:'1.2.0'});
})(window);
