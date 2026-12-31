(function(root){'use strict';
// The 8 x 8 starter boards for the new game. Letters are rooms, '#' is a corridor
// (closed to people and items) and '*' is a garden (open, but not a room).
// Cells use the same format the saved-board loader produces, so boards from the
// Map Library can be added to this list later.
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
 return board.rows.flatMap((line,row)=>[...line].map((ch,column)=>{
  const room=ROOM[ch],open=!!room||ch==='*';
  return {row,column,floor:'GF',roomId:ch,roomName:room?room[0]:ch==='*'?'Garden':'Corridor',roomType:room?room[1]:ch==='*'?'garden':'corridor',
   countsAsRoom:!!room,characterAllowed:open,objectAllowed:open,blocked:!open};
 }));
}
root.DeductoPlayBoards=Object.freeze({list:Object.freeze(LAYOUTS),cells,get:id=>LAYOUTS.find(b=>b.id===id)||null,version:'1.0.0'});
})(typeof self!=='undefined'?self:globalThis);
