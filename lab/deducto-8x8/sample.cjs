'use strict';
// Prints one passing puzzle: node sample.cjs <board name> <first seed>
const {attempt}=require('./generate.cjs');
const [name='L-shaped rooms',seed='1',variant='plain',objects='16']=process.argv.slice(2);let r,s=+seed;do r=attempt(name,s++,+objects,variant);while(!r.ok);
const {view,where}=r.game;console.log({name,seed:s-1,level:r.level,people:view.people.join(', ')});
for(let y=0;y<8;y++)console.log(view.cells.slice(y*8,y*8+8).map((c,x)=>(c.roomId+' '+(view.objects.find(o=>o.row===y&&o.column===x)?.label||'')).padEnd(24)).join('|'));
r.printed.sort().forEach((t,i)=>console.log(i+1+'. '+t));
console.log('Answer:',view.people.map((n,p)=>n+' '+'ABCDEFGH'[where[p]&7]+((where[p]>>3)+1)).join(', '),'| culprit',r.game.culprit,'| victim',r.game.victim);
