(function(root){'use strict';
// Makes a finished case on a board from 8 x 8 to 40 x 40, or 40 across by 20 down. A clue is only ever a sentence: read() works out what
// it allows using the sentence and what is printed on the board. "Right next to" and "directly"
// always mean in the same room, which How to play tells the player. Every check
// below uses read(). There are no diagonal clues.
// How many squares across and down. On a long board there is one person for each row, so
// some columns stay empty and only the rows can be used to say "someone must be here".
const sizeOf=cells=>cells[cells.length-1].column+1,rowsOf=cells=>cells.length/sizeOf(cells);
const DIR={north:[-1,0],south:[1,0],east:[0,1],west:[0,-1]};
const FORMS=[
 {type:'same-room',re:/^(.+) was in the same room as the (.+)\.$/},
 // No longer written, but puzzles saved earlier may still have one.
 {type:'not-same-room',re:/^(.+) was not in the same room as the (.+)\.$/},
 // "Beside" was easy to read as "somewhere to the side of". Puzzles saved earlier still say it.
 {type:'beside',re:/^(.+) was (?:right next to|beside) the (.+)\.$/},
 {type:'straight',re:/^(.+) was directly (north|south|east|west) of the (.+)\.$/}
];
function holds(type,dir,p,o){
 const same=p.roomId===o.roomId,dr=p.row-o.row,dc=p.column-o.column;
 if(type==='same-room')return same;
 if(type==='not-same-room')return !same;
 if(type==='beside')return same&&Math.abs(dr)+Math.abs(dc)===1;
 const [a,b]=DIR[dir];return same&&(a?dc===0&&dr*a>0:dr===0&&dc*b>0);
}
const cellOf=(view,o)=>view.cells[o.row*sizeOf(view.cells)+o.column];
// Boards 40 across need more items than there are different pictures. An item that
// appears more than once is always named with its room: "the wallet in the study".
const roomName=c=>c.roomName.replace(/\w{2,}/g,w=>w.toLowerCase()).replace(/^the /,''),namings=new WeakMap();
function clueNames(view){
 let m=namings.get(view.objects);if(m?.size===view.objects.length)return m;
 const count={};for(const o of view.objects)count[o.label]=(count[o.label]||0)+1;
 m=new Map(view.objects.map(o=>[o,o.label.toLowerCase()+(count[o.label]>1?' in the '+roomName(cellOf(view,o)):'')]));namings.set(view.objects,m);return m;
}
// Every true sentence about one person, for the given items.
function write(name,cell,view,items=view.objects){
 return items.flatMap(o=>{
  const oc=cellOf(view,o),label=clueNames(view).get(o),out=[];
  if(label===o.label.toLowerCase()&&holds('same-room',null,cell,oc))out.push(`${name} was in the same room as the ${label}.`);
  if(holds('beside',null,cell,oc))out.push(`${name} was right next to the ${label}.`);
  for(const d in DIR)if(holds('straight',d,cell,oc))out.push(`${name} was directly ${d} of the ${label}.`);
  return out;
 });
}
// view = {cells, open, objects, people:[first name]}: only what the player can see.
function read(text,view){
 for(const f of FORMS){
  const m=text.match(f.re),person=m?view.people.indexOf(m[1]):-1;if(person<0)continue;
  const label=m[m.length-1],dir=m.length===4?m[2]:null,named=view.objects.filter(o=>clueNames(view).get(o)===label);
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
const bits=m=>{let k=0;for(;m;m&=m-1)k++;return k;};
// Row, column and room of every square, kept per board so repeated solves are quick.
const known=new WeakMap();
function facts(view){
 let f=known.get(view);if(f)return f;
 const n=sizeOf(view.cells),ids=[...new Set(view.cells.filter(c=>c.countsAsRoom).map(c=>c.roomId))],open=[];
 view.open.forEach((v,i)=>{if(v)open.push(i);});
 const axis=[view.cells.map((_,i)=>Math.floor(i/n)),view.cells.map((_,i)=>i%n)],room=view.cells.map(c=>c.countsAsRoom?ids.indexOf(c.roomId):-1);
 f={n,open,axis,room,rooms:ids.length,compact:n<=30&&ids.length<=30,lines:axis.map(ax=>[...new Set(open.map(i=>ax[i]))])};known.set(view,f);return f;
}
// highest: the hardest rule allowed. scans: how many times the player may have to compare
// everyone to find the only one who fits a line, which is slow work on a big board.
// from: an earlier result to carry on from. Rules 3 and 4 are only for boards of up to 30 rows and rooms.
function deduce(view,clues,{highest=4,scans=Infinity,from=null}={}){
 const n=view.people.length,{n:size,open,axis,room,rooms,lines,compact}=facts(view),all=[...Array(n).keys()];
 const d=from?from.left.slice():all.map(()=>open),order=from?from.order.slice():[],masks=[Array(n),Array(n)],where=Array(n),told=new Set();let level=from?from.level:0,scanned=from?from.scanned:0,dead=false;
 if(!compact)highest=Math.min(highest,2);
 const seen=[Array(n),Array(n)];
 const note=p=>{
  const a=new Uint8Array(size),b=new Uint8Array(size);for(const i of d[p]){a[axis[0][i]]=1;b[axis[1][i]]=1;}seen[0][p]=a;seen[1][p]=b;if(highest<3)return;
  let r=0,c=0,w=0;for(const i of d[p]){r|=1<<axis[0][i];c|=1<<axis[1][i];w|=room[i]<0?1<<30:1<<room[i];}masks[0][p]=r;masks[1][p]=c;where[p]=w;};
 const drop=(p,test,lv)=>{const l=d[p].filter(i=>!test(i));if(l.length===d[p].length)return false;d[p]=l;note(p);level=Math.max(level,lv);if(l.length===1&&!order.includes(p))order.push(p);return true;};
 all.forEach(note);
 for(const c of clues)drop(c.person,i=>!c.allow[i],1);
 function step(){
  for(const p of all){const l=d[p];if(!l.length){dead=true;return false;}
   if(l.length===1&&!told.has(p)){told.add(p);const r=axis[0][l[0]],c=axis[1][l[0]];let any=false;
    for(const q of all)if(q!==p&&drop(q,i=>axis[0][i]===r||axis[1][i]===c,1))any=true;if(any)return true;}}
  if(highest<2)return false;
  if(scanned<scans)for(let a=0;a<2;a++)if(lines[a].length===n)for(const line of lines[a]){
   const who=all.filter(p=>seen[a][p][line]);if(!who.length){dead=true;return false;}
   if(who.length===1&&drop(who[0],i=>axis[a][i]!==line,2)){scanned++;return true;}}
  if(highest<3)return false;
  for(let k=2;k<=3;k++)for(let a=0;a<2;a++){
   const small=all.filter(p=>d[p].length>1&&bits(masks[a][p])<=k);
   for(const g of groups(small,k)){const u=g.reduce((m,p)=>m|masks[a][p],0),size=bits(u);if(size<k){dead=true;return false;}
    if(size===k)for(const q of all)if(!g.includes(q)&&masks[a][q]&u&&drop(q,i=>u>>axis[a][i]&1,3))return true;}}
  if(highest<4)return false;
  const info=[...Array(rooms).keys()].map(r=>{const can=all.filter(p=>where[p]>>r&1),must=can.filter(p=>where[p]===1<<r);return {r,lo:must.length,hi:can.length,maybe:can.filter(p=>!must.includes(p))};});
  const pair=info.filter(x=>x.lo===2&&x.hi===2),possible=info.filter(x=>x.lo<=2&&x.hi>=2);
  if(pair.length>1||!possible.length){dead=true;return false;}
  if(pair.length){for(const x of info)if(x!==pair[0]){
    if(x.lo===1&&x.hi===2&&drop(x.maybe[0],i=>room[i]===x.r,4))return true;
    if(x.lo===2&&x.hi===3&&drop(x.maybe[0],i=>room[i]!==x.r,4))return true;}}
  else if(possible.length===1){const x=possible[0];
   if(x.lo===2)for(const p of x.maybe)if(drop(p,i=>room[i]===x.r,4))return true;
   if(x.hi===2)for(const p of x.maybe)if(drop(p,i=>room[i]!==x.r,4))return true;}
  return false;
 }
 while(step());
 return {solved:!dead&&d.every(l=>l.length===1),dead,left:d,level,scanned,order,remaining:d.reduce((s,l)=>s+l.length,0)};
}
// Independent check: tries every arrangement, most restricted person first. Shares no
// logic with deduce(). Returns null if it could not finish, which counts as a failure.
function answers(view,clues,limit=2,effort=300000){
 const n=view.people.length,size=sizeOf(view.cells),found=[],spot=Array(n);let work=0;
 const options=view.people.map((_,p)=>view.cells.flatMap((_,i)=>view.open[i]&&clues.every(c=>c.person!==p||c.allow[i])?[i]:[]));
 (function go(lists,left){
  if(found.length>=limit||++work>effort)return;
  if(!left.length){const count={};for(const i of spot){const c=view.cells[i];if(c.countsAsRoom)count[c.roomId]=(count[c.roomId]||0)+1;}
   if(Object.values(count).filter(v=>v===2).length===1)found.push(spot.slice());return;}
  const p=left.reduce((a,b)=>lists[b].length<lists[a].length?b:a),rest=left.filter(q=>q!==p);
  for(const i of lists[p]){const r=Math.floor(i/size),c=i%size,next=lists.slice();spot[p]=i;let ok=true;
   for(const q of rest){next[q]=lists[q].filter(j=>Math.floor(j/size)!==r&&j%size!==c);if(!next[q].length){ok=false;break;}}
   if(ok)go(next,rest);}
 })(options,[...options.keys()]);
 return work>effort?null:found;
}

function randomFrom(seed){return ()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const shuffle=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
// Names a player could mix up, such as "book" and "stack of books", never share a board.
const words=l=>l.toLowerCase().split(/[^a-z]+/).filter(w=>w.length>3).map(w=>w.replace(/s$/,''));
const alike=(a,b)=>a===b||words(a).some(w=>words(b).includes(w));

function cast(count,random){
 const faces=shuffle(['female','male'].flatMap(gender=>Array.from({length:25},(_,i)=>({id:gender+'-'+i,gender}))),random).slice(0,count),names=new Set(),jobs=new Set();
 return faces.map((face,i)=>{
  for(let tries=0;;tries++){
   const [p]=root.DeductoCharacterProfiles.generateSet(1,{getRandomSet:()=>[face]},{random}),first=p.name.split(' ')[0];
   if(names.has(first)||(tries<200&&jobs.has(p.occupation)))continue;   // jobs may repeat once all are taken
   names.add(first);jobs.add(p.occupation);
   return {id:'p'+i,first,name:p.name,occupation:p.occupation,gender:p.gender,portrait:Number(face.id.split('-')[1])};
  }
 });
}
function arrange(board,random,most){
 const Place=root.DeductoCharacterPlacement,cells=root.DeductoPlayBoards.cells(board),standable=i=>!cells[i].blocked&&cells[i].characterAllowed;
 const itemCount=Math.min(most,Math.ceil(cells.filter(c=>c.objectAllowed).length*.28)),count=Place.largest({cells,eligible:standable,random}),found=Place.find({cells,eligible:standable,count,random}).placements;
 if(!found)return null;
 // find() lists the culprit and victim first; the cards must not.
 const order=shuffle([...found.keys()],random),where=order.map(k=>found[k].index),people=cast(count,random),objects=[];
 const library=root.DeductoInvestigationObjects.items.filter(x=>x.image&&x.occupiable===false&&(x.footprint||'1x1')==='1x1'&&!['mystery','spy','structural'].includes(String(x.category).toLowerCase()));
 const free=new Set(cells.flatMap((c,i)=>c.objectAllowed&&!where.includes(i)?[i]:[]));
 const add=i=>{const c=cells[i],mixed=shuffle(library,random).filter(x=>x.room==='any'||x.room===c.roomType);free.delete(i);
  const fit=mixed.find(x=>!objects.some(o=>alike(o.label,x.name)))||(cells.length>700&&mixed.find(x=>!objects.some(o=>o.label===x.name?roomName(cells[o.row*sizeOf(cells)+o.column])===roomName(c):alike(o.label,x.name))));
  if(!fit)return false;objects.push({objectId:fit.id,label:fit.name,row:c.row,column:c.column,width:1,height:1,floor:'GF',roomId:c.roomId,occupiable:false});return true;};
 for(const r of new Set([...free].map(i=>cells[i].roomId)))add(shuffle([...free].filter(i=>cells[i].roomId===r),random)[0]);
 while(objects.length<itemCount*(cells.length>700?.2:cells.length>200?.4:.7)&&free.size)add(shuffle([...free],random)[0]);
 const view=()=>({cells,open:cells.map((c,i)=>standable(i)&&!objects.some(o=>o.row===c.row&&o.column===c.column)),objects,people:people.map(p=>p.first)});
 // The rest go where the clues cannot yet pin someone down: in line with them, in their room.
 const help=stuck=>{
  if(objects.length>=itemCount)return false;
  for(const p of shuffle(stuck,random)){const me=cells[where[p]],near=[...free].filter(i=>cells[i].roomId===me.roomId&&(cells[i].row===me.row||cells[i].column===me.column));
   // A row and a column that both have an item pin someone down, so fill in the missing one.
   const has=axis=>objects.some(o=>o.roomId===me.roomId&&o[axis]===me[axis]),fresh=near.filter(i=>!has(cells[i].row===me.row?'row':'column'));
   if(near.length)return add(shuffle(fresh.length?fresh:near,random)[0]);}
  return free.size>0&&add(shuffle([...free],random)[0]);
 };
 return {view:view(),refresh:view,help,people,where,culprit:order.indexOf(0),victim:order.indexOf(1)};
}
// Nobody should have to lay a long trail of markers for one clue, so a room clue needs a
// small room and a "directly north" clue a short line.
const MOST={'same-room':6,straight:8,beside:4};
const candidates=(a,items)=>a.view.people.flatMap((n,p)=>write(n,a.view.cells[a.where[p]],a.view,items)).map(t=>read(t,a.view)).filter(c=>c.size>=2);   // no clue names one square

// A clue each, then whichever clue unlocks most, then drop what is not needed.
const people=view=>view.people.length;
function choose(a,pool,random,extra,limits,widest){
 const {view}=a,chosen=[],left=new Set(shuffle(pool,random)),take=c=>{chosen.push(c);left.delete(c);},{open}=facts(view);
 // The squares a person's own clues leave. A second clue must use another item and leave fewer.
 const list=(p,clues=chosen)=>{let l=open;for(const c of clues)if(c.person===p)l=l.filter(i=>c.allow[i]);return l;};
 const adds=c=>!chosen.some(x=>x.person===c.person&&x.label===c.label)&&list(c.person).some(i=>!c.allow[i]);
 for(let p=0;p<view.people.length;p++){
  const o=[...left].filter(c=>c.person===p).sort((x,y)=>Math.abs(x.size-6)-Math.abs(y.size-6));
  if(!o.length)return null;take(o[Math.floor(random()*Math.min(4,o.length))]);
 }
 const repeats=c=>chosen.filter(x=>x.type===c.type).length*.25*Math.min(1,12/people(view));
 for(let now=deduce(view,chosen,limits);!now.solved;){
  // Clues that rule out the most squares are tried in full, the rest are skipped.
  const useful=[...left].filter(adds).map(c=>[c,now.left[c.person].filter(i=>!c.allow[i]).length-repeats(c)*2]).filter(x=>now.left[x[0].person].some(i=>!x[0].allow[i])).sort((x,y)=>y[1]-x[1]).slice(0,40);
  let best=null;for(const [c] of useful){const r=deduce(view,[c],{...limits,from:now}),score=r.solved?-1:r.remaining+repeats(c);if(!best||score<best.score)best={c,r,score};}
  if(best){take(best.c);now=best.r;continue;}
  // Dead end: give someone still unsettled the two clues that place them best, in place of their own.
  let swap=null;
  for(let p=0;p<people(view)&&!swap;p++)if(now.left[p].length>1){
   const own=pool.filter(c=>c.person===p),before=list(p).length;let least=before;
   own.forEach((c,i)=>{const l=list(p,[c]);for(const e of own.slice(i+1))if(e.label!==c.label){const k=l.filter(x=>e.allow[x]).length;if(k<least){least=k;swap=[c,e];}}});
   if(swap){for(const c of chosen.filter(c=>c.person===p)){chosen.splice(chosen.indexOf(c),1);left.add(c);}swap.forEach(take);}
  }
  if(!swap)return null;now=deduce(view,chosen,limits);
 }
 for(const c of shuffle(chosen,random)){const less=chosen.filter(x=>x!==c);if(less.some(x=>x.person===c.person)&&deduce(view,less,limits).solved){chosen.splice(chosen.indexOf(c),1);left.add(c);}}
 // Where the board allows, nobody is left with a long list of squares by their own clues.
 for(let p=0;p<people(view)&&widest;p++)for(let l=list(p);l.length>widest;l=list(p)){
  const o=[...left].filter(c=>c.person===p&&adds(c)).map(c=>[c,l.filter(i=>c.allow[i]).length]).filter(x=>x[1]<l.length&&x[1]>1).sort((x,y)=>x[1]-y[1]);
  if(!o.length)break;take(o[Math.min(o.length-1,Math.floor(random()*3))][0]);
 }
 for(let k=0;k<extra;k++){const o=[...left].find(adds);if(o)take(o);}
 // A clue that a later one made pointless goes: the squares left are the same without it.
 for(const c of chosen.slice()){const less=chosen.filter(x=>x!==c);if(less.some(x=>x.person===c.person)&&list(c.person,less).length===list(c.person).length)chosen.splice(chosen.indexOf(c),1);}
 // Long lists are easier to use with each person's clues together.
 const mixed=shuffle(chosen,random);return people(view)>8?mixed.sort((x,y)=>x.person-y.person):mixed;
}
// The last gate. Reads the finished sentences again from nothing, and the step solver,
// the full search, the existing game solver and the existing rule check must agree.
function approve(c){
 const view={cells:c.cells,open:c.open,objects:c.objects,people:c.people.map(p=>p.first)},clues=c.clues.map(q=>read(q.text,view));
 const d=deduce(view,clues),every=answers(view,clues),right=l=>l.every((v,p)=>v===c.where[p]);
 if(!d.solved||!right(d.left.map(l=>l[0]))||every?.length!==1||!right(every[0]))return false;
 const excluded=[];clues.forEach(q=>q.allow.forEach((ok,i)=>{if(!ok)excluded.push({personId:c.people[q.person].id,floor:'GF',row:c.cells[i].row,column:c.cells[i].column});}));
 const second=root.DeductoInvestigationSolver.solve({people:c.people.map(({id})=>({id})),cells:c.cells,clues:[],evidence:c.objects,activeFloorKey:'GF',excluded,maxSolutions:2,nodeLimit:200000});
 const truth={culpritId:c.people[c.culprit].id,victimId:c.people[c.victim].id,evidence:c.objects,placements:c.where.map((i,p)=>({personId:c.people[p].id,row:c.cells[i].row,column:c.cells[i].column,floor:'GF',roomId:c.cells[i].roomId}))};
 return second.status==='UNIQUE'&&root.DeductoTruthCheck.check(second,truth,c.cells).matches;
}
const DIFFICULTY=Object.freeze({
 easy:{label:'Easy',extra:3,highest:2,fits:l=>l<=2,hints:1},
 standard:{label:'Standard',extra:0,highest:2,fits:l=>l<=2,hints:2},
 hard:{label:'Hard',extra:0,highest:4,fits:l=>l>=3,hints:3}
});
// Bigger boards mean more people to compare, so the steps are kept simpler as the board
// grows: most people can be placed from their own clues and the lines already crossed off.
function rules(difficulty,size){
 const kind=DIFFICULTY[difficulty];if(size<12)return {...kind,limits:kind.limits,fits:d=>kind.fits(d.level)};
 const most={easy:0,standard:2,hard:Math.min(7,Math.round(size/3))}[difficulty],least=difficulty==='hard'?3:0;
 return {...kind,extra:difficulty==='hard'?0:Math.round(size*(difficulty==='easy'?.4:.2)),widest:{easy:8,standard:12,hard:25}[difficulty],limits:{highest:2,scans:most},fits:d=>d.scanned>=least};
}
const itemsFor=cells=>{const size=rowsOf(cells);return sizeOf(cells)>size?size*4:size>20?size*3:size>12?Math.round(size*2.5):size*2;};
// Tries one board for a while, then another. Returns an approved case or null.
// choices: the boards to pick from, when they are not the starter boards.
function make({difficulty='standard',seed,choices=null,boardId=null,avoid=null,size=8,perBoard=40}){
 const random=randomFrom(seed),Boards=root.DeductoPlayBoards;let tries=0;
 let boards=shuffle(choices||(boardId?[Boards.get(boardId)]:Boards.list.filter(b=>b.size===size)),random);
 if(!boardId&&boards.length>1&&boards[0].id===avoid)boards.push(boards.shift());
 // A hard puzzle on a long board takes more tries, because only the rows help to place people.
 const long=boards.some(b=>{const c=Boards.cells(b);return sizeOf(c)>rowsOf(c);}),rounds=long?9:3;
 for(let round=0;round<rounds;round++)for(const board of boards)for(let k=0;k<perBoard;k++){
  tries++;const plan=Boards.cells(board),kind=rules(difficulty,rowsOf(plan)),a=arrange(board,random,itemsFor(plan));if(!a)continue;
  // Sentences are kept per item, so adding an item only writes the new ones.
  const parts=new Map(a.view.objects.map(o=>[o,candidates(a,[o])])),pooled=()=>[...parts.values()].flat().filter(c=>c.size<=MOST[c.type]),stuck=()=>all.left.flatMap((l,p)=>l.length>1?[p]:[]);
  let pool=pooled(),all=deduce(a.view,pool,kind.limits);
  while(!all.solved){
   const before=a.view.objects.length;for(let n=Math.max(1,Math.round(people(a.view)/20));n--;)a.help(stuck());
   const added=a.view.objects.slice(before);if(!added.length)break;
   a.view=a.refresh();const names=new Set(added.map(o=>o.label)),squares=added.map(o=>o.row*sizeOf(a.view.cells)+o.column);
   for(const [o,list] of parts)parts.set(o,names.has(o.label)?candidates(a,[o]):list.filter(c=>{for(const i of squares)if(c.allow[i]){c.allow[i]=false;c.size--;}return c.size>=2;}));
   for(const o of added)parts.set(o,candidates(a,[o]));
   pool=pooled();all=deduce(a.view,pool,kind.limits);
  }
  if(!all.solved)continue;
  const picked=choose(a,pool,random,kind.extra,kind.limits,kind.widest);if(!picked)continue;
  const d=deduce(a.view,picked,kind.limits);if(!d.solved||!kind.fits(d))continue;
  const c={version:1,seed,difficulty,level:d.level,tries,boardId:board.id,boardName:board.name,...(board.saved?{saved:true,art:board.art}:{}),cells:a.view.cells,open:a.view.open,objects:a.view.objects,people:a.people,
   where:a.where,culprit:a.culprit,victim:a.victim,order:d.order,clues:picked.map(q=>({text:q.text,person:q.person,item:a.view.objects.findIndex(o=>clueNames(a.view).get(o)===q.label)}))};
  if(approve(c))return c;
 }
 return null;
}
root.DeductoPlayPuzzle=Object.freeze({make,approve,rules,read,deduce,answers,alike,DIFFICULTY,sizeOf,version:'2.0.0'});
})(typeof self!=='undefined'?self:globalThis);
