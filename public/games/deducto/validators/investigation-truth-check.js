(function(root){'use strict';
// Validation side only. Checks the hidden arrangement against the game rules
// using the board's own square records, then compares the solver's answer with it.
// It shares no code with the solver, apart from the one definition of spatial
// relationships in spatial-relations.js, which checkClues uses.
const squareKey=x=>JSON.stringify([x.floor??'',x.row,x.column]);

function rules(truth,cells){
 const board=new Map((cells||[]).map(c=>[squareKey(c),c]));
 const placed=(truth.placements||[]).map(p=>({id:p.personId,claimed:p,cell:board.get(squareKey(p))}));
 // Every placement must be a real square, in the room the truth says, once per person.
 const onBoard=placed.length>0&&new Set(placed.map(p=>p.id)).size===placed.length&&placed.every(p=>p.cell&&p.cell.roomId===p.claimed.roomId);
 // Count heads in designated rooms only. Exterior areas are not rooms.
 // Every occupied square must permit a character.
 if((truth.evidence||[]).some(e=>typeof e.occupiable==='boolean'||e.charactersCanStand===false)&&!root.DeductoOccupancy)throw new Error('occupancy.js must be loaded before the truth check.');
 const underFurniture=root.DeductoOccupancy?.blockedBy(truth.evidence)||(()=>false);
 const squaresPermitted=onBoard&&placed.every(p=>!p.cell.blocked&&p.cell.characterAllowed!==false&&!underFurniture(p.cell));
 const furnitureNotShared=onBoard&&!root.DeductoOccupancy?.sharing(truth.evidence)?.(placed.map(p=>p.cell));
 const rooms=new Map();
 if(onBoard)for(const p of placed){
  if(p.cell.countsAsRoom===false)continue;
  const key=JSON.stringify([p.cell.floor??'',p.cell.roomId]);
  if(!rooms.has(key))rooms.set(key,[]);rooms.get(key).push(p.id);
 }
 const pairs=[...rooms.values()].filter(ids=>ids.length===2);
 const onePairRoom=onBoard&&pairs.length===1;
 const pairIsVictimAndCulprit=onePairRoom&&truth.victimId!==truth.culpritId&&pairs[0].includes(truth.victimId)&&pairs[0].includes(truth.culpritId);
 const victim=placed.find(p=>p.id===truth.victimId)?.cell,culprit=placed.find(p=>p.id===truth.culpritId)?.cell;
 // Rows and columns belong to a floor. Sharing a square implies sharing both.
 const victimAndCulpritApart=!!victim&&!!culprit&&((victim.floor??'')!==(culprit.floor??'')||(victim.row!==culprit.row&&victim.column!==culprit.column));
 return {onBoard,squaresPermitted,furnitureNotShared,onePairRoom,pairIsVictimAndCulprit,victimAndCulpritApart,valid:onBoard&&squaresPermitted&&furnitureNotShared&&onePairRoom&&pairIsVictimAndCulprit&&victimAndCulpritApart};
}

function check(result,truth,cells){
 const arrangement=rules(truth,cells);
 let placementsMatch=false;
 if(result.status==='UNIQUE'){
  const found=new Map(result.solutions[0].map(x=>[x.personId,x.cell]));
  placementsMatch=found.size===truth.placements.length&&truth.placements.every(p=>{const c=found.get(p.personId);return !!c&&squareKey(c)===squareKey(p);});
 }
 return {...arrangement,placementsMatch,matches:arrangement.valid&&placementsMatch};
}
// Is every clue true for the hidden arrangement? Returns the clues that are not.
function checkClues(clues,truth,cells){
 const Spatial=root.DeductoSpatial,spatial=Spatial.create(cells);
 const board=new Map(cells.map(c=>[squareKey(c),c]));
 const at=new Map(truth.placements.map(p=>[p.personId,board.get(squareKey(p))]));
 const evidence=new Map((truth.evidence||[]).map(e=>[e.objectId??e.featureId??e.id,e]));
 const onFloor=(c,ref)=>ref.floor===undefined||ref.floor===null||(c.floor??'')===ref.floor;
 const related=(c,id,relation)=>{const target=evidence.get(id);return !!target&&onFloor(c,target)&&spatial.holds(relation,c,target);};
 const anchored=(c,q)=>{const anchor=evidence.get(q.anchorObjectId);return !!anchor&&onFloor(c,q)&&onFloor(c,anchor)&&anchor.roomId===q.roomId&&c.roomId===q.roomId;};
 const holds=q=>{
  const c=at.get(q.personId);if(!c)return false;
  switch(q.type){
   case 'victim-identification':return q.personId===truth.victimId;
   case 'character-room':return onFloor(c,q)&&c.roomId===q.roomId;
   case 'character-object':return onFloor(c,q)&&!!q.roomIds?.includes(c.roomId)&&[...evidence.values()].some(e=>onFloor(c,e)&&e.roomId===c.roomId&&e.label===q.objectLabel);
   case 'character-not-object':return !(onFloor(c,q)&&q.roomIds?.includes(c.roomId));
   case 'object-adjacency':case 'object-direction':case 'architectural-adjacency':case 'architectural-direction':
    return (q.anchorObjectId===undefined||anchored(c,q))&&related(c,q.objectId??q.featureId,q.relation);
   case 'combined-spatial':return anchored(c,q)&&Array.isArray(q.constraints)&&q.constraints.length>=2&&q.constraints.every(r=>related(c,r.objectId,r.relation));
   case 'character-relative':{
    const other=at.get(q.otherPersonId);if(!other)return false;
    if(q.relation==='north')return c.row<other.row;
    if(q.relation==='south')return c.row>other.row;
    if(q.relation==='east')return c.column>other.column;
    if(q.relation==='west')return c.column<other.column;
    return Spatial.isDiagonal(q.relation)&&spatial.holds(q.relation,c,Spatial.characterTarget(other));
   }
   default:return false;
  }
 };
 return clues.filter(q=>!holds(q));
}
root.DeductoTruthCheck=Object.freeze({check,rules,checkClues,version:'2.4.0'});
})(typeof self!=='undefined'?self:window);
