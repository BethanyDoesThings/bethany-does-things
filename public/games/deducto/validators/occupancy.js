(function(root){'use strict';
// Which squares can never hold a character because of what stands on them. The
// same rule as the placement engine and the character-square coverage
// validator: an object blocks its whole footprint unless it is occupiable or a
// walkable overlay. Architectural features are not objects; the board's own
// blocked / characterAllowed flags govern those.
const blocks=o=>!!o&&o.sourceType!=='architectural-feature'&&o.occupiable===false&&!o.walkableOverlay;

// Returns cell=>true when an object in this list blocks that cell. Objects are
// matched by floor, row and column; an object with no floor applies to any.
function blockedBy(objects){
 const squares=new Map();
 for(const o of (objects||[]).filter(blocks)){
  const top=Number(o.row),left=Number(o.column);
  for(let row=top;row<top+Math.max(1,Number(o.height)||1);row++)for(let column=left;column<left+Math.max(1,Number(o.width)||1);column++){
   const key=row+','+column;
   if(!squares.has(key))squares.set(key,new Set());
   squares.get(key).add(o.floor??null);
  }
 }
 return cell=>{const floors=squares.get(cell.row+','+cell.column);return !!floors&&(floors.has(null)||floors.has(cell.floor??''));};
}
root.DeductoOccupancy=Object.freeze({blocks,blockedBy,version:'1.0.0'});
})(typeof self!=='undefined'?self:window);
