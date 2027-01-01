'use strict';
// Independent check: tries every arrangement. Shares no code with deduce.cjs.
function audit(view,clues,limit=2){
 const n=view.people.length;
 const options=view.people.map((_,p)=>{const o=[];for(let i=0;i<64;i++)if(view.open[i]&&clues.every(c=>c.person!==p||c.allow[i]))o.push(i);return o;});
 const order=[...options.keys()].sort((a,b)=>options[a].length-options[b].length),spot=Array(n),found=[];
 (function go(k,rows,cols){
  if(found.length>=limit)return;
  if(k===n){const count={};for(const i of spot){const c=view.cells[i];if(c.countsAsRoom)count[c.roomId]=(count[c.roomId]||0)+1;}
   if(Object.values(count).filter(v=>v===2).length===1)found.push(spot.slice());return;}
  const p=order[k];for(const i of options[p]){const r=1<<(i>>3),c=1<<(i&7);if(rows&r||cols&c)continue;spot[p]=i;go(k+1,rows|r,cols|c);}
 })(0,0,0);
 return found;
}
module.exports={audit};
