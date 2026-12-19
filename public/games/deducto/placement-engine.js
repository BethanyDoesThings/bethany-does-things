(function(root){
'use strict';
function create(config){
 const rows=config.rows,cols=config.columns,cells=config.cells,people=config.people;
 const objects=new Map(),state={confirmed:{},possible:{},manualXs:new Set()};
 const key=(r,c)=>r+','+c, at=i=>cells[i]||null;
 const objectCells=new Map(),overlayCells=new Map();
 function footprintCells(obj){const out=[];for(let y=0;y<obj.height;y++)for(let x=0;x<obj.width;x++){const r=obj.row+y,c=obj.column+x;if(r<0||c<0||r>=rows||c>=cols)return null;const i=r*cols+c;if(cells[i]?.roomId!==obj.roomId||cells[i]?.blocked||cells[i]?.objectAllowed===false)return null;out.push(i)}return out;}
 function placeObject(spec){
  const obj={...spec,rotation:spec.rotation||0};
  if(!obj.id||objects.has(obj.id))return {ok:false,reason:'Object ID must be unique.'};
  const indices=footprintCells(obj);if(!indices)return {ok:false,reason:'The complete footprint must fit inside one room.'};
  const occupied=obj.walkableOverlay?overlayCells:objectCells;
  if(indices.some(i=>objectCells.has(i)||occupied.has(i)))return {ok:false,reason:'Object footprint overlaps another object.'};
  obj.cells=indices;objects.set(obj.id,obj);indices.forEach(i=>{occupied.set(i,obj.id);state.manualXs.delete(i)});return {ok:true,object:obj};
 }
 function removeObject(id){
  const obj=objects.get(id);if(!obj)return {ok:false,reason:'Object not found.'};
  obj.cells.forEach(i=>(obj.walkableOverlay?overlayCells:objectCells).delete(i));objects.delete(id);return {ok:true};
 }
 function rotateObject(id){
  const obj=objects.get(id);if(!obj)return {ok:false,reason:'Object not found.'};
  if(!obj.rotatable)return {ok:false,reason:'This object is fixed and cannot rotate.'};
  const occupied=obj.walkableOverlay?overlayCells:objectCells;const old=obj.cells.slice(),oldWidth=obj.width,oldHeight=obj.height,oldRotation=obj.rotation;old.forEach(i=>occupied.delete(i));
  obj.width=oldHeight;obj.height=oldWidth;obj.rotation=(oldRotation+90)%180;
  const next=footprintCells(obj);
  if(!next||next.some(i=>objectCells.has(i)||occupied.has(i))){obj.width=oldWidth;obj.height=oldHeight;obj.rotation=oldRotation;old.forEach(i=>occupied.set(i,id));obj.cells=old;return {ok:false,reason:'The rotated footprint does not fit in this room.'};}
  obj.cells=next;next.forEach(i=>occupied.set(i,id));return {ok:true,object:obj};
 }
 function occupantAt(i,except){return Object.entries(state.confirmed).find(([id,p])=>id!==except&&p.index===i);}
 function roomOccupants(room,except){return Object.entries(state.confirmed).filter(([id,p])=>id!==except&&p.roomId===room);}
 function rowColConflict(cell,except){return Object.entries(state.confirmed).some(([id,p])=>id!==except&&p.floor===cell.floor&&(p.row===cell.row||p.column===cell.column));}
 function canUse(personId,i){
  const cell=at(i),person=people.find(p=>p.id===personId);if(!cell||!person||cell.blocked||cell.characterAllowed===false)return {ok:false,reason:'This is not a playable character cell.'};if(state.manualXs.has(i))return {ok:false,reason:'This square has a player-placed X. Remove the X before adding a character candidate.'};
  if(occupantAt(i,personId))return {ok:false,reason:'This cell already has a character.'};
  if(rowColConflict(cell,personId))return {ok:false,reason:'A confirmed character already uses this row or column on this floor.'};
  const objId=objectCells.get(i),obj=objId&&objects.get(objId);
  if(obj){if(!obj.occupiable)return {ok:false,reason:'This object is not marked occupiable in the Preparation Lab.'};
   if(Object.values(state.confirmed).some(p=>p.objectId===objId&&p.personId!==personId))return {ok:false,reason:'Only one character may occupy this piece of furniture.'};}
  const others=roomOccupants(cell.roomId,personId);
  if(others.length){const pair=personId===config.victimId||personId===config.culpritId;const otherSpecial=others.every(([id])=>id===config.victimId||id===config.culpritId);if(!(pair&&otherSpecial&&others.length===1))return {ok:false,reason:'Only the culprit and victim may share a room.'};}
  return {ok:true};
 }
 function togglePossible(id,i){if(state.confirmed[id])return {ok:false,reason:'Unconfirm this character first.'};const check=canUse(id,i);if(!check.ok)return check;const set=state.possible[id]||(state.possible[id]=new Set());if(set.has(i))set.delete(i);else set.add(i);if(!set.size)delete state.possible[id];return {ok:true,marked:!!state.possible[id]?.has(i)};}
 function confirm(id,i){if(state.confirmed[id])return {ok:false,reason:'Unconfirm this character before moving them.'};if(!state.possible[id]?.has(i))return {ok:false,reason:'Place a tentative marker for this character on the selected square before confirming it.'};const check=canUse(id,i);if(!check.ok)return check;const cell=at(i),objId=objectCells.get(i);state.confirmed[id]={personId:id,index:i,row:cell.row,column:cell.column,floor:cell.floor||0,roomId:cell.roomId,objectId:objId||null};delete state.possible[id];for(const otherId of Object.keys(state.possible)){for(const candidateIndex of [...state.possible[otherId]]){const candidateCell=at(candidateIndex);if(candidateCell&&candidateCell.floor===(cell.floor||0)&&(candidateCell.row===cell.row||candidateCell.column===cell.column)){state.possible[otherId].delete(candidateIndex);}}if(!state.possible[otherId].size)delete state.possible[otherId];}for(const x of [...state.manualXs]){const c=at(x);if(c&&c.floor===(cell.floor||0)&&(c.row===cell.row||c.column===cell.column))state.manualXs.delete(x);}return {ok:true};}
 function unconfirm(id){if(!state.confirmed[id])return {ok:false,reason:'Character is not confirmed.'};delete state.confirmed[id];delete state.possible[id];return {ok:true};}
 function toggleManualX(i){const c=at(i);if(!c||c.blocked||c.characterAllowed===false||occupantAt(i)||objectCells.has(i)||overlayCells.has(i)||rowColConflict(c))return {ok:false,reason:'X markers can only be placed on character-eligible squares that contain no object and are not already occupied or automatically excluded.'};const hasCandidate=Object.values(state.possible).some(set=>set.has(i));if(!state.manualXs.has(i)&&hasCandidate)return {ok:false,reason:'Remove all character candidate markers from this square before placing an X.'};if(state.manualXs.has(i))state.manualXs.delete(i);else state.manualXs.add(i);return {ok:true};}
 function status(i){const c=at(i);if(!c)return {kind:'void'};const occ=occupantAt(i);if(occ)return {kind:'confirmed',personId:occ[0]};if(rowColConflict(c))return {kind:'automatic-x'};if(state.manualXs.has(i))return {kind:'manual-x'};const p=Object.entries(state.possible).filter(([,s])=>s.has(i)).map(([id])=>id);return p.length?{kind:'possible',personIds:p}:{kind:'empty'};}
 function validateFinal(){
  const ids=people.map(p=>p.id);if(ids.some(id=>!state.confirmed[id]))return {ok:false,reason:'Confirm every character before final validation.'};
  const roomMap={};ids.forEach(id=>(roomMap[state.confirmed[id].roomId]??=[]).push(id));
  const shared=Object.values(roomMap).filter(a=>a.length>1);
  const roomRuleValid=shared.length===1&&shared[0].length===2&&shared[0].includes(config.victimId)&&shared[0].includes(config.culpritId)&&Object.values(roomMap).every(a=>a.length===1||(a.length===2&&a.includes(config.victimId)&&a.includes(config.culpritId)));
  if(!roomRuleValid)return {ok:false,reason:'The only shared room must contain the culprit and victim, and no other room may be shared.'};
  const uncovered=[];
  for(let i=0;i<cells.length;i++){
   if(cells[i]?.blocked)continue;
   const mark=status(i);
   if(mark.kind==='confirmed'||mark.kind==='automatic-x'||mark.kind==='manual-x')continue;
   const objectId=objectCells.get(i),object=objectId&&objects.get(objectId);
   if(object&&!object.occupiable)continue;
   const cell=at(i);
   uncovered.push({index:i,row:cell.row,column:cell.column,roomId:cell.roomId});
  }
  if(uncovered.length){
   const preview=uncovered.slice(0,8).map(c=>'('+c.row+','+c.column+')').join(', ');
   return {ok:false,reason:uncovered.length+' grid square(s) remain uncovered. Every square must contain a confirmed character, an automatic/manual X, or a non-occupiable object. First uncovered: '+preview+(uncovered.length>8?'…':'')+'.',uncovered};
  }
  return {ok:true,reason:'Room-sharing rule and complete board coverage are valid.'};
 }
 function coverage(){
  let eligible=0,accounted=0;const unresolved=[];
  for(let i=0;i<cells.length;i++){
   const cell=cells[i];if(!cell||cell.blocked||cell.characterAllowed===false)continue;
   const object=objects.get(objectCells.get(i));if(object&&!object.occupiable)continue;
   eligible++;const mark=status(i);
   if(['confirmed','automatic-x','manual-x','possible'].includes(mark.kind))accounted++;
   else unresolved.push({index:i,row:cell.row,column:cell.column,roomId:cell.roomId});
  }
  return {eligible,accounted,unresolved,percent:eligible?Math.round(accounted/eligible*100):100,complete:unresolved.length===0};
 }
 function reset(){state.confirmed={};state.possible={};state.manualXs.clear();}
 return Object.freeze({rows,cols,cells,people,objects,state,objectCells,overlayCells,placeObject,removeObject,rotateObject,canUse,togglePossible,confirm,unconfirm,toggleManualX,status,coverage,validateFinal,reset});
}
root.DeductoPlacementEngine=Object.freeze({create,version:'0.1.0'});
})(window);