(function(root){'use strict';
// The one definition of spatial relationships, shared by clue generation, the
// solver (page and worker), clue selection and clue validation.
//
// relation(cell, target) returns one of:
//   'north' | 'south' | 'east' | 'west'                    straight
//   'northeast' | 'southeast' | 'southwest' | 'northwest'  exact diagonal
//   'next-to' | 'not-related' | 'outside-room'
//
// A diagonal is an exact line: one row and one column per step, from the
// character back to ANY mapped square of the target, with every square stepped
// on in the character's room. Furniture and unplayable squares do not block it.
// Diagonals only apply outside the rows and columns the target spans, so a
// square is never both straight and diagonal.
const DIAGONALS=Object.freeze(['northeast','southeast','southwest','northwest']);
const ADJACENT_DIAGONAL='diagonally-adjacent';
const STEP=Object.freeze({northeast:[-1,1],southeast:[1,1],southwest:[1,-1],northwest:[-1,-1]});

// The mapped squares of an object, feature or character position.
function footprintOf(target){
 if(Array.isArray(target.footprint)&&target.footprint.length)return target.footprint.map(p=>[Number(p.row),Number(p.column)]);
 const top=Number(target.row),left=Number(target.column),height=Math.max(1,Number(target.height)||1),width=Math.max(1,Number(target.width)||1);
 const squares=[];
 for(let row=top;row<top+height;row++)for(let column=left;column<left+width;column++)squares.push([row,column]);
 return squares;
}

function create(boardCells){
 const squareKey=(floor,row,column)=>JSON.stringify([floor??'',row,column]);
 const board=new Map((boardCells||[]).map(c=>[squareKey(c.floor,c.row,c.column),c]));
 const shapes=new WeakMap();
 function shape(target){
  let s=shapes.get(target);
  if(!s){
   const squares=footprintOf(target),rows=squares.map(p=>p[0]),columns=squares.map(p=>p[1]);
   s={occupied:new Set(squares.map(p=>p[0]+','+p[1])),squares,top:Math.min(...rows),bottom:Math.max(...rows),left:Math.min(...columns),right:Math.max(...columns)};
   shapes.set(target,s);
  }
  return s;
 }
 // Same floor, and in the target's room where the target records one.
 function sameRoom(cell,target){
  if(target.floor!==undefined&&target.floor!==null&&(cell.floor??'')!==target.floor)return false;
  if(cell.roomId===undefined)return true;
  if(target.roomId!==undefined&&cell.roomId!==target.roomId)return false;
  return !(Array.isArray(target.spaceIds)&&target.spaceIds.length&&!target.spaceIds.includes(cell.roomId));
 }
 // Walk back from the cell. Returns the number of steps to the target, or 0.
 function diagonalSteps(cell,target,direction){
  const [dr,dc]=STEP[direction],s=shape(target);
  let row=Number(cell.row),column=Number(cell.column);
  for(let steps=1;;steps++){
   row-=dr;column-=dc;
   const square=board.get(squareKey(cell.floor,row,column));
   if(!square||square.roomId!==cell.roomId)return 0;
   if(s.occupied.has(row+','+column))return steps;
  }
 }
 function relation(cell,target){
  if(!sameRoom(cell,target))return 'outside-room';
  const s=shape(target),row=Number(cell.row),column=Number(cell.column);
  const sameColumn=column>=s.left&&column<=s.right,sameRow=row>=s.top&&row<=s.bottom;
  const north=row<s.top,south=row>s.bottom,west=column<s.left,east=column>s.right;
  if(north&&sameColumn)return 'north';
  if(south&&sameColumn)return 'south';
  if(west&&sameRow)return 'west';
  if(east&&sameRow)return 'east';
  if((north||south)&&(west||east)){
   const direction=(north?'north':'south')+(east?'east':'west');
   return diagonalSteps(cell,target,direction)?direction:'not-related';
  }
  // "Next to" means sharing an edge; diagonal contact is excluded.
  return !s.occupied.has(row+','+column)&&s.squares.some(p=>Math.abs(row-p[0])+Math.abs(column-p[1])===1)?'next-to':'not-related';
 }
 // Whether a clue's named relationship is true for this square.
 function holds(name,cell,target){
  const found=relation(cell,target);
  if(name===ADJACENT_DIAGONAL)return DIAGONALS.includes(found)&&diagonalSteps(cell,target,found)===1;
  return found===name;
 }
 return Object.freeze({relation,holds});
}
// A character's square, in the form a relationship target takes.
const characterTarget=cell=>({row:cell.row,column:cell.column,floor:cell.floor,roomId:cell.roomId});
const isDiagonal=name=>name===ADJACENT_DIAGONAL||DIAGONALS.includes(name);

root.DeductoSpatial=Object.freeze({create,characterTarget,footprintOf,isDiagonal,DIAGONALS,ADJACENT_DIAGONAL,version:'1.0.0'});
})(typeof self!=='undefined'?self:window);
