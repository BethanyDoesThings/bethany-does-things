(function(root){'use strict';
// Validation side only. Checks the hidden arrangement against the game rules
// using the board's own square records, then compares the solver's answer with it.
// It shares no code with the solver.
const squareKey=x=>JSON.stringify([x.floor??'',x.row,x.column]);

function rules(truth,cells){
 const board=new Map((cells||[]).map(c=>[squareKey(c),c]));
 const placed=(truth.placements||[]).map(p=>({id:p.personId,claimed:p,cell:board.get(squareKey(p))}));
 // Every placement must be a real square, in the room the truth says, once per person.
 const onBoard=placed.length>0&&new Set(placed.map(p=>p.id)).size===placed.length&&placed.every(p=>p.cell&&p.cell.roomId===p.claimed.roomId);
 // Count heads in designated rooms only. Exterior areas are not rooms.
 // Every occupied square must permit a character.
 const squaresPermitted=onBoard&&placed.every(p=>!p.cell.blocked&&p.cell.characterAllowed!==false);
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
 return {onBoard,squaresPermitted,onePairRoom,pairIsVictimAndCulprit,victimAndCulpritApart,valid:onBoard&&squaresPermitted&&onePairRoom&&pairIsVictimAndCulprit&&victimAndCulpritApart};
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
root.DeductoTruthCheck=Object.freeze({check,rules,version:'2.1.0'});
})(typeof self!=='undefined'?self:window);
