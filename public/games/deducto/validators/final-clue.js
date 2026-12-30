(function(root){'use strict';
// The victim-identification clue does not exist until every character is
// confirmed on the correct square.
function isSolved(confirmed,truth){
 return !!truth&&truth.placements.length>0&&truth.placements.every(p=>{
  const c=confirmed&&confirmed[p.personId];
  return !!c&&c.row===p.row&&c.column===p.column&&c.roomId===p.roomId&&String(c.floor||'')===String(p.floor||'');
 });
}
function reveal(confirmed,truth,people){
 if(!isSolved(confirmed,truth))return null;
 const victim=people.find(p=>p.id===truth.victimId);
 return victim?{type:'victim-identification',personId:victim.id,text:'The victim was '+victim.name+'.'}:null;
}
root.DeductoFinalClue=Object.freeze({isSolved,reveal,version:'1.0.0'});
})(typeof self!=='undefined'?self:window);
