(function(root){'use strict';
// Who may stand where, because of what is on a square.
//
// Placed objects: the same rule as the placement engine. A solid object closes
// its whole footprint; an occupiable one holds one character at a time; a walkable
// overlay does neither.
//
// Architectural features: only the saved charactersCanStand setting counts.
// false closes the footprint. true or no setting changes nothing: the board's own
// square permissions apply. A feature's name and type are never consulted.
const isFeature=o=>o?.sourceType==='architectural-feature';
const blocks=o=>!!o&&(isFeature(o)?o.charactersCanStand===false:o.occupiable===false&&!o.walkableOverlay);
const seatsOne=o=>!!o&&!isFeature(o)&&o.occupiable===true&&!o.walkableOverlay;

// Features list their squares ({row,column}, or {x,y} as saved); objects are
// rectangles.
function squaresOf(o){
 if(Array.isArray(o.footprint)&&o.footprint.length)return o.footprint.map(p=>[Number(p.row??p.y),Number(p.column??p.x)]);
 const list=[],top=Number(o.row),left=Number(o.column);
 for(let row=top;row<top+Math.max(1,Number(o.height)||1);row++)for(let column=left;column<left+Math.max(1,Number(o.width)||1);column++)list.push([row,column]);
 return list;
}

// Returns cell=>the objects on that cell, matched by floor, row and column. An
// object with no floor applies to any.
function lookup(objects){
 const squares=new Map();
 for(const o of objects)for(const [row,column] of squaresOf(o)){
  const key=row+','+column;
  if(!squares.has(key))squares.set(key,[]);
  squares.get(key).push(o);
 }
 return cell=>(squares.get(cell.row+','+cell.column)||[]).filter(o=>(o.floor??null)===null||o.floor===(cell.floor??''));
}

// Returns cell=>true when nobody may stand on that cell.
function blockedBy(objects){
 const at=lookup((objects||[]).filter(blocks));
 return cell=>at(cell).length>0;
}

// Returns cells=>true when two of those cells are on the same occupiable object.
function sharing(objects){
 const at=lookup((objects||[]).filter(seatsOne));
 return cells=>{
  const taken=new Set();
  for(const cell of cells)for(const o of at(cell)){if(taken.has(o))return true;taken.add(o);}
  return false;
 };
}

// Board loading: closes the squares of one floor's features marked "No" to
// characters and to generated objects. Only the loaded cells change, never the
// saved map.
function closeSquares(cells,features){
 const under=blockedBy((features||[]).map(f=>({sourceType:'architectural-feature',charactersCanStand:f.charactersCanStand,footprint:f.footprint})));
 for(const cell of cells)if(under(cell)){cell.characterAllowed=false;cell.objectAllowed=false;}
 return cells;
}
root.DeductoOccupancy=Object.freeze({blocks,seatsOne,blockedBy,sharing,closeSquares,version:'1.1.0'});
})(typeof self!=='undefined'?self:window);
