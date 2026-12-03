(function(root){
'use strict';
function hashSeed(value){let h=2166136261;for(const c of String(value||'decorations')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function randomFor(value){let a=hashSeed(value);return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function generate(scene,theme,iconLibrary,options={}){
 if(!scene||!Array.isArray(scene.cells)||!Array.isArray(scene.rooms))throw new Error('A generated scene is required before decorating.');
 if(!theme)throw new Error('A theme definition is required before decorating.');
 const saved=(()=>{try{return JSON.parse(root.localStorage?.getItem('mysteryGridRules')||'{}')}catch(e){return {}}})();
 const rules=options.objectRules||saved.objects||{},roomTypeRules=options.roomTypeRules||saved.rooms?.roomTypes||{};
 const random=randomFor(options.seed||scene.buildingSeed||theme.id),enabledIds=new Set(options.enabledIconIds||rules.enabledObjectIds||[]),enabledCategories=new Set(rules.enabledCategories||[]);
 const roomEligibility=rules.roomTypeEligibility||{},footprintRules=rules.footprints||{},associateOccupancy=rules.associateOccupancy||{},allowMultiCell=rules.allowMultiCell!==false;
 const items=(iconLibrary?.items||[]).filter(item=>(enabledIds.size?enabledIds.has(item.id):item.enabledByDefault!==false)&&(!enabledCategories.size||enabledCategories.has(item.category))&&!['structural','spy'].includes(item.category));
 function roomType(room){if(room.roomType)return room.roomType;const n=String(room.name||'').toLowerCase();if(room.environment==='outdoor'||/garden|courtyard|terrace|orchard|poolside|pavilion|woodland|park|outdoor|patio/.test(n))return 'outdoor';if(/bedroom/.test(n))return 'bedroom';if(/kitchen/.test(n))return 'kitchen';if(/dining/.test(n))return 'dining-room';if(/bath|washroom/.test(n))return 'bathroom';if(/office|study|laboratory|research/.test(n))return 'office';if(/library/.test(n))return 'library';if(/corridor|hall|entry|foyer/.test(n))return 'entry';if(/laundry|utility/.test(n))return 'utility';if(/security|restricted|bunker/.test(n))return 'restricted';return 'living-room'}
 function defaultRoomTypes(item){const r=String(item.room||'any').toLowerCase(),map={'bedroom':['bedroom'],'living-room':['living-room'],'dining-room':['dining-room'],'kitchen':['kitchen'],'bathroom':['bathroom'],'office':['office'],'library':['library'],'entry':['entry'],'outdoor':['outdoor'],'garden':['outdoor'],'courtyard':['outdoor'],'patio':['outdoor'],'laundry':['utility'],'utility':['utility'],'security':['restricted'],'restricted':['restricted']};return map[r]||['bedroom','living-room','dining-room','kitchen','bathroom','office','study','library','utility','entry','outdoor','garden','courtyard','conservatory','warehouse','restricted']}
 function allowedInRoom(item,room){const configured=roomEligibility[item.id];if(Array.isArray(configured))return configured.includes(roomType(room))||(configured.includes('outdoor-areas')&&room.environment==='outdoor');return item.room==='any'||defaultRoomTypes(item).includes(roomType(room))||(room.environment==='outdoor'&&defaultRoomTypes(item).includes('outdoor'))}
 const featured=new Set(theme.featured||[]),pool=items.filter(item=>theme.categories?.includes(item.category)||item.category==='outdoor');
 const objectPool=pool.map(item=>({iconId:item.id,name:item.name,glyph:item.glyph,category:item.category,footprint:footprintRules[item.id]||item.footprint||'1x1',allowedRoomTypes:roomEligibility[item.id]||defaultRoomTypes(item),associateCanOccupy:Object.prototype.hasOwnProperty.call(associateOccupancy,item.id)?!!associateOccupancy[item.id]:/bed|sofa|couch|chair|bench|stool|seat|armchair/i.test(item.id+' '+item.name)}));
 const cellMap=new Map(scene.cells.map(cell=>[cell.row+','+cell.column,cell])),decorations=[];
 for(const room of scene.rooms){
  const spaces=scene.cells.filter(cell=>cell.roomId===room.id&&cell.kind!=='corridor'&&!cell.labelReserved),categories=roomTypeRules[room.roomType]?.allowedObjectCategories;
  const choices=pool.filter(item=>allowedInRoom(item,room)&&(!Array.isArray(categories)||categories.includes(item.category)));
  if(spaces.length<4||!choices.length)continue;
  const density=roomTypeRules[room.roomType]?.objectDensity||'normal',base=spaces.length>=20?3:spaces.length>=9?2:1,count=Math.min(3,Math.max(0,base+(density==='busy'?1:density==='sparse'?-1:0))),used=new Set();
  for(let n=0;n<count;n++){
   const available=choices.filter(item=>!used.has(item.id)),variety=available.length?available:choices,featuredChoices=variety.filter(item=>featured.has(item.id)),occupiableChoices=variety.filter(item=>objectPool.find(entry=>entry.iconId===item.id)?.associateCanOccupy),singleOccupants=occupiableChoices.filter(item=>(footprintRules[item.id]||item.footprint||'1x1')==='1x1'),preferredOccupants=singleOccupants.length?singleOccupants:occupiableChoices,source=!decorations.some(object=>object.associateCanOccupy)&&preferredOccupants.length?preferredOccupants:(featuredChoices.length&&random()<.35?featuredChoices:variety),item=source[Math.floor(random()*source.length)];
   const dims=(footprintRules[item.id]||item.footprint||'1x1').split('x').map(Number),w0=allowMultiCell?Math.max(1,Math.min(4,dims[0]||1)):1,h0=allowMultiCell?Math.max(1,Math.min(4,dims[1]||1)):1,shapes=w0===h0?[[w0,h0]]:[[w0,h0],[h0,w0]],candidates=[];
   for(const anchor of spaces)for(const [w,h] of shapes){const covered=[];for(let dr=0;dr<h;dr++)for(let dc=0;dc<w;dc++){const cell=cellMap.get((anchor.row+dr)+','+(anchor.column+dc));if(!cell||cell.roomId!==room.id||cell.kind==='corridor'||cell.labelReserved||cell.objectId){covered.length=0;break}covered.push(cell)}if(covered.length===w*h)candidates.push({anchor,w,h,covered})}
   const fit=candidates.length?candidates[Math.floor(random()*candidates.length)]:null;if(!fit)continue;used.add(item.id);
   const canOccupy=objectPool.find(x=>x.iconId===item.id)?.associateCanOccupy||false,blocks=rules.occupyCells!==false&&rules.blockCharacterPlacement!==false&&!canOccupy,object={id:'decoration-'+(decorations.length+1),iconId:item.id,name:item.name,glyph:item.glyph,category:item.category,roomId:room.id,roomName:room.name,row:fit.anchor.row,column:fit.anchor.column,footprint:fit.w+'x'+fit.h,cells:fit.covered.map(cell=>[cell.row,cell.column]),layer:'decoration',associateCanOccupy:canOccupy,blocksCharacterPlacement:blocks};
   fit.covered.forEach(cell=>{cell.objectId=object.id;cell.decorationId=object.id;cell.blocksCharacterPlacement=blocks});room.objectIds=room.objectIds||[];room.objectIds.push(object.id);decorations.push(object);
  }
 }
 scene.objectPool=objectPool;scene.decorations=decorations;scene.logicBlockers=[];scene.objects=decorations.slice();scene.summary={...(scene.summary||{}),objectCount:decorations.length,decorationCount:decorations.length,occupiedCellCount:scene.cells.filter(cell=>cell.decorationId).length};return scene;
}
root.MysteryGridDecorationGenerator=Object.freeze({generate,version:'1.1.0'});
})(window);
