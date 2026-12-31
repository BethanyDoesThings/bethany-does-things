(function(root){
'use strict';
function excelColumn(index){let n=Number(index)+1,result='';if(!Number.isInteger(n)||n<1)return'?';while(n){const remainder=(n-1)%26;result=String.fromCharCode(65+remainder)+result;n=Math.floor((n-1)/26)}return result}
function coordinate(cell){
 const column=Number.isInteger(cell?.column)?excelColumn(cell.column):'?';
 const row=Number.isInteger(cell?.row)?String(cell.row+1):'?';
 return column+row;
}
function validate(input){
 const cells=Array.isArray(input?.cells)?input.cells:[];
 const placements=Array.isArray(input?.placements)?input.placements:[];
 const people=Array.isArray(input?.people)?input.people:[];
 const objects=input?.objects instanceof Map?[...input.objects.values()]:Array.isArray(input?.objects)?input.objects:[];
 const culpritId=input?.culpritId,victimId=input?.victimId;
 const expectedCount=Number.isInteger(input?.expectedCharacterCount)?input.expectedCharacterCount:(people.length||6);
 const errors=[],uncovered=[],objectByCell=new Map(),placementByCell=new Map(),placedIds=new Set();
 const floorOf=cell=>cell?.floor??0;
 objects.forEach(object=>{
  if(object?.walkableOverlay)return;
  const footprint=Array.isArray(object?.cells)?object.cells:[];
  footprint.forEach(index=>{const cell=cells[index];if(!cell||cell.blocked||cell.objectAllowed===false||cell.roomType==='corridor')errors.push('Object '+(object.label||object.id||'unknown')+' is placed outside an object-permitted room ('+(cell?coordinate(cell):'unknown square')+').');});
  (Array.isArray(object?.cells)?object.cells:[]).forEach(index=>{
   if(!objectByCell.has(index))objectByCell.set(index,[]);
   objectByCell.get(index).push(object);
  });
 });
 placements.forEach((placement,i)=>{
  const id=placement?.personId??placement?.id,index=placement?.index,cell=cells[index];
  if(!id){errors.push('Character placement '+(i+1)+' has no character ID.');return;}
  if(placedIds.has(id))errors.push('Character '+id+' is placed more than once.');
  placedIds.add(id);
  if(!Number.isInteger(index)||!cell){errors.push('Character '+id+' has an invalid square index.');return;}
  if(cell.blocked||cell.characterAllowed===false)errors.push('Character '+id+' is on a square that does not allow character placement ('+coordinate(cell)+').');
  const objectsHere=objectByCell.get(index)||[];
  if(objectsHere.length&&!objectsHere.some(object=>object.occupiable))errors.push('Character '+id+' is placed on a non-occupiable object ('+coordinate(cell)+').');
  if(placementByCell.has(index))errors.push('More than one character occupies '+coordinate(cell)+'.');
  placementByCell.set(index,{...placement,personId:id,cell});
 });
 // An occupiable object holds one character at a time.
 objects.forEach(object=>{
  if(object?.walkableOverlay||!object?.occupiable)return;
  const users=[...placementByCell.values()].filter(p=>(object.cells||[]).includes(p.index));
  if(users.length>1)errors.push('More than one character occupies '+(object.label||object.id||'one object')+' ('+users.map(p=>coordinate(p.cell)).join(', ')+').');
 });
 if(placedIds.size!==expectedCount)errors.push('Expected '+expectedCount+' distinct character placements, found '+placedIds.size+'.');
 if(people.length&&people.some(person=>!placedIds.has(person.id)))errors.push('One or more generated characters have no placement.');
 const validPlacements=[...placementByCell.values()].filter(p=>p.cell&&!p.cell.blocked&&p.cell.characterAllowed!==false);
 for(let i=0;i<validPlacements.length;i++)for(let j=i+1;j<validPlacements.length;j++){
  const a=validPlacements[i],b=validPlacements[j];
  if(floorOf(a.cell)===floorOf(b.cell)&&(a.cell.row===b.cell.row||a.cell.column===b.cell.column)){
   errors.push('Characters '+a.personId+' and '+b.personId+' share a row or column on the same floor.');
  }
 }
 const roomMap=new Map();
 validPlacements.forEach(p=>{
  if(p.cell.countsAsRoom===false)return;
  const key=String(floorOf(p.cell))+'|'+String(p.cell.roomId);
  if(!roomMap.has(key))roomMap.set(key,[]);
  roomMap.get(key).push(p.personId);
 });
 const pairs=[...roomMap.values()].filter(ids=>ids.length===2);
 const culpritPlacement=validPlacements.find(p=>p.personId===culpritId),victimPlacement=validPlacements.find(p=>p.personId===victimId);
 const sameRoom=culpritPlacement&&victimPlacement&&floorOf(culpritPlacement.cell)===floorOf(victimPlacement.cell)&&culpritPlacement.cell.roomId===victimPlacement.cell.roomId;
 const validPair=pairs.length===1&&pairs[0].includes(culpritId)&&pairs[0].includes(victimId)&&sameRoom;
 if(!validPair)errors.push('The culprit and victim must be the only two characters in exactly one shared room. Every other room may contain any number of characters except two.');
 const characterByIndex=new Map(validPlacements.map(p=>[p.index,p]));
 for(let index=0;index<cells.length;index++){
  const cell=cells[index];
  if(!cell||cell.blocked||cell.characterAllowed===false)continue;
  if(characterByIndex.has(index))continue;
  const objectsHere=objectByCell.get(index)||[];
  if(objectsHere.some(object=>!object.occupiable))continue;
  const excluded=validPlacements.some(p=>floorOf(p.cell)===floorOf(cell)&&(p.cell.row===cell.row||p.cell.column===cell.column));
  if(excluded)continue;
  uncovered.push({index,row:cell.row,column:cell.column,floor:floorOf(cell),roomId:cell.roomId,coordinate:coordinate(cell)});
 }
 const ok=errors.length===0&&uncovered.length===0;
 return {
  ok,status:ok?'passed':'failed',
  summary:ok?'All character-eligible squares are accounted for.':'Character-square coverage failed: '+uncovered.length+' uncovered square(s), '+errors.length+' placement rule error(s).',
  expectedCharacterCount:expectedCount,placedCharacterCount:placedIds.size,
  eligibleSquareCount:cells.filter(cell=>cell&&!cell.blocked&&cell.characterAllowed!==false).length,
  uncoveredCount:uncovered.length,uncoveredSquares:uncovered,errors
 };
}
root.DeductoCharacterSquareValidator=Object.freeze({validate,version:'1.2.0'});
})(window);
