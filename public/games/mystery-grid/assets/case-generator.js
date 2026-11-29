(function(root){
'use strict';
function hashSeed(value){let h=2166136261;for(const c of String(value||'case')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function randomFor(value){let a=hashSeed(value);return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function pick(list,random){return list[Math.floor(random()*list.length)]}
function generate(scene,characterLibrary,options={}){
 if(!scene||!Array.isArray(scene.cells))throw new Error('A generated scene is required.');
 const roles=characterLibrary?.roles||[];
 if(roles.length<6)throw new Error('The character library needs at least six characters.');
 const random=randomFor(options.seed||scene.buildingSeed||scene.themeId),occupied=new Set(scene.cells.filter(c=>c.objectId).map(c=>c.row+','+c.column));
 const rooms=scene.rooms.map(room=>({...room,availableCells:scene.cells.filter(c=>c.roomId===room.id&&!occupied.has(c.row+','+c.column))})).filter(room=>room.availableCells.length>0);
 const pairRooms=rooms.filter(room=>room.availableCells.length>=2);
 if(!pairRooms.length)throw new Error('The scene needs at least one room with two free character positions.');
 if(rooms.length<5)throw new Error('The scene needs five usable rooms: one shared by the Target and Spy, plus four separate rooms.');
 const pairRoom=pick(pairRooms,random),otherRooms=rooms.filter(room=>room.id!==pairRoom.id);
 const soloRooms=[];while(soloRooms.length<4){const next=pick(otherRooms.filter(room=>!soloRooms.includes(room)),random);if(!next)throw new Error('Not enough separate rooms for all six associates.');soloRooms.push(next)}
 const selectedRoles=roles.length===6?roles.slice():[...roles].sort(()=>random()-.5).slice(0,6);
 const targetIndex=Math.floor(random()*6),spyIndex=(targetIndex+1+Math.floor(random()*5))%6;
 const assignments=Array(6);
 const targetCell=pick(pairRoom.availableCells,random);
 const remainingPair=pairRoom.availableCells.filter(c=>c!==targetCell);
 const spyCell=pick(remainingPair,random);
 assignments[targetIndex]={room:pairRoom,cell:targetCell,relationship:'Target'};
 assignments[spyIndex]={room:pairRoom,cell:spyCell,relationship:'Spy'};
 const freeIndices=[0,1,2,3,4,5].filter(i=>i!==targetIndex&&i!==spyIndex);
 freeIndices.forEach((index,i)=>{const room=soloRooms[i];assignments[index]={room,cell:pick(room.availableCells,random),relationship:'Associate'}});
 const people=selectedRoles.map((role,index)=>({id:role.id,title:role.title,name:role.title,description:role.description||'',emoji:role.emoji||'•',role:assignments[index].relationship,roomId:assignments[index].room.id,roomName:assignments[index].room.name,row:assignments[index].cell.row,column:assignments[index].cell.column}));
 const target=people[targetIndex],spy=people[spyIndex];
 const clues=[
  {id:'case-clue-target',type:'role',text:'The Target is the '+target.title+'.',personId:target.id},
  {id:'case-clue-spy',type:'role',text:'The Spy is the '+spy.title+'.',personId:spy.id},
  {id:'case-clue-pair',type:'room',text:'The Target and Spy are the only two people in the same room.',personIds:[target.id,spy.id]}
 ];
 people.forEach(person=>clues.push({id:'location-'+person.id,type:'location',personId:person.id,text:'The '+person.title+' is in the '+person.roomName+'.'}));
 const pairCount=people.filter(p=>p.roomId===target.roomId).length;
 const roomCounts=new Map();people.forEach(p=>roomCounts.set(p.roomId,(roomCounts.get(p.roomId)||0)+1));
 const valid=pairCount===2&&[...roomCounts.values()].filter(n=>n===1).length===4&&[...roomCounts.values()].filter(n=>n===2).length===1&&people.length===6;
 if(!valid)throw new Error('Generated case failed the Target/Spy room occupancy rules.');
 return {schemaVersion:1,id:'MG-'+hashSeed((scene.buildingSeed||'scene')+':'+(options.seed||'case')).toString(36).toUpperCase(),title:options.title||'Generated Mystery',difficulty:options.difficulty||'Extra Hard',buildingArchetype:scene.buildingArchetype,buildingSeed:scene.buildingSeed,themeId:scene.themeId,themeName:scene.themeName,rows:scene.rows,columns:scene.columns,people,targetId:target.id,spyId:spy.id,rooms:scene.rooms.map(r=>({id:r.id,name:r.name})),objects:scene.objects,clues,validation:{sixCharacters:true,distinctTargetAndSpy:target.id!==spy.id,oneSharedRoom:true,fourSingleOccupantRooms:true,allPositionsWalkable:people.every(p=>scene.cells.some(c=>c.row===p.row&&c.column===p.column&&c.kind!=='corridor'&&!c.objectId))},summary:{characterCount:6,occupiedRooms:roomCounts.size,pairedRoom:target.roomName,pairedCharacters:[target.title,spy.title],soloRooms:4}};
}
root.MysteryGridCaseGenerator=Object.freeze({generate,version:'1.0.0'});
})(window);
