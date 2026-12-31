(function(root){'use strict';
// The 8 x 8 starter boards for the new game. Letters are rooms, '#' is a corridor
// (closed to people and items) and '*' is a garden (open, but not a room).
// Boards from the Map Library are read by fromSaved() and carry their own cells.
const ROOM={L:['Library','library'],D:['Dining room','dining-room'],K:['Kitchen','kitchen'],V:['Living room','living-room'],S:['Study','study'],B:['Bathroom','bathroom'],E:['Entrance hall','entry'],R:['Bedroom','bedroom']};
const LAYOUTS=[
 {id:'four-corners',name:'Four corners',rows:['LLLLDDDD','LLLLDDDD','LLLLDDDD','LLLLDDDD','VVVVKKKK','VVVVKKKK','VVVVKKKK','VVVVKKKK']},
 {id:'town-house',name:'Town house',rows:['SSSDDDDD','SSSDDDDD','SSSDDDDD','VVVVVKKK','VVVVVKKK','LLLLLKKK','LLLLLKKK','LLLLLKKK']},
 {id:'six-rooms',name:'Six rooms',rows:['SSSLLLBB','SSSLLLBB','SSSLLLBB','SSSLLLBB','KKKDDDEE','KKKDDDEE','KKKDDDEE','KKKDDDEE']},
 {id:'old-manor',name:'Old manor',rows:['LLLLDDDD','LLLLDDDD','LLVVVVDD','LLVVVVDD','KKVVVVSS','KKVVVVSS','KKKKSSSS','KKKKSSSS']},
 {id:'corridor-house',name:'Corridor house',rows:['LLL#DDDD','LLL#DDDD','LLL#DDDD','LLL#KKKK','VVV#KKKK','VVV#KKKK','VVV#RRRR','VVVVRRRR']},
 {id:'garden-house',name:'Garden house',rows:['LLLDDD**','LLLDDD**','LLLDDD**','SSSDDD**','SSSVVVVV','SSSVVVVV','KKKKVVVV','KKKKVVVV']}
];
function cells(board){
 if(board.cells)return board.cells.map(c=>({...c}));
 return board.rows.flatMap((line,row)=>[...line].map((ch,column)=>{
  const room=ROOM[ch],open=!!room||ch==='*';
  return {row,column,floor:'GF',roomId:ch,roomName:room?room[0]:ch==='*'?'Garden':'Corridor',roomType:room?room[1]:ch==='*'?'garden':'corridor',
   countsAsRoom:!!room,characterAllowed:open,objectAllowed:open,blocked:!open};
 }));
}
// Same rules as the saved-board tester: corridors are closed, exterior areas are open
// but are not rooms, and features marked "No" close their squares.
const corridor=s=>/^(corridor|hallway|passage|passageway)$/i.test(s?.type||'')||/\b(corridor|hallway|passageway)\b/i.test(s?.name||'');
const KINDS=[['library','library'],['dining','dining-room'],['kitchen','kitchen'],['pantry','kitchen'],['living','living-room'],['lounge','living-room'],['bedroom','bedroom'],['bath','bathroom'],['study','study'],['garden','garden'],['courtyard','garden'],['entrance','entry']];
const kind=s=>{const n=String(s.name||'').toLowerCase();return KINDS.find(([word])=>n.includes(word))?.[1]||(n==='hall'||n==='main hall'?'entry':'utility');};
const percent=(v,otherwise)=>Number.isFinite(Number(v??NaN))?Number(v):otherwise;
// One saved map can hold several floors. Each floor in use becomes its own board.
function fromSaved(saved){
 const used=Object.entries(saved.floors||{}).filter(([,f])=>(f.squares||[]).some(s=>s.playable)),g=saved.gridAlignment||{};
 return used.map(([key,f])=>{
  const spaces=new Map((f.spaces||[]).map(s=>[s.id,s])),list=[...f.squares].sort((a,b)=>a.y-b.y||a.x-b.x).map(s=>{
   const space=spaces.get(s.spaceId),allow=s.placementPermissions||{},open=!!s.playable&&!!space,shut=corridor(space);
   return {row:s.y,column:s.x,floor:'GF',roomId:space?s.spaceId:'__void__',roomName:space?space.name:'Outside',roomType:space?(shut?'corridor':kind(space)):'void',roomColor:space?.color||null,
    countsAsRoom:!!space&&String(space.type).toLowerCase()!=='exterior',characterAllowed:open&&!shut&&allow.character!==false,
    objectAllowed:open&&!shut&&!!(allow.occupyingObject||allow.blockingObject||allow.walkableObject),blocked:!open};
  });
  root.DeductoOccupancy.closeSquares(list,f.features);
  const a=f.artwork?.alignment||{};
  return {id:saved.id+':'+key,name:used.length>1?saved.name+', '+f.name:saved.name,saved:true,cells:list,
   art:f.artwork?{url:f.artwork.url,image:{left:percent(a.left,0),top:percent(a.top,0),width:percent(a.width,100),height:percent(a.height,100)},grid:{x:percent(g.x,0),y:percent(g.y,0),scale:percent(g.scale,100)||100}}:null};
 });
}
root.DeductoPlayBoards=Object.freeze({list:Object.freeze(LAYOUTS),cells,fromSaved,get:id=>LAYOUTS.find(b=>b.id===id)||null,version:'1.1.0'});
})(typeof self!=='undefined'?self:globalThis);
