(function(root){
'use strict';
function hashSeed(value){let h=2166136261;for(const c of String(value||'case')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function randomFor(value){let a=hashSeed(value);return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function pick(list,random){return list[Math.floor(random()*list.length)]}
function roomTypeForCell(cell){const n=String(cell.roomName||'').toLowerCase(),space=String(cell.spaceType||'').toLowerCase();if(/garden|lawn|grounds|orchard|woodland|park/.test(n)||space==='garden-landscape')return 'garden';if(/courtyard|terrace|poolside|patio/.test(n)||space==='patio')return 'courtyard';if(/pavilion|atrium|conservatory|greenhouse/.test(n)||space==='pavilion-atrium')return 'conservatory';if(/warehouse|garage|basement|shed/.test(n)||space==='shed-garage')return 'warehouse';if(/corridor|hall|entry|foyer|walkway|passage/.test(n)||space==='hallway-walkway')return 'entry';if(/bedroom/.test(n))return 'bedroom';if(/kitchen/.test(n))return 'kitchen';if(/dining/.test(n))return 'dining-room';if(/bath|washroom/.test(n))return 'bathroom';if(/office|study|laboratory|research/.test(n))return 'study';if(/library/.test(n))return 'library';if(/laundry|utility/.test(n))return 'utility';if(/security|restricted|bunker/.test(n))return 'restricted';if(cell.environment==='outdoor')return 'outdoor';return 'living-room'}
function generate(scene,characterLibrary,options={}){
 if(!scene||!Array.isArray(scene.cells))throw new Error('A generated scene is required.');
 const savedRules=(()=>{try{return JSON.parse(root.localStorage?.getItem('mysteryGridRules')||'{}')}catch(e){return {}}})();
 const enabledRoles=Array.isArray(savedRules.associates?.enabledRoles)?new Set(savedRules.associates.enabledRoles):null;
 const roles=(characterLibrary?.roles||[]).filter(role=>!enabledRoles||enabledRoles.has(role.id));
 if(roles.length<6)throw new Error('The character library needs at least six characters.');
 const random=randomFor(options.seed||scene.buildingSeed||scene.themeId),occupied=new Set(scene.cells.filter(c=>c.blocksCharacterPlacement??!!c.objectId).map(c=>c.row+','+c.column));
 const rooms=scene.rooms.map(room=>({...room,availableCells:scene.cells.filter(c=>c.roomId===room.id&&!c.labelReserved&&!occupied.has(c.row+','+c.column))})).filter(room=>room.availableCells.length>0);
 const pairRooms=rooms.filter(room=>room.availableCells.some(a=>room.availableCells.some(b=>b.row!==a.row&&b.column!==a.column)));
 if(!pairRooms.length)throw new Error('The scene needs at least one room with two free character positions.');
 if(rooms.length<5)throw new Error('The scene needs five usable rooms: one shared by the Target and Spy, plus four separate rooms.');
 const selectedRoles=roles.length===6?roles.slice():[...roles].sort(()=>random()-.5).slice(0,6);
 const targetIndex=Math.floor(random()*6),spyIndex=(targetIndex+1+Math.floor(random()*5))%6,assignments=Array(6),freeIndices=[0,1,2,3,4,5].filter(i=>i!==targetIndex&&i!==spyIndex);
 let pairRoom=null,soloRooms=[],chosen=null;
 const shuffle=list=>[...list].sort(()=>random()-.5);
 for(const candidatePairRoom of shuffle(pairRooms)){
  const otherRooms=shuffle(rooms.filter(room=>room.id!==candidatePairRoom.id));
  const pairOptions=shuffle(candidatePairRoom.availableCells).flatMap(a=>shuffle(candidatePairRoom.availableCells.filter(b=>b!==a&&b.row!==a.row&&b.column!==a.column)).map(b=>[a,b]));
  for(const pair of pairOptions){
   const usedRows=new Set(pair.map(c=>c.row)),usedColumns=new Set(pair.map(c=>c.column)),selected=[pair[0],pair[1]],selectedSoloRooms=[];
   function placeSingles(index,availableRooms){
    if(index===4)return true;
    for(const room of shuffle(availableRooms)){
     const candidates=shuffle(room.availableCells.filter(cell=>!usedRows.has(cell.row)&&!usedColumns.has(cell.column)));
     for(const cell of candidates){
      usedRows.add(cell.row);usedColumns.add(cell.column);selected.push(cell);selectedSoloRooms.push(room);
      if(placeSingles(index+1,availableRooms.filter(candidate=>candidate.id!==room.id)))return true;
      selectedSoloRooms.pop();selected.pop();usedRows.delete(cell.row);usedColumns.delete(cell.column);
     }
    }
    return false;
   }
   if(placeSingles(0,otherRooms)){pairRoom=candidatePairRoom;soloRooms=selectedSoloRooms;chosen=selected;break;}
  }
  if(chosen)break;
 }
 if(!chosen)throw new Error('This building cannot fit six people without sharing any row or column. Generate another board or use a larger building.');
 assignments[targetIndex]={room:pairRoom,cell:chosen[0],relationship:'Target'};
 assignments[spyIndex]={room:pairRoom,cell:chosen[1],relationship:'Spy'};
 freeIndices.forEach((index,i)=>{assignments[index]={room:soloRooms[i],cell:chosen[i+2],relationship:'Associate'}});
 const people=selectedRoles.map((role,index)=>({id:role.id,title:role.title,name:role.title,description:role.description||'',emoji:role.emoji||'•',role:assignments[index].relationship,roomId:assignments[index].room.id,roomName:assignments[index].room.name,row:assignments[index].cell.row,column:assignments[index].cell.column}));
 const target=people[targetIndex],spy=people[spyIndex];
 // Every playable cell outside all six characters' rows and columns must contain an object.
 const exclusionRows=new Set(people.map(person=>person.row)),exclusionColumns=new Set(people.map(person=>person.column));
 const uncoveredCells=scene.cells.filter(cell=>cell.kind!=='corridor'&&!cell.labelReserved&&!exclusionRows.has(cell.row)&&!exclusionColumns.has(cell.column));
 const footprintRules=savedRules.objects?.footprints||{},allowMultiCell=savedRules.objects?.allowMultiCell!==false;const objectPool=(scene.objectPool||[]).map(item=>({...item,footprint:footprintRules[item.iconId]||item.footprint||'1x1',blocksCharacterPlacement:savedRules.objects?.occupyCells!==false&&savedRules.objects?.blockCharacterPlacement!==false&&!item.associateCanOccupy}));
 if(uncoveredCells.some(cell=>!cell.objectId)&&!objectPool.length)throw new Error('This board has uncovered squares but no enabled 1x1 scene objects. Enable at least one suitable object in the Preparation Lab.');
 const sceneObjects=[...(scene.objects||[])],logicBlockers=[];let addedCoverageObjects=0;
 const remaining=new Set(uncoveredCells.filter(cell=>!cell.objectId).map(cell=>cell.row+','+cell.column));
 while(remaining.size){const firstKey=remaining.values().next().value,[row,column]=firstKey.split(',').map(Number),cell=scene.cells.find(c=>c.row===row&&c.column===column);const cellType=roomTypeForCell(cell),allowed=objectPool.filter(item=>{const types=item.allowedRoomTypes;const typeMatch=!Array.isArray(types)||types.includes(cellType)||(cell.environment==='outdoor'&&types.includes('outdoor-areas'))||(cellType==='garden'&&types.includes('outdoor-areas'))||(cellType==='courtyard'&&types.includes('outdoor-areas'))||(cellType==='conservatory'&&types.includes('outdoor-areas'))||(cellType==='warehouse'&&types.includes('utility'));return typeMatch&&(!item.footprint||item.footprint==='1x1'||(Number(item.footprint.split('x')[0])<=4&&Number(item.footprint.split('x')[1])<=4))});const candidates=[];for(const item of allowed){const [w,h]=(item.footprint||'1x1').split('x').map(Number);const shapes=allowMultiCell?(w===h?[[w,h]]:[[w,h],[h,w]]):[[1,1]];for(const [width,height] of shapes){const covered=[];let valid=true;for(let dr=0;dr<height;dr++)for(let dc=0;dc<width;dc++){const key=(row+dr)+','+(column+dc),target=scene.cells.find(c=>c.row===row+dr&&c.column===column+dc);if(!remaining.has(key)||!target||target.roomId!==cell.roomId||target.labelReserved){valid=false;break}covered.push(target)}if(valid)candidates.push({item,width,height,covered})}}const fit=candidates.length?pick(candidates,random):null;let object;if(fit){object={id:'coverage-object-'+(sceneObjects.length+1),iconId:fit.item.iconId,name:fit.item.name,glyph:fit.item.glyph,category:fit.item.category,roomId:cell.roomId,roomName:cell.roomName,row,column,footprint:fit.width+'x'+fit.height,cells:fit.covered.map(c=>[c.row,c.column]),purpose:'logic-blocker',associateCanOccupy:!!fit.item.associateCanOccupy,blocksCharacterPlacement:!!fit.item.blocksCharacterPlacement};fit.covered.forEach(c=>{c.objectId=object.id;c.blocksCharacterPlacement=object.blocksCharacterPlacement;remaining.delete(c.row+','+c.column)})}else{const singles=allowed.filter(item=>item.footprint==='1x1');if(!singles.length)throw new Error('No permitted object footprint fits the remaining cells in '+(cell.roomName||'this room')+'. Enable a 1x1 object or adjust its footprint.');const item=pick(singles,random);object={id:'coverage-object-'+(sceneObjects.length+1),iconId:item.iconId,name:item.name,glyph:item.glyph,category:item.category,roomId:cell.roomId,roomName:cell.roomName,row,column,footprint:'1x1',cells:[[row,column]],purpose:'row-column-coverage',associateCanOccupy:!!item.associateCanOccupy,blocksCharacterPlacement:!!item.blocksCharacterPlacement};cell.objectId=object.id;cell.blocksCharacterPlacement=object.blocksCharacterPlacement;remaining.delete(firstKey)}sceneObjects.push(object);logicBlockers.push(object);addedCoverageObjects++;const room=scene.rooms.find(room=>room.id===cell.roomId);if(room){room.objectIds=room.objectIds||[];room.objectIds.push(object.id)}}
 const coverageValid=uncoveredCells.every(cell=>!!cell.objectId);
 // Keep generated coverage objects on the scene as well as in the case payload.
 // The renderer and clue engine both consume scene.objects.
 scene.logicBlockers=logicBlockers;scene.decorations=Array.isArray(scene.decorations)?scene.decorations:[];scene.objects=sceneObjects;
 if(!coverageValid)throw new Error('The generated board could not fill every square outside the six character exclusion lines.');
 const clueResult=root.MysteryGridClueEngine?.buildUniqueClues(scene,{people,targetId:target.id,spyId:spy.id});
 if(!clueResult)throw new Error('The clue validation engine is not loaded.');
 if(!clueResult.validation.unique)throw new Error('This case did not produce a unique room-and-role solution. Try generating the case again. '+clueResult.validation.reason);
 const clues=clueResult.clues;
 const pairCount=people.filter(p=>p.roomId===target.roomId).length;
 const roomCounts=new Map();people.forEach(p=>roomCounts.set(p.roomId,(roomCounts.get(p.roomId)||0)+1));
 const valid=pairCount===2&&[...roomCounts.values()].filter(n=>n===1).length===4&&[...roomCounts.values()].filter(n=>n===2).length===1&&people.length===6;
 if(!valid)throw new Error('Generated case failed the Target/Spy room occupancy rules.');
 return {schemaVersion:1,id:'MG-'+hashSeed((scene.buildingSeed||'scene')+':'+(options.seed||'case')).toString(36).toUpperCase(),title:options.title||'Generated Mystery',difficulty:options.difficulty||'Extra Hard',buildingArchetype:scene.buildingArchetype,buildingSeed:scene.buildingSeed,themeId:scene.themeId,themeName:scene.themeName,rows:scene.rows,columns:scene.columns,people,targetId:target.id,spyId:spy.id,rooms:scene.rooms.map(r=>({id:r.id,name:r.name})),objects:sceneObjects,logicBlockers,decorations:scene.decorations||[],clues,validation:{sixCharacters:true,rowColumnExclusionForAllSix:true,allRowsDistinct:new Set(people.map(person=>person.row)).size===6,allColumnsDistinct:new Set(people.map(person=>person.column)).size===6,allUncrossedCellsContainObjects:coverageValid,coverageObjectsAdded:addedCoverageObjects,logicBlockerCount:addedCoverageObjects,decorationCount:(scene.decorations||[]).length,distinctTargetAndSpy:target.id!==spy.id,oneSharedRoom:true,fourSingleOccupantRooms:true,allPositionsWalkable:people.every(p=>scene.cells.some(c=>c.row===p.row&&c.column===p.column&&c.kind!=='corridor'&&!(c.blocksCharacterPlacement??!!c.objectId))),uniqueExactPositionSolution:clueResult.validation.unique,solutionCount:clueResult.validation.solutionCount,solverNodes:clueResult.validation.nodes,solverScope:clueResult.scope,exactPositionSolutionCount:clueResult.validation.solutionCount},solutionValidation:clueResult.validation,summary:{characterCount:6,occupiedRooms:roomCounts.size,pairedRoom:target.roomName,pairedCharacters:[target.title,spy.title],soloRooms:4}};
}
root.MysteryGridCaseGenerator=Object.freeze({generate,version:'2.1.0'});
})(window);
