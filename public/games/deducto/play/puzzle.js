(function(root){'use strict';
// Makes a finished 8 x 8 case. A clue is only ever a sentence: read() works out what
// it allows using the sentence and what is printed on the board, and every check
// below uses read(). There are no diagonal clues.
const SIZE=8,SQUARES=64;
const DIR={north:[-1,0],south:[1,0],east:[0,1],west:[0,-1]};
const FORMS=[
 {type:'same-room',re:/^(.+) was in the same room as the (.+)\.$/},
 {type:'not-same-room',re:/^(.+) was not in the same room as the (.+)\.$/},
 {type:'beside',re:/^(.+) was beside the (.+)\.$/},
 {type:'straight',re:/^(.+) was directly (north|south|east|west) of the (.+), in the same room\.$/}
];
function holds(type,dir,p,o){
 const same=p.roomId===o.roomId,dr=p.row-o.row,dc=p.column-o.column;
 if(type==='same-room')return same;
 if(type==='not-same-room')return !same;
 if(type==='beside')return same&&Math.abs(dr)+Math.abs(dc)===1;
 const [a,b]=DIR[dir];return same&&(a?dc===0&&dr*a>0:dr===0&&dc*b>0);
}
const cellOf=(view,o)=>view.cells[o.row*SIZE+o.column];
// Every true sentence about one person.
function write(name,cell,view){
 return view.objects.flatMap(o=>{
  const oc=cellOf(view,o),label=o.label.toLowerCase(),out=[];
  out.push(holds('same-room',null,cell,oc)?`${name} was in the same room as the ${label}.`:`${name} was not in the same room as the ${label}.`);
  if(holds('beside',null,cell,oc))out.push(`${name} was beside the ${label}.`);
  for(const d in DIR)if(holds('straight',d,cell,oc))out.push(`${name} was directly ${d} of the ${label}, in the same room.`);
  return out;
 });
}
// view = {cells, open, objects, people:[first name]}: only what the player can see.
function read(text,view){
 for(const f of FORMS){
  const m=text.match(f.re),person=m?view.people.indexOf(m[1]):-1;if(person<0)continue;
  const label=m[m.length-1],dir=m.length===4?m[2]:null,named=view.objects.filter(o=>o.label.toLowerCase()===label);
  if(named.length!==1)throw new Error('A clue must name exactly one item on the board: '+text);
  const target=cellOf(view,named[0]),allow=view.cells.map((c,i)=>view.open[i]&&holds(f.type,dir,c,target));
  return {text,type:f.type,person,label,allow,size:allow.filter(Boolean).length};
 }
 throw new Error('Unreadable clue: '+text);
}

// Solves by named rules only, never by guessing. Levels:
// 1 one clue or a crossed-off line, 2 only one person fits a line,
// 3 people sharing the same few lines, 4 the "one room holds exactly two" rule.
function groups(list,k,start=0,cur=[],out=[]){
 if(cur.length===k){out.push(cur.slice());return out;}
 for(let i=start;i<list.length;i++){cur.push(list[i]);groups(list,k,i+1,cur,out);cur.pop();}
 return out;
}
function deduce(view,clues){
 const n=view.people.length,d=Array.from({length:n},()=>view.open.slice()),all=[...Array(n).keys()],order=[];let level=0,dead=false;
 const list=p=>{const o=[];for(let i=0;i<SQUARES;i++)if(d[p][i])o.push(i);return o;};
 const drop=(p,test,lv)=>{let k=0;for(let i=0;i<SQUARES;i++)if(d[p][i]&&test(i)){d[p][i]=false;k++;}
  if(k){level=Math.max(level,lv);if(!order.includes(p)&&d[p].filter(Boolean).length===1)order.push(p);}return k>0;};
 for(const c of clues)drop(c.person,i=>!c.allow[i],1);
 const axes=[i=>i>>3,i=>i&7],lines=axes.map(ax=>new Set(view.open.flatMap((v,i)=>v?[ax(i)]:[])));
 const roomOf=view.cells.map(c=>c.countsAsRoom?c.roomId:null),rooms=[...new Set(roomOf.filter(r=>r!==null))];
 function step(){
  for(const p of all){const l=list(p);if(!l.length){dead=true;return false;}
   if(l.length===1)for(const q of all)if(q!==p&&drop(q,i=>i>>3===l[0]>>3||(i&7)===(l[0]&7),1))return true;}
  for(let a=0;a<2;a++)if(lines[a].size===n)for(const line of lines[a]){
   const who=all.filter(p=>d[p].some((v,i)=>v&&axes[a](i)===line));if(!who.length){dead=true;return false;}
   if(who.length===1&&drop(who[0],i=>axes[a](i)!==line,2))return true;}
  for(let k=2;k<=3;k++)for(let a=0;a<2;a++){
   const spread=all.map(p=>new Set(list(p).map(axes[a]))),small=all.filter(p=>spread[p].size<=k&&list(p).length>1);
   for(const g of groups(small,k)){const u=new Set(g.flatMap(p=>[...spread[p]]));if(u.size<k){dead=true;return false;}
    if(u.size===k)for(const q of all)if(!g.includes(q)&&drop(q,i=>u.has(axes[a](i)),3))return true;}}
  const info=rooms.map(r=>{const can=all.filter(p=>d[p].some((v,i)=>v&&roomOf[i]===r)),must=can.filter(p=>list(p).every(i=>roomOf[i]===r));return {r,lo:must.length,hi:can.length,maybe:can.filter(p=>!must.includes(p))};});
  const pair=info.filter(x=>x.lo===2&&x.hi===2),possible=info.filter(x=>x.lo<=2&&x.hi>=2);
  if(pair.length>1||!possible.length){dead=true;return false;}
  if(pair.length){for(const x of info)if(x!==pair[0]){
    if(x.lo===1&&x.hi===2&&drop(x.maybe[0],i=>roomOf[i]===x.r,4))return true;
    if(x.lo===2&&x.hi===3&&drop(x.maybe[0],i=>roomOf[i]!==x.r,4))return true;}}
  else if(possible.length===1){const x=possible[0];
   if(x.lo===2)for(const p of x.maybe)if(drop(p,i=>roomOf[i]===x.r,4))return true;
   if(x.hi===2)for(const p of x.maybe)if(drop(p,i=>roomOf[i]!==x.r,4))return true;}
  return false;
 }
 while(step());
 const left=all.map(list);
 return {solved:!dead&&left.every(l=>l.length===1),left,level,order,remaining:left.reduce((s,l)=>s+l.length,0)};
}
// Independent check: tries every arrangement. Shares no logic with deduce().
function answers(view,clues,limit=2){
 const n=view.people.length,found=[],spot=Array(n);
 const options=view.people.map((_,p)=>{const o=[];for(let i=0;i<SQUARES;i++)if(view.open[i]&&clues.every(c=>c.person!==p||c.allow[i]))o.push(i);return o;});
 const order=[...options.keys()].sort((a,b)=>options[a].length-options[b].length);
 (function go(k,rows,cols){
  if(found.length>=limit)return;
  if(k===n){const count={};for(const i of spot){const c=view.cells[i];if(c.countsAsRoom)count[c.roomId]=(count[c.roomId]||0)+1;}
   if(Object.values(count).filter(v=>v===2).length===1)found.push(spot.slice());return;}
  const p=order[k];for(const i of options[p]){const r=1<<(i>>3),c=1<<(i&7);if(rows&r||cols&c)continue;spot[p]=i;go(k+1,rows|r,cols|c);}
 })(0,0,0);
 return found;
}

function randomFrom(seed){return ()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const shuffle=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
// Names a player could mix up, such as "book" and "stack of books", never share a board.
const words=l=>l.toLowerCase().split(/[^a-z]+/).filter(w=>w.length>3).map(w=>w.replace(/s$/,''));
const alike=(a,b)=>a===b||words(a).some(w=>words(b).includes(w));

function cast(count,random){
 const portraits={getRandomSet:(n,{random:r})=>shuffle(['female','male'].flatMap(gender=>Array.from({length:25},(_,i)=>({id:gender+'-'+i,gender}))),r).slice(0,n)};
 for(;;){
  const set=root.DeductoCharacterProfiles.generateSet(count,portraits,{random}),first=set.map(p=>p.name.split(' ')[0]);
  if(new Set(first).size===count)return set.map((p,i)=>({id:'p'+i,first:first[i],name:p.name,occupation:p.occupation,gender:p.gender,portrait:Number(p.spriteId.split('-')[1])}));
 }
}
function arrange(board,random,most){
 const Place=root.DeductoCharacterPlacement,cells=root.DeductoPlayBoards.cells(board),standable=i=>!cells[i].blocked&&cells[i].characterAllowed;
 const itemCount=Math.min(most,Math.ceil(cells.filter(c=>c.objectAllowed).length*.28)),count=Place.largest({cells,eligible:standable,random}),found=Place.find({cells,eligible:standable,count,random}).placements;
 if(!found)return null;
 // find() lists the culprit and victim first; the cards must not.
 const order=shuffle([...found.keys()],random),where=order.map(k=>found[k].index),people=cast(count,random),objects=[];
 const library=root.DeductoInvestigationObjects.items.filter(x=>x.image&&x.occupiable===false&&(x.footprint||'1x1')==='1x1'&&!['mystery','spy','structural'].includes(String(x.category).toLowerCase()));
 const free=new Set(cells.flatMap((c,i)=>c.objectAllowed&&!where.includes(i)?[i]:[]));
 const add=i=>{const c=cells[i],fit=shuffle(library,random).find(x=>(x.room==='any'||x.room===c.roomType)&&!objects.some(o=>alike(o.label,x.name)));free.delete(i);
  if(fit)objects.push({objectId:fit.id,label:fit.name,row:c.row,column:c.column,width:1,height:1,floor:'GF',roomId:c.roomId,occupiable:false});};
 for(const r of new Set([...free].map(i=>cells[i].roomId)))add(shuffle([...free].filter(i=>cells[i].roomId===r),random)[0]);
 while(objects.length<itemCount&&free.size)add(shuffle([...free],random)[0]);
 const open=cells.map((c,i)=>standable(i)&&!objects.some(o=>o.row===c.row&&o.column===c.column));
 return {view:{cells,open,objects,people:people.map(p=>p.first)},people,where,culprit:order.indexOf(0),victim:order.indexOf(1)};
}
const candidates=a=>a.view.people.flatMap((n,p)=>write(n,a.view.cells[a.where[p]],a.view)).map(t=>read(t,a.view)).filter(c=>c.size>=2);   // no clue names one square

// A clue each, then whichever clue unlocks most, then drop what is not needed.
function choose(a,pool,random,extra){
 const {view}=a,chosen=[],left=new Set(shuffle(pool,random)),take=c=>{chosen.push(c);left.delete(c);};
 for(let p=0;p<view.people.length;p++){
  const o=[...left].filter(c=>c.person===p).sort((x,y)=>Math.abs(x.size-6)-Math.abs(y.size-6));
  if(!o.length)return null;take(o[Math.floor(random()*Math.min(4,o.length))]);
 }
 const repeats=c=>chosen.filter(x=>x.type===c.type).length*.25+(chosen.some(x=>x.person===c.person&&x.label===c.label)?1:0);
 for(let now=deduce(view,chosen);!now.solved;){
  let best=null;for(const c of left){const r=deduce(view,[...chosen,c]),score=r.solved?-1:r.remaining+repeats(c);if(!best||score<best.score)best={c,r,score};}
  if(!best)return null;take(best.c);now=best.r;
 }
 for(const c of shuffle(chosen,random)){const less=chosen.filter(x=>x!==c);if(less.some(x=>x.person===c.person)&&deduce(view,less).solved){chosen.splice(chosen.indexOf(c),1);left.add(c);}}
 for(let k=0;k<extra;k++){const o=[...left].filter(c=>c.type!=='not-same-room'&&!chosen.some(x=>x.person===c.person&&x.label===c.label));if(o.length)take(o[0]);}
 return shuffle(chosen,random);
}
// The last gate. Reads the finished sentences again from nothing, and the step solver,
// the full search, the existing game solver and the existing rule check must agree.
function approve(c){
 const view={cells:c.cells,open:c.open,objects:c.objects,people:c.people.map(p=>p.first)},clues=c.clues.map(q=>read(q.text,view));
 const d=deduce(view,clues),every=answers(view,clues),right=l=>l.every((v,p)=>v===c.where[p]);
 if(!d.solved||!right(d.left.map(l=>l[0]))||every.length!==1||!right(every[0]))return false;
 const excluded=[];clues.forEach(q=>q.allow.forEach((ok,i)=>{if(!ok)excluded.push({personId:c.people[q.person].id,floor:'GF',row:i>>3,column:i&7});}));
 const second=root.DeductoInvestigationSolver.solve({people:c.people.map(({id})=>({id})),cells:c.cells,clues:[],evidence:c.objects,activeFloorKey:'GF',excluded,maxSolutions:2,nodeLimit:200000});
 const truth={culpritId:c.people[c.culprit].id,victimId:c.people[c.victim].id,evidence:c.objects,placements:c.where.map((i,p)=>({personId:c.people[p].id,row:i>>3,column:i&7,floor:'GF',roomId:c.cells[i].roomId}))};
 return second.status==='UNIQUE'&&root.DeductoTruthCheck.check(second,truth,c.cells).matches;
}
const DIFFICULTY=Object.freeze({
 easy:{label:'Easy',extra:3,fits:l=>l<=2,hints:1},
 standard:{label:'Standard',extra:0,fits:l=>l<=2,hints:2},
 hard:{label:'Hard',extra:0,fits:l=>l>=3,hints:3}
});
// Tries one board for a while, then another. Returns an approved case or null.
// choices: the boards to pick from, when they are not the starter boards.
function make({difficulty='standard',seed,choices=null,boardId=null,avoid=null,items=16,perBoard=40}){
 const kind=DIFFICULTY[difficulty],random=randomFrom(seed),Boards=root.DeductoPlayBoards;let tries=0;
 let boards=shuffle(choices||(boardId?[Boards.get(boardId)]:Boards.list.slice()),random);
 if(!boardId&&boards.length>1&&boards[0].id===avoid)boards.push(boards.shift());
 for(let round=0;round<3;round++)for(const board of boards)for(let k=0;k<perBoard;k++){
  tries++;const a=arrange(board,random,items);if(!a)continue;
  const pool=candidates(a);if(!deduce(a.view,pool).solved)continue;
  const picked=choose(a,pool,random,kind.extra);if(!picked)continue;
  const d=deduce(a.view,picked);if(!kind.fits(d.level))continue;
  const c={version:1,seed,difficulty,level:d.level,tries,boardId:board.id,boardName:board.name,...(board.saved?{saved:true,art:board.art}:{}),cells:a.view.cells,open:a.view.open,objects:a.view.objects,people:a.people,
   where:a.where,culprit:a.culprit,victim:a.victim,order:d.order,clues:picked.map(q=>({text:q.text,person:q.person,item:a.view.objects.findIndex(o=>o.label.toLowerCase()===q.label)}))};
  if(approve(c))return c;
 }
 return null;
}
root.DeductoPlayPuzzle=Object.freeze({make,approve,read,deduce,answers,alike,DIFFICULTY,version:'1.0.0'});
})(typeof self!=='undefined'?self:globalThis);
