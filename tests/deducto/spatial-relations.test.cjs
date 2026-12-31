'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const context={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../public/games/deducto/validators/spatial-relations.js'),'utf8'),context);
const Spatial=context.window.DeductoSpatial,DIRECTIONS=['northeast','southeast','southwest','northwest'];

// A board drawn as strings, one letter per square naming its room. '.' is a gap.
function board(rows,extra={}){
 const cells=[];
 rows.forEach((line,row)=>[...line].forEach((letter,column)=>{if(letter!=='.')cells.push({row,column,floor:'GF',roomId:letter,...extra[row+','+column]});}));
 return cells;
}
const open=size=>board(Array.from({length:size},()=>'A'.repeat(size)));
const at=(cells,row,column)=>cells.find(c=>c.row===row&&c.column===column);
const found=(cells,target,name)=>{const s=Spatial.create(cells);return cells.filter(c=>s.holds(name,c,target)).map(c=>c.row+','+c.column).sort();};
const list=(...squares)=>squares.sort();
const footprint=(...squares)=>({floor:'GF',footprint:squares.map(([row,column])=>({row,column}))});

test('each diagonal direction is an exact line at any distance',()=>{
 const cells=open(9),target={row:4,column:4,roomId:'A',floor:'GF'};
 const expected={northeast:[[3,5],[2,6],[1,7],[0,8]],southeast:[[5,5],[6,6],[7,7],[8,8]],southwest:[[5,3],[6,2],[7,1],[8,0]],northwest:[[3,3],[2,2],[1,1],[0,0]]};
 for(const name of DIRECTIONS)assert.deepEqual(found(cells,target,name),list(...expected[name].map(String)),name);
});
test('one square off the line is not diagonal',()=>{
 const cells=open(9),target={row:4,column:4,roomId:'A',floor:'GF'},s=Spatial.create(cells);
 for(const [row,column] of [[2,7],[1,6],[6,8],[7,5],[3,7]])assert.equal(s.relation(at(cells,row,column),target),'not-related');
});
test('diagonally adjacent is one step only, never edge contact or distance two',()=>{
 const cells=open(9),target={row:4,column:4,roomId:'A',floor:'GF'},s=Spatial.create(cells);
 assert.deepEqual(found(cells,target,'diagonally-adjacent'),list('3,3','3,5','5,3','5,5'));
 assert.equal(s.holds('diagonally-adjacent',at(cells,2,6),target),false);
 assert.equal(s.holds('northeast',at(cells,2,6),target),true);
 assert.equal(s.holds('diagonally-adjacent',at(cells,3,4),target),false);
});
test('a wide footprint gives a diagonal from any of its squares',()=>{
 const cells=open(8),target={row:4,column:2,width:3,height:1,roomId:'A',floor:'GF'};
 // North-east means right of columns 2-4 and on a line from any footprint square.
 assert.deepEqual(found(cells,target,'northeast'),list('0,6','0,7','1,5','1,6','1,7','2,5','2,6','3,5'));
 assert.equal(Spatial.create(cells).relation(at(cells,2,3),target),'north');
});
test('a tall footprint gives a diagonal from any of its squares',()=>{
 const cells=open(8),target={row:2,column:2,width:1,height:3,roomId:'A',floor:'GF'};
 assert.deepEqual(found(cells,target,'southeast'),list('5,3','5,4','5,5','6,4','6,5','6,6','7,5','7,6','7,7'));
 assert.equal(Spatial.create(cells).relation(at(cells,3,5),target),'east');
});
test('an irregular footprint uses its mapped squares, not the surrounding rectangle',()=>{
 const cells=open(8),L=footprint([3,1],[4,1],[5,1],[5,2],[5,3]),s=Spatial.create(cells);
 // North-east: right of column 3, above row 3, on a line from a mapped square.
 assert.equal(s.relation(at(cells,0,4),L),'northeast'); // from 3,1
 assert.equal(s.relation(at(cells,2,6),L),'northeast'); // from 5,3
 assert.equal(s.relation(at(cells,2,4),L),'northeast'); // from 4,2 is unmapped, continues to 5,1
 assert.equal(s.relation(at(cells,2,7),L),'not-related'); // no mapped square on that line
 // The notch lies inside the rows and columns the shape spans.
 assert.equal(s.relation(at(cells,3,2),L),'next-to');
 assert.equal(s.holds('diagonally-adjacent',at(cells,4,2),L),false);
 assert.equal(s.holds('diagonally-adjacent',at(cells,6,4),L),true);
});
test('a diagonal cannot cross into another room',()=>{
 const cells=board(['BBBB','BBBB','AAAA','AAAA']),target={row:3,column:0,floor:'GF'},s=Spatial.create(cells);
 assert.equal(s.relation(at(cells,2,1),target),'northeast');
 assert.equal(s.relation(at(cells,1,2),target),'not-related');
});
test('a path that leaves an irregular room and returns is rejected',()=>{
 const cells=board(['AAAA','AABA','AAAA','AAAA']),target={row:3,column:0,floor:'GF',roomId:'A'},s=Spatial.create(cells);
 assert.equal(s.relation(at(cells,2,1),target),'northeast');
 assert.equal(s.relation(at(cells,0,3),target),'not-related');
});
test('a gap in the board also breaks the path',()=>{
 const cells=board(['AAAA','AA.A','AAAA','AAAA']);
 assert.equal(Spatial.create(cells).relation(at(cells,0,3),{row:3,column:0,floor:'GF'}),'not-related');
});
test('furniture and unplayable squares in the same room do not block',()=>{
 const cells=board(['AAAA','AAAA','AAAA','AAAA'],{'2,1':{blocked:true},'1,2':{characterAllowed:false}});
 assert.equal(Spatial.create(cells).relation(at(cells,0,3),{row:3,column:0,floor:'GF',roomId:'A'}),'northeast');
});
test('a feature with no assigned room must still be reached inside the room',()=>{
 const cells=board(['AAAB','AAAB','AAAB','AAAB']),s=Spatial.create(cells);
 assert.equal(s.relation(at(cells,0,2),footprint([2,0])),'northeast');
 assert.equal(s.relation(at(cells,0,2),footprint([2,3],[3,3])),'not-related');
 assert.equal(s.relation(at(cells,0,2),footprint([1,3])),'not-related');
});
test('another floor is never related',()=>{
 const cells=open(4).concat(open(4).map(c=>({...c,floor:'UF'}))),s=Spatial.create(cells);
 assert.equal(s.relation(cells.find(c=>c.floor==='UF'&&c.row===0&&c.column===3),{row:3,column:0,floor:'GF',roomId:'A'}),'outside-room');
});
test('straight directions and next-to are unchanged',()=>{
 const cells=open(7),target={row:3,column:3,roomId:'A',floor:'GF'},s=Spatial.create(cells);
 assert.equal(s.relation(at(cells,0,3),target),'north');
 assert.equal(s.relation(at(cells,6,3),target),'south');
 assert.equal(s.relation(at(cells,3,6),target),'east');
 assert.equal(s.relation(at(cells,3,0),target),'west');
 assert.equal(s.relation(at(cells,3,3),target),'not-related');
});
