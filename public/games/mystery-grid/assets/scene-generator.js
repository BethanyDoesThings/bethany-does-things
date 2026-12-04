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
  let name=outdoor?outdoorNames[Math.floor(random()*outdoorNames.length)]:(names[index%names.length]||('Room '+(index+1)));
  if(rooms.some(room=>room.name===name)){
   const base=name,suffixes=['Annex','Extension','Wing','Suite'];
   const suffix=suffixes.find(value=>!rooms.some(room=>room.name===base+' '+value));
   name=suffix?base+' '+suffix:base+' '+(index+1);
  }
  const id='room-'+module.id;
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
 return {schemaVersion:2,objectPool:[],buildingArchetype:building.archetype,buildingSeed:building.seed,themeId:theme.id,themeName:theme.name,rows:building.rows,columns:building.columns,rooms,cells,objects:[],decorations:[],logicBlockers:[],summary:{roomCount:rooms.length,corridorCount:cells.filter(c=>c.kind==='corridor').length,sharedCount:cells.filter(c=>c.kind==='shared').length,objectCount:0,occupiedCellCount:0}};

}
root.MysteryGridSceneGenerator=Object.freeze({generate:make,version:'2.0.0'});
})(window);
