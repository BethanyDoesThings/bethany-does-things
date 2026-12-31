'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {place,pool,VARIANTS,boards,rng,shuffle,secondOpinion,attempt}=require('./generate.cjs'),{deduce}=require('./deduce.cjs'),{audit}=require('./audit.cjs'),{read,write}=require('./clues.cjs');
const every=VARIANTS['plain+diagonal+not-beside'];
test('the deducer never removes a real answer, and both checkers agree',()=>{
 let unique=0,several=0,solved=0,rules=new Set();
 for(let s=1;s<=360;s++){
  const g=place(boards.names[s%6],s*37,s%2?20:12),r=rng(s),all=shuffle(pool(g,s%3?every:VARIANTS.plain),r),clues=s%3?[]:all.filter(()=>r()<.8);
  if(s%3)for(let p=0;p<g.view.people.length;p++)clues.push(...all.filter(c=>c.person===p&&c.size<16).slice(0,s%2?99:1+Math.floor(r()*3)));
  const answers=audit(g.view,clues,1000);if(answers.length===1000)continue;
  assert.ok(answers.some(a=>a.every((v,i)=>v===g.where[i])),'the truth must always be an answer');
  const d=deduce(g.view,clues);d.steps.forEach(x=>rules.add(x.why));
  for(const a of answers)a.forEach((v,p)=>assert.ok(d.left[p].includes(v),'removed a real answer'));
  if(d.solved){solved++;assert.equal(answers.length,1);}
  const o=secondOpinion(g.view,clues);assert.equal(o.status,answers.length===1?'UNIQUE':'MULTIPLE');
  answers.length===1?unique++:several++;
 }
 console.log({unique,several,solved,rules:[...rules]});assert.ok(unique>10&&several>10&&solved>10);
});
test('sentences mean the same as the game\'s own geometry',()=>{
 for(let s=1;s<=60;s++){const {view}=place(boards.names[s%6],s,12),sp=DeductoSpatial.create(view.cells);
  for(const o of view.objects)for(const d of ['north','south','east','west','northeast','southeast','southwest','northwest']){
   const text=`Arthur was ${d.length>5?'diagonally':'directly'} ${d} of the ${o.label.toLowerCase()}, in the same room.`;
   const c=read(text,{...view,people:['Arthur']});view.cells.forEach((x,i)=>{if(view.open[i])assert.equal(c.allow[i],sp.holds(d,x,o),text);});}}
});
test('a repeated item name is read as any item with that name',()=>{
 const {view}=place('Four corners',5,12),two={...view,objects:[{...view.objects[0],label:'Lamp'},{...view.objects[1],label:'Lamp'}],people:['Arthur']};
 const c=read('Arthur was in the same room as the lamp.',two);
 assert.deepEqual(new Set(view.cells.filter((x,i)=>c.allow[i]).map(x=>x.roomId)),new Set(two.objects.map(o=>o.roomId)));
});
test('no clue names one square, and the same seed gives the same puzzle',()=>{
 for(let s=1;s<=40;s++){const g=place(boards.names[s%6],s,12);assert.ok(pool(g,every).every(c=>c.size>=2));}
 assert.deepEqual(attempt('Five rooms',303,16,'plain+diagonal').printed,attempt('Five rooms',303,16,'plain+diagonal').printed);
});
test('the "exactly one room holds two" steps never remove a real answer',()=>{
 const rules=new Set();let checked=0;
 for(let s=1;s<=130;s++){
  const a=attempt(boards.names[s%6],s*1009,16,'plain');if(!a.ok)continue;
  const {view}=a.game,all=a.printed.map(t=>read(t,view));
  for(let skip=-1;skip<all.length;skip++){
   const clues=all.filter((_,i)=>i!==skip),answers=audit(view,clues,1000);if(answers.length===1000)continue;
   const d=deduce(view,clues);d.steps.forEach(x=>rules.add(x.why));checked++;
   for(const w of answers)w.forEach((v,p)=>assert.ok(d.left[p].includes(v),'removed a real answer'));
   if(d.solved)assert.equal(answers.length,1);
  }}
 console.log({checked,rules:[...rules]});
 for(const why of ['no second pair','this must be the pair room'])assert.ok(rules.has(why),'never exercised: '+why);
});
