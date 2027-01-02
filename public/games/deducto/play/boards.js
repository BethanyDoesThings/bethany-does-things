(function(root){'use strict';
// The starter boards for the new game, in six sizes: five square, and 40 x 20 for long houses. Letters are rooms, '#' is a corridor
// (closed to people and items) and '*' is a garden (open, but not a room).
// Boards from the Map Library are read by fromSaved() and carry their own cells.
const ROOM={L:['Library','library'],D:['Dining room','dining-room'],K:['Kitchen','kitchen'],V:['Living room','living-room'],S:['Study','study'],B:['Bathroom','bathroom'],E:['Entrance hall','entry'],R:['Bedroom','bedroom'],
 M:['Music room','living-room','#f2c3a7'],C:['Conservatory','garden','#c4e6b8'],G:['Guest room','bedroom','#e3c4e8'],P:['Pantry','kitchen','#e6dba8'],O:['Office','study','#c9d0e6'],N:['Nursery','bedroom','#fbe3a8'],
 A:['Art gallery','library','#f0d2d8'],F:['Fencing hall','utility','#d5d9c4'],H:['Trophy hall','entry','#e8cfa0'],I:['Ice house','kitchen','#cfe9f5'],J:['Games room','living-room','#d9e8b0'],Q:['Servants’ hall','dining-room','#e0cbb4'],T:['Tea room','dining-room','#f6d5c0'],U:['Laundry','utility','#c8dcec'],W:['Workshop','utility','#d8c3a5'],X:['Map room','library','#e6e0a8'],Y:['Chapel','utility','#d7d0ee'],Z:['Observatory','study','#b9c8ea']};
const keyFor=(across,down)=>across===down?across:across+'x'+down;
// Bigger boards are written as bands: how many rows tall, then each room and its width.
const bands=(...list)=>list.flatMap(([tall,band])=>Array(tall).fill(band.split(' ').map(t=>t[0].repeat(Number(t.slice(1)))).join('')));
const LAYOUTS=[
 {id:'four-corners',name:'Four corners',rows:['LLLLDDDD','LLLLDDDD','LLLLDDDD','LLLLDDDD','VVVVKKKK','VVVVKKKK','VVVVKKKK','VVVVKKKK']},
 {id:'town-house',name:'Town house',rows:['SSSDDDDD','SSSDDDDD','SSSDDDDD','VVVVVKKK','VVVVVKKK','LLLLLKKK','LLLLLKKK','LLLLLKKK']},
 {id:'six-rooms',name:'Six rooms',rows:['SSSLLLBB','SSSLLLBB','SSSLLLBB','SSSLLLBB','KKKDDDEE','KKKDDDEE','KKKDDDEE','KKKDDDEE']},
 {id:'old-manor',name:'Old manor',rows:['LLLLDDDD','LLLLDDDD','LLVVVVDD','LLVVVVDD','KKVVVVSS','KKVVVVSS','KKKKSSSS','KKKKSSSS']},
 {id:'corridor-house',name:'Corridor house',rows:['LLL#DDDD','LLL#DDDD','LLL#DDDD','LLL#KKKK','VVV#KKKK','VVV#KKKK','VVV#RRRR','VVVVRRRR']},
 {id:'garden-house',name:'Garden house',rows:['LLLDDD**','LLLDDD**','LLLDDD**','SSSDDD**','SSSVVVVV','SSSVVVVV','KKKKVVVV','KKKKVVVV']},
 {id:'country-house',name:'Country house',rows:bands([4,'L4 D5 K3'],[1,'S3 #6 K3'],[3,'S3 #1 V4 #1 P3'],[4,'B3 #1 E4 #1 R3'])},
 {id:'garden-court',name:'Garden court',rows:bands([4,'M5 L5 S2'],[4,'V4 *4 D4'],[4,'K5 E3 R4'])},
 {id:'village-inn',name:'Village inn',rows:bands([3,'V6 K3 P3'],[2,'V6 K3 D3'],[4,'R3 G3 E3 D3'],[3,'B4 C8'])},
 {id:'grand-hotel',name:'Grand hotel',rows:bands([5,'V6 #1 D5 K4'],[1,'L4 #8 K4'],[5,'L4 #1 E6 #1 P4'],[5,'S4 M6 R6'])},
 {id:'courtyard-manor',name:'Courtyard manor',rows:bands([4,'L6 M5 S5'],[4,'D5 *6 C5'],[4,'K5 *6 R5'],[4,'P4 V7 B5'])},
 {id:'old-school',name:'Old school',rows:bands([4,'O4 L7 S5'],[4,'N5 #1 M5 #1 C4'],[4,'N5 #1 V5 #1 G4'],[4,'D8 K5 P3'])},
 {id:'blackwood-hall',name:'Blackwood Hall',rows:bands([5,'L6 S4 M6 C4'],[1,'L6 #8 R6'],[5,'D7 #1 E4 #1 R7'],[1,'K5 #10 B5'],[4,'K5 P4 V6 B5'],[4,'G5 P4 V6 O5'])},
 {id:'seaside-resort',name:'Seaside resort',rows:bands([3,'*20'],[6,'V7 D7 K6'],[5,'S5 E6 M5 P4'],[6,'R5 G5 B4 N6'])},
 {id:'observatory',name:'Observatory',rows:bands([5,'M6 L8 S6'],[5,'C5 *10 R5'],[5,'D5 V10 G5'],[5,'K7 E6 B4 P3'])},
 {id:'ravenscourt',name:'Ravenscourt Palace',rows:bands([8,'L10 D9 A11 S10'],[2,'L10 #20 S10'],[8,'M9 #2 V9 J9 #2 K9'],[2,'M9 *22 K9'],[2,'C9 *22 P9'],[8,'C9 #2 E9 H9 #2 P9'],[2,'R10 #20 G10'],[8,'R10 X9 B11 G10'])},
 {id:'grand-institute',name:'Grand Institute',rows:bands([7,'O8 L12 X9 Z11'],[7,'T10 F13 W8 U9'],[2,'T10 #20 I10'],[8,'Q9 #1 *20 #1 I9'],[2,'Q9 #22 K9'],[7,'D11 V9 H11 K9'],[7,'B8 R12 N9 Y11'])},
 {id:'riverside-lodge',name:'Riverside Lodge',rows:bands([7,'S8 L10 D12 K10'],[2,'S8 #22 K10'],[5,'B8 V14 J10 P8'],[6,'G10 *18 R12'])},
 {id:'railway-hotel',name:'Railway Hotel',rows:bands([6,'M12 Q9 F10 O9'],[6,'T10 E12 A10 N8'],[2,'T10 #22 N8'],[6,'C11 H9 X10 U10'])}
].map(b=>Object.freeze({...b,size:keyFor(b.rows[0].length,b.rows.length)}));
// Squares are always listed row by row. A board's size is a number when it is square, and
// text such as "40x20" (40 across, 20 down) when it is not.
const widthOf=cells=>cells[cells.length-1].column+1,sizeOf=cells=>keyFor(widthOf(cells),cells.length/widthOf(cells));
function cells(board){
 if(board.cells)return board.cells.map(c=>({...c}));
 return board.rows.flatMap((line,row)=>[...line].map((ch,column)=>{
  const room=ROOM[ch],open=!!room||ch==='*';
  return {row,column,floor:'GF',roomId:ch,roomName:room?room[0]:ch==='*'?'Garden':'Corridor',roomType:room?room[1]:ch==='*'?'garden':'corridor',roomColor:room?.[2]||null,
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
  return {id:saved.id+':'+key,name:used.length>1?saved.name+', '+f.name:saved.name,saved:true,size:sizeOf(list),cells:list,
   art:f.artwork?{url:f.artwork.url,image:{left:percent(a.left,0),top:percent(a.top,0),width:percent(a.width,100),height:percent(a.height,100)},grid:{x:percent(g.x,0),y:percent(g.y,0),scale:percent(g.scale,100)||100}}:null};
 });
}
root.DeductoPlayBoards=Object.freeze({list:Object.freeze(LAYOUTS),sizeOf,widthOf,cells,fromSaved,get:id=>LAYOUTS.find(b=>b.id===id)||null,version:'2.0.0'});
})(typeof self!=='undefined'?self:globalThis);
