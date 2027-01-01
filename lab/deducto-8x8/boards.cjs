'use strict';
// Test boards only. Each letter is a room; '.' is outside the building,
// '#' is a corridor (closed to people and objects), '*' is a garden (exterior,
// open to people but not a room). Same square format as the saved-board loader.
const LAYOUTS={
 'Four corners':['AAAABBBB','AAAABBBB','AAAABBBB','AAAABBBB','CCCCDDDD','CCCCDDDD','CCCCDDDD','CCCCDDDD'],
 'Five rooms':['AAABBBBB','AAABBBBB','AAABBBBB','CCCCCDDD','CCCCCDDD','EEEEEDDD','EEEEEDDD','EEEEEDDD'],
 'Six rooms':['AAABBBCC','AAABBBCC','AAABBBCC','AAABBBCC','DDDEEEFF','DDDEEEFF','DDDEEEFF','DDDEEEFF'],
 'L-shaped rooms':['AAAABBBB','AAAABBBB','AACCCCBB','AACCCCBB','DDCCCCEE','DDCCCCEE','DDDDEEEE','DDDDEEEE'],
 'Corridor house':['AAA#BBBB','AAA#BBBB','AAA#BBBB','AAA#CCCC','DDD#CCCC','DDD#CCCC','DDD#EEEE','DDDDEEEE'],
 'House with garden':['AAABBB**','AAABBB**','AAABBB**','CCCBBB**','CCCDDDDD','CCCDDDDD','EEEEDDDD','EEEEDDDD']
};
const TYPES=['library','dining-room','kitchen','living-room','study','bathroom'];
function build(name){
 const cells=[];
 LAYOUTS[name].forEach((line,row)=>{if(line.length!==8)throw Error(name);[...line].forEach((ch,column)=>{
  const room=/[A-Z]/.test(ch),open=room||ch==='*';
  cells.push({row,column,floor:'GF',roomId:ch,roomType:room?TYPES[(ch.charCodeAt(0)-65)%6]:ch==='*'?'garden':'void',
   countsAsRoom:room,characterAllowed:open,objectAllowed:open,blocked:!open});
 });});
 return cells;
}
module.exports={names:Object.keys(LAYOUTS),build};
