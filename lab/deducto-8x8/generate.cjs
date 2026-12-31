'use strict';
const path=require('node:path');globalThis.window=globalThis;
const G=path.join(__dirname,'../../public/games/deducto');
for(const f of ['assets/investigation-object-library.js','validators/character-placement.js','validators/spatial-relations.js','validators/occupancy.js','validators/investigation-solver.js','validators/investigation-truth-check.js'])require(path.join(G,f));
const boards=require('./boards.cjs'),{write,read}=require('./clues.cjs'),{deduce}=require('./deduce.cjs'),{audit}=require('./audit.cjs');
const CAST=['Arthur','Beatrice','Calvin','Daphne','Edmund','Florence','Graham','Harriet'];
const rng=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const shuffle=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const LIB=DeductoInvestigationObjects.items.filter(x=>x.image&&x.occupiable===false&&!['mystery','spy','structural'].includes(String(x.category).toLowerCase()));
// Names a player could mix up ("book" and "floor-plan book") never appear together.
const words=l=>l.toLowerCase().split(/[^a-z]+/).filter(w=>w.length>3).map(w=>w.replace(/s$/,''));
const clash=(a,b)=>a===b||words(a).some(w=>words(b).includes(w));
const VARIANTS={
 'today':['beside','straight','diagonal'],
 'today+room':['beside','straight','diagonal','same-room'],
 'plain':['beside','straight','same-room','not-same-room'],
 'plain+diagonal':['beside','straight','same-room','not-same-room','diagonal'],
 'plain+diagonal+not-beside':['beside','straight','same-room','not-same-room','diagonal','not-beside']
};
function place(boardName,seed,objectCount){
 const random=rng(seed),cells=boards.build(boardName),eligible=i=>!cells[i].blocked&&cells[i].characterAllowed;
 const count=DeductoCharacterPlacement.largest({cells,eligible,random});
 const {placements}=DeductoCharacterPlacement.find({cells,eligible,count,random});
 const spots=placements.map(p=>p.index),people=shuffle(CAST,random).slice(0,count),truth=spots;   // spots[0],[1] = culprit, victim
 const order=shuffle([...Array(count).keys()],random),names=order.map((_,k)=>people[k]),where=order.map(k=>truth[k]);
 const free=new Set(cells.map((c,i)=>i).filter(i=>cells[i].objectAllowed&&!spots.includes(i))),objects=[];
 const add=i=>{const c=cells[i],fits=shuffle(LIB,random).filter(x=>(x.room==='any'||x.room===c.roomType)&&!objects.some(o=>clash(o.label,x.name||x.label)));
  if(!fits.length)return;free.delete(i);const x=fits[0];objects.push({objectId:x.id,label:x.name||x.label,row:c.row,column:c.column,width:1,height:1,floor:'GF',roomId:c.roomId,occupiable:false});};
 // Every space gets one item, then the rest go anywhere.
 for(const r of new Set(cells.filter(c=>c.objectAllowed).map(c=>c.roomId))){const o=shuffle([...free].filter(i=>cells[i].roomId===r),random);if(o.length)add(o[0]);}
 while(objects.length<objectCount&&free.size)add(shuffle([...free],random)[0]);
 const open=cells.map((c,i)=>eligible(i)&&!objects.some(o=>o.row===c.row&&o.column===c.column));
 return {view:{cells,open,objects,people:names},where,culprit:names[order.indexOf(0)],victim:names[order.indexOf(1)]};
}
function pool(game,types){
 const {view,where}=game,set=new Set(types);
 return view.people.flatMap((n,p)=>write(n,view.cells[where[p]],view.objects,view.cells,set)).map(s=>read(s,view)).filter(c=>c.size>=2);   // never names one square
}
// One clue each, then whichever clue unlocks most, then drop what is not needed.
function choose(game,all,random){
 const {view}=game,chosen=[],left=new Set(shuffle(all,random));
 const take=c=>{chosen.push(c);left.delete(c);};
 for(let p=0;p<view.people.length;p++){const o=[...left].filter(c=>c.person===p).sort((a,b)=>Math.abs(a.size-6)-Math.abs(b.size-6));if(!o.length)return {reason:'no clue for someone'};take(o[Math.floor(random()*Math.min(4,o.length))]);}
 let now=deduce(view,chosen);
 while(!now.solved){
  let best=null;const uses=c=>chosen.filter(x=>x.type===c.type).length+3*chosen.filter(x=>x.person===c.person&&x.label===c.label).length;
  for(const c of left){const r=deduce(view,[...chosen,c]);const score=r.solved?-1:r.remaining+uses(c)*.25;if(!best||score<best.score)best={c,score,r};}
  if(!best)return {reason:'stuck'};take(best.c);now=best.r;
 }
 for(const c of shuffle(chosen,random)){const less=chosen.filter(x=>x!==c);if(less.some(x=>x.person===c.person)&&deduce(view,less).solved)chosen.splice(chosen.indexOf(c),1);}
 return {clues:chosen};
}
// The game's own corrected solver, given the squares each person's sentences allow.
function secondOpinion(view,clues){
 const excluded=[];view.people.forEach((n,p)=>view.cells.forEach((c,i)=>{if(clues.some(q=>q.person===p&&!q.allow[i]))excluded.push({personId:n,floor:'GF',row:c.row,column:c.column});}));
 return DeductoInvestigationSolver.solve({people:view.people.map(id=>({id})),cells:view.cells,clues:[],evidence:view.objects,activeFloorKey:'GF',excluded,maxSolutions:2,nodeLimit:200000});
}
function attempt(boardName,seed,objectCount,variant){
 const game=place(boardName,seed,objectCount),{view,where}=game,all=pool(game,VARIANTS[variant]);
 const uncovered=view.people.filter((_,p)=>!all.some(c=>c.person===p)).length;
 const everything=audit(view,all),ceiling=everything.length===1,logical=deduce(view,all).solved;
 const res={board:boardName,seed,objectCount,variant,people:view.people.length,uncovered,ceiling,logical,ok:false};
 if(!logical||uncovered)return res;
 const picked=choose(game,all,rng(seed+7919));if(!picked.clues)return res;
 // Final gate: re-read the printed sentences from scratch.
 const printed=picked.clues.map(c=>c.text),clues=printed.map(s=>read(s,view)),d=deduce(view,clues),answers=audit(view,clues),second=secondOpinion(view,clues);
 const truth={victimId:game.victim,culpritId:game.culprit,placements:where.map((i,p)=>({personId:view.people[p],row:view.cells[i].row,column:view.cells[i].column,floor:'GF',roomId:view.cells[i].roomId})),evidence:view.objects};
 const legal=DeductoTruthCheck.rules(truth,view.cells).valid;
 const right=d.solved&&answers.length===1&&answers[0].every((v,p)=>v===where[p])&&d.left.every((l,p)=>l[0]===where[p]);
 const agree=second.status==='UNIQUE'&&DeductoTruthCheck.check(second,truth,view.cells).matches;
 return {...res,ok:right&&legal&&agree,disagree:!(right&&legal&&agree),clues:clues.length,level:d.level,types:clues.reduce((o,c)=>(o[c.type]=(o[c.type]||0)+1,o),{}),printed,game};
}
module.exports={attempt,place,pool,VARIANTS,boards,rng,shuffle,secondOpinion,clash};
if(require.main===module){
 const [variant,objects='12',n='60']=process.argv.slice(2),t=Date.now(),rows=[];
 for(const b of boards.names)for(let s=1;s<=+n;s++)rows.push(attempt(b,s*101,+objects,variant));
 const pc=f=>Math.round(1000*rows.filter(f).length/rows.length)/10+'%',ok=rows.filter(r=>r.ok),q=(a,p)=>a.sort((x,y)=>x-y)[Math.floor(p*(a.length-1))];
 const sum={};ok.forEach(r=>Object.entries(r.types).forEach(([k,v])=>sum[k]=(sum[k]||0)+v));
 console.log(JSON.stringify({variant,objects:+objects,tried:rows.length,someoneHasNoClue:pc(r=>r.uncovered),oneAnswerUsingEveryClue:pc(r=>r.ceiling&&!r.uncovered),noGuessing:pc(r=>r.logical&&!r.uncovered),passed:pc(r=>r.ok),checkersDisagree:rows.filter(r=>r.disagree).length,
  cast:[...new Set(rows.map(r=>r.board+':'+r.people))].join(' '),clues:ok.length?[q(ok.map(r=>r.clues),0),q(ok.map(r=>r.clues),.5),q(ok.map(r=>r.clues),1)]:null,levels:[1,2,3,4].map(l=>ok.filter(r=>r.level===l).length),types:sum,
  byBoard:Object.fromEntries(boards.names.map(b=>[b,rows.filter(r=>r.board===b&&r.ok).length+'/'+n])),msEach:Math.round((Date.now()-t)/rows.length)}));
}
