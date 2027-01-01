'use strict';
// Clues exist only as sentences. write() makes a sentence from the true
// arrangement; read() works out what a sentence allows using ONLY the sentence and
// what is printed on the board. Nothing hidden travels with a clue.
const DIR={north:[-1,0],south:[1,0],east:[0,1],west:[0,-1]};
const DIAG={northeast:[-1,1],southeast:[1,1],southwest:[1,-1],northwest:[-1,-1]};
const FORMS=[
 {type:'same-room',re:/^(.+) was in the same room as the (.+)\.$/},
 {type:'not-same-room',re:/^(.+) was not in the same room as the (.+)\.$/},
 {type:'not-beside',re:/^(.+) was not beside the (.+)\.$/},
 {type:'beside',re:/^(.+) was beside the (.+)\.$/},
 {type:'straight',re:/^(.+) was directly (north|south|east|west) of the (.+), in the same room\.$/},
 {type:'diagonal',re:/^(.+) was diagonally (northeast|southeast|southwest|northwest) of the (.+), in the same room\.$/}
];
const at=(cells,r,c)=>r<0||c<0||r>7||c>7?null:cells[r*8+c];
// Does a person on cell p stand in this relationship to an object on cell o?
function holds(type,dir,p,o,cells){
 const same=p.roomId===o.roomId,dr=p.row-o.row,dc=p.column-o.column;
 if(type==='same-room')return same;
 if(type==='not-same-room')return !same;
 if(type==='beside')return same&&Math.abs(dr)+Math.abs(dc)===1;
 if(type==='not-beside')return !(same&&Math.abs(dr)+Math.abs(dc)===1);
 if(type==='straight'){const[a,b]=DIR[dir];return same&&(a?dc===0&&dr*a>0:dr===0&&dc*b>0);}
 const[a,b]=DIAG[dir];if(!same||Math.abs(dr)!==Math.abs(dc)||dr*a<=0||dc*b<=0)return false;
 for(let k=1;k<Math.abs(dr);k++)if(at(cells,o.row+a*k,o.column+b*k).roomId!==o.roomId)return false;   // line stays in the room
 return true;
}
// All true sentences about one person, for the clue types allowed.
function write(name,cell,objects,cells,types){
 const out=[];
 for(const o of objects){
  const oc=at(cells,o.row,o.column),label=o.label.toLowerCase();
  if(types.has('same-room')&&holds('same-room',0,cell,oc,cells))out.push(`${name} was in the same room as the ${label}.`);
  if(types.has('not-same-room')&&holds('not-same-room',0,cell,oc,cells))out.push(`${name} was not in the same room as the ${label}.`);
  if(types.has('beside')&&holds('beside',0,cell,oc,cells))out.push(`${name} was beside the ${label}.`);
  if(types.has('not-beside')&&holds('not-beside',0,cell,oc,cells))out.push(`${name} was not beside the ${label}.`);
  if(types.has('straight'))for(const d in DIR)if(holds('straight',d,cell,oc,cells))out.push(`${name} was directly ${d} of the ${label}, in the same room.`);
  if(types.has('diagonal'))for(const d in DIAG)if(holds('diagonal',d,cell,oc,cells))out.push(`${name} was diagonally ${d} of the ${label}, in the same room.`);
 }
 return out;
}
// view = {cells, open[64], objects:[{label,row,column}], people:[name]}: what a player sees.
function read(sentence,view){
 for(const f of FORMS){
  const m=sentence.match(f.re);if(!m)continue;
  const dir=m.length===4?m[2]:null,label=m[m.length-1],person=view.people.indexOf(m[1]);
  if(person<0)continue;
  const named=view.objects.filter(o=>o.label.toLowerCase()===label);
  if(!named.length)throw Error('Clue names something not on the board: '+sentence);
  // A repeated name means "any one of them" ("none of them" for "not" clues).
  const allow=view.cells.map((c,i)=>{if(!view.open[i])return false;const t=named.map(o=>holds(f.type,dir,c,at(view.cells,o.row,o.column),view.cells));return f.type.startsWith('not-')?t.every(Boolean):t.some(Boolean);});
  return {type:f.type,person,label,allow,size:allow.filter(Boolean).length,text:sentence};
 }
 throw Error('Unreadable clue: '+sentence);
}
module.exports={write,read,holds};
