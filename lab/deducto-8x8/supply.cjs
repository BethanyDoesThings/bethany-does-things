'use strict';
// "Ask for a puzzle": keep trying new placements until one passes. Also re-reads
// each passing puzzle the way a player might who takes "diagonally" loosely.
const {attempt,boards}=require('./generate.cjs'),{audit}=require('./audit.cjs'),{read}=require('./clues.cjs');
const [variant,objects,board,want='25']=process.argv.slice(2),tries=[],ms=[],seen=new Set();let failed=0,loose=0,withDiagonal=0,levels=[0,0,0,0];
for(let k=0;k<+want;k++){const t=Date.now();let r,i=0;do{r=attempt(boards.names[board],1e6*(k+1)+i,+objects,variant);i++;}while(!r.ok&&i<200);
 if(!r.ok){failed++;continue;}tries.push(i);ms.push(Date.now()-t);seen.add(r.printed.join());levels[r.level-1]++;
 if(r.types.diagonal){withDiagonal++;const {view}=r.game,sg={northeast:[-1,1],southeast:[1,1],southwest:[1,-1],northwest:[-1,-1]};
  const cl=r.printed.map(s=>{const c=read(s,view);if(c.type!=='diagonal')return c;const d=sg[s.match(/diagonally (\w+)/)[1]],o=view.objects.find(o=>o.label.toLowerCase()===c.label);return{...c,allow:view.cells.map((x,j)=>view.open[j]&&x.roomId===o.roomId&&(x.row-o.row)*d[0]>0&&(x.column-o.column)*d[1]>0)};});
  if(audit(view,cl).length===1)loose++;}}
const s=a=>a.sort((x,y)=>x-y);s(tries);s(ms);
console.log([boards.names[board],objects+' items','made '+tries.length+'/'+want,'different '+seen.size,'tries median '+tries[tries.length>>1]+' max '+tries.at(-1),'ms median '+ms[ms.length>>1]+' max '+ms.at(-1),'levels '+levels,'diagonal puzzles still unique if read loosely '+loose+'/'+withDiagonal].join(' | '));
