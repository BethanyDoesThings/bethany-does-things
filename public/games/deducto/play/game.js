'use strict';
{
const $=id=>document.getElementById(id),SIZES=[8,12,16,20,'40x20',40],SAVE=size=>`deducto-play-${typeof size==='number'?size+'x'+size:size}`,HINTS={easy:1,standard:2,hard:3},ATTEMPTS=3;
const image=new Map(window.DeductoInvestigationObjects.items.map(x=>[x.id,'art/items/'+x.image.split('/').pop()]));
const el=(tag,props={},...kids)=>{const n=Object.assign(document.createElement(tag),props);n.append(...kids);return n;};
const square=i=>`row ${puzzle.cells[i].row+1}, column ${puzzle.cells[i].column+1}`,room=i=>'the '+puzzle.cells[i].roomName.replace(/^the /i,''),plain=o=>JSON.parse(JSON.stringify(o));
// size names the board's size: a number when it is square, or text such as "40x20".
// cols and rows are the squares across and down of the puzzle being played.
const sizeFrom=text=>SIZES.find(n=>String(n)===text);
let size=8,cols=8,rows=8,items=[],meant=[],only=false,puzzle=null,engine=null,busy=false,cells=[],hold=null,history=[];
// Everything the player has done. Saved with the finished case itself, so a later
// change to the puzzle maker cannot alter a game in progress.
let play=null;
const fresh=()=>({confirmed:{},possible:{},crossed:[],ticked:[],hints:HINTS[puzzle.difficulty]+Math.min(5,(rows-8)/4),attempts:ATTEMPTS,accused:[],over:null});
let person=null,tool='maybe',lit=null,view='both',zoom=0,zooms=[],big=false,lastFit='';
// Boards approved in the Map Library. Without any, the starter boards are used.
// Each size is asked for once, the first time it is played.
const libraries={},libraryFor=n=>libraries[n]??=fetch('/api/deducto/play/boards?size='+n).then(r=>r.ok?r.json():{boards:[]}).then(d=>(d.boards||[]).flatMap(window.DeductoPlayBoards.fromSaved)).catch(()=>[]);
const starters=n=>window.DeductoPlayBoards.list.filter(b=>b.size===n);
async function listPlans(){
 const n=size,mine=await libraryFor(n);if(n!==size)return;
 const group=(label,list)=>{const g=el('optgroup',{label});g.append(...list.map(b=>el('option',{value:b.id,textContent:b.name})));return g;};
 const keep=$('plan').value;$('plan').replaceChildren(el('option',{value:'',textContent:'Surprise me'}),...(mine.length?[group('Your floor plans',mine)]:[]),group('Starter boards',starters(n)));
 $('plan').value=keep;if($('plan').selectedIndex<0)$('plan').value='';
}

const marks=()=>({confirmed:plain(engine.state.confirmed),possible:Object.fromEntries(Object.entries(engine.state.possible).map(([k,s])=>[k,[...s]])),crossed:[...engine.state.manualXs]});
function restore(m){
 engine.state.confirmed=plain(m.confirmed);engine.state.possible=Object.fromEntries(Object.entries(m.possible).map(([k,l])=>[k,new Set(l)]));
 engine.state.manualXs.clear();m.crossed.forEach(i=>engine.state.manualXs.add(i));
}
function save(){Object.assign(play,marks());try{localStorage.setItem(SAVE(size),JSON.stringify({puzzle,play}));}catch{}}
const say=t=>{$('say').textContent=t;};
const first=id=>puzzle.people.find(p=>p.id===id).first;
const showPerson=()=>$('people').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'});
const allRight=()=>puzzle.people.every((p,k)=>engine.state.confirmed[p.id]?.index===puzzle.where[k]);
const locked=()=>busy||!puzzle||!!play.over||allRight();
function face(p,cls=''){
 const n=p.portrait,s=el('i',{className:'face '+cls});
 s.style.backgroundImage=`url(art/${p.gender}.webp)`;s.style.backgroundPosition=`${n%5*25}% ${Math.floor(n/5)*220/940*100}%`;return s;
}

function start(p,saved){
 puzzle=p;p.clues.forEach(q=>{q.text=q.text.replace(', in the same room.','.').replace(' was beside the ',' was right next to the ');});size=window.DeductoPlayBoards.sizeOf(p.cells);cols=window.DeductoPlayBoards.widthOf(p.cells);rows=p.cells.length/cols;history=[];lit=null;tool='maybe';
 const pair=[puzzle.culprit,puzzle.victim].map(k=>puzzle.people[k].id);
 engine=window.DeductoPlacementEngine.create({rows,columns:cols,cells:puzzle.cells,people:puzzle.people,culpritId:pair[0],victimId:pair[1]});
 items=[];puzzle.objects.forEach(o=>{items[o.row*cols+o.column]=o;});
 puzzle.objects.forEach(o=>engine.placeObject({...o,id:o.objectId}));
 const view={cells:puzzle.cells,open:puzzle.open,objects:puzzle.objects,people:puzzle.people.map(q=>q.first)};meant=puzzle.clues.map(q=>window.DeductoPlayPuzzle.read(q.text,view));
 play=saved||fresh();restore(play);person=puzzle.people.find(q=>!engine.state.confirmed[q.id])?.id||puzzle.people[0].id;
 $('difficulty').value=puzzle.difficulty;$('size').value=size;
 // The page is laid out for the number of people, which is the number of rows.
 document.body.dataset.size=rows;document.body.classList.toggle('long',cols>rows);$('board').style.setProperty('--n',cols);$('board').style.setProperty('--rows',rows);$('board').setAttribute('aria-label',`${cols} by ${rows} floor plan`);
 $('case-name').textContent=puzzle.saved?puzzle.boardName:'The '+puzzle.boardName.toLowerCase()+' case';
 const n=puzzle.people.length;
 $('story').textContent=`${n} people were in the house when it happened. Two of them, the victim and the culprit, were alone together in one room, and no other room held exactly two people. Work out where everyone stood.`;
 $('lines').textContent=n===rows?cols===rows?'Every row and every column holds exactly one person.':`Every row holds exactly one person. No two people share a column, so ${cols-n} of the ${cols} columns stay empty.`:`No two people share a row or a column. With ${n} people, the other rows and columns stay empty.`;
 buildBoard();setZooms();buildClues();draw();save();
 say(saved?'Welcome back. Your puzzle is as you left it.':`Pick a character, then tap a square where ${first(person)} might have been.`);
}
// Zoom steps: the whole picture, the grid filling the frame, then squares big enough to
// read and tap. A big board in a wide window begins with its whole picture as wide as the
// space between the characters and the clues, and scrolls up and down. Otherwise the first comfortable step is
// used. Once the player has zoomed, their choice is kept for that size.
let chose={};try{chose=JSON.parse(localStorage['deducto-play-zoom-2'])||{};}catch{}
// The part of the editor's stage that the picture and the grid cover, in percent.
function extent(){
 const {image:i,grid:g}=puzzle.art,high=g.scale*rows/cols,l=Math.min(i.left,g.x),t=Math.min(i.top,g.y);
 return {l,t,w:Math.max(i.left+i.width,g.x+g.scale)-l,h:Math.max(i.top+i.height,g.y+high)-t};
}
// With a picture, a wide window shows the land around the house instead of empty space.
const wider=(W,H)=>!!puzzle.art&&view!=='rooms'&&W>H*1.1;
// Centres the grid in each direction that it fits in.
function settle(){
 const f=$('frame'),s=$('stage'),g=$('plot');
 if(g.offsetWidth<=f.clientWidth)f.scrollLeft=s.offsetLeft+g.offsetLeft-(f.clientWidth-g.offsetWidth)/2;
 if(g.offsetHeight<=f.clientHeight)f.scrollTop=s.offsetTop+g.offsetTop-(f.clientHeight-g.offsetHeight)/2;
}
const nearest=square=>zooms.reduce((best,z,k)=>Math.abs(z.square-square)<Math.abs(zooms[best].square-square)?k:best,0);
function setZooms(){
 const f=$('frame'),W=f.offsetWidth,H=f.offsetHeight,grid=puzzle.art?.grid,bar=wider(W,H)?20:0;
 // 20 leaves room for the scroll bar.
 const e=grid&&extent(),room=(W-20)/cols,wide=e?room*Math.min(.98,grid.scale/e.w):room*.98,full=wide<28?30:wide;
 zooms=[...(e&&grid.scale<93?[{square:Math.min(W/e.w,H/e.h)*grid.scale/cols,whole:true}]:[]),{square:.98*Math.min(W/cols,(H-bar)/rows)}];
 // The full width is always a step. Others close to it, or to the step before, are left out.
 for(const s of [30,48,76,full].sort((a,b)=>a-b)){const near=Math.max(s/full,full/s)<1.25;if(s===full?s>zooms.at(-1).square*1.05:!near&&s>zooms.at(-1).square*1.15)zooms.push({square:s,whole:!!e&&s>=full});}
 zoom=zooms.findIndex(z=>z.square>=30);if(zoom<0)zoom=zooms.length-1;
 if(cols>=16&&f.offsetWidth>f.offsetHeight*1.1)zoom=nearest(full);
 if(chose[size]!==undefined)zoom=Math.min(chose[size],zooms.length-1);
 // Start at the house: a picture can have a lot of land above or beside it.
 setArt();f.scrollTo(Math.max(0,$('plot').offsetLeft-70),Math.max(0,$('plot').offsetTop-70));settle();
}
// Places the picture and the grid as they were lined up in the board editor.
function setArt(){
 const a=puzzle.art,img=$('art'),frame=$('frame'),z=zooms[zoom],g=a?.grid||{x:5,y:5,scale:95},on=!!a&&view!=='rooms';
 // A "whole" step, or a wide window, shows all of the picture. Otherwise it is trimmed to the grid.
 const W=frame.offsetWidth,H=frame.offsetHeight,high=g.scale*rows/cols,e=z.whole||wider(W,H)?extent():{l:g.x-g.scale/98,t:g.y-g.scale/98,w:g.scale/.98,h:high+g.scale/49},unit=z.square*cols/g.scale,wide=e.w*unit,tall=e.h*unit;
 const put=(n,l,t,w,h)=>Object.assign(n.style,{left:(l-e.l)/e.w*100+'%',top:(t-e.t)/e.h*100+'%',width:w/e.w*100+'%',height:h/e.h*100+'%'});
 Object.assign($('stage').style,{left:Math.max(0,(W-wide)/2)+'px',top:Math.max(0,(H-tall)/2)+'px',width:wide+'px',height:tall+'px'});put($('plot'),g.x,g.y,g.scale,high);
 if(a){put(img,a.image.left,a.image.top,a.image.width,a.image.height);if(img.getAttribute('src')!==a.url)img.src=a.url;}else img.removeAttribute('src');
 img.hidden=!on;$('frame-box').classList.toggle('pictured',on);if(a)$('frame-box').style.setProperty('--pic',`url("${new URL(a.url,location.href).href}")`);frame.classList.toggle('art',on);frame.classList.toggle('picture',on&&view==='picture');frame.classList.toggle('scrolls',wide>W+1||tall>H+1);
 $('looks').hidden=!a;$('zoom').hidden=zooms.length<2;$('out').disabled=!zoom;$('in').disabled=zoom===zooms.length-1;
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view));
}
// Zooming, or a change of window size, keeps whatever was in the middle of the frame in the middle.
function keepMiddle(change){
 const f=$('frame'),s=$('stage'),g=$('plot');
 const x=(f.scrollLeft+f.clientWidth/2-s.offsetLeft-g.offsetLeft)/g.offsetWidth,y=(f.scrollTop+f.clientHeight/2-s.offsetTop-g.offsetTop)/g.offsetHeight;change();
 f.scrollTo(s.offsetLeft+g.offsetLeft+x*g.offsetWidth-f.clientWidth/2,s.offsetTop+g.offsetTop+y*g.offsetHeight-f.clientHeight/2);settle();
}
const zoomBy=step=>keepMiddle(()=>{zoom=Math.max(0,Math.min(zooms.length-1,zoom+step));chose[size]=zoom;try{localStorage['deducto-play-zoom-2']=JSON.stringify(chose);}catch{}setArt();});
function refit(){
 const f=$('frame'),now=f.offsetWidth+'x'+f.offsetHeight;if(!puzzle||now===lastFit)return;lastFit=now;
 const square=zooms[zoom]?.square,keep=zoom&&chose[size]!==undefined;
 keepMiddle(()=>{setZooms();if(square&&keep)zoom=nearest(square);setArt();});
}
// Bigger board: the board takes the whole window, with only the chosen character's clues beside it.
function setBig(on){big=on;document.body.classList.toggle('big',on);$('bigger').textContent=on?'Show all clues':'Bigger board';$('bigger').setAttribute('aria-pressed',on);draw();refit();scrollTo(0,0);}
// On a zoomed board, brings a square into view.
function reveal(i){const f=$('frame');if(!f.classList.contains('scrolls')||!cells[i])return;const c=cells[i].getBoundingClientRect(),r=f.getBoundingClientRect();
 if(c.left<r.left||c.right>r.right||c.top<r.top||c.bottom>r.bottom)f.scrollBy({left:c.left+c.width/2-r.left-r.width/2,top:c.top+c.height/2-r.top-r.height/2,behavior:'smooth'});}
$('art').onerror=()=>{if(!puzzle?.art)return;puzzle.art=null;setArt();say('The floor plan picture could not be loaded, so the plain board is shown.');};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{keepMiddle(()=>{view=b.dataset.view;setArt();});});
$('in').onclick=()=>zoomBy(1);$('out').onclick=()=>zoomBy(-1);
$('bigger').onclick=()=>setBig(!big);addEventListener('keydown',e=>{if(e.key==='Escape'&&big)setBig(false);});
new ResizeObserver(refit).observe($('frame'));
function buildBoard(){
 const seen=new Set(),room=i=>puzzle.cells[i]?.roomId;
 cells=puzzle.cells.map((c,i)=>{
  const o=items[i],n=el('button',{className:'cell',type:'button',tabIndex:i?-1:0});
  n.setAttribute('role','gridcell');n.dataset.type=c.roomType;n.dataset.i=i;if(c.roomColor&&c.roomType!=='corridor')n.style.setProperty('--floor',puzzle.saved?`color-mix(in srgb,${c.roomColor} 45%,#fff)`:c.roomColor);if(!puzzle.open[i]&&!o&&c.roomType!=='void'&&c.roomType!=='corridor')n.classList.add('shut');
  if(c.column<cols-1&&room(i)!==room(i+1))n.classList.add('wall-e');
  if(c.row<rows-1&&room(i)!==room(i+cols))n.classList.add('wall-s');
  if(!seen.has(c.roomId)&&c.roomType!=='corridor'&&c.roomType!=='void'){seen.add(c.roomId);let run=1;while(c.column+run<cols&&room(i+run)===c.roomId)run++;const tag=el('span',{className:'room',textContent:c.roomName});tag.style.maxWidth=`calc(${run*100}cqw - 6px)`;n.append(tag);}
  if(o){n.append(el('img',{className:'item',src:image.get(o.objectId),alt:''}),el('span',{className:'tag',textContent:o.label}));}
  n.append(el('span',{className:'marks'}));return n;
 });
 $('board').replaceChildren(...cells);
}
function buildClues(){
 $('clues').replaceChildren(...puzzle.clues.map((q,k)=>{
  const tick=el('input',{type:'checkbox',id:'tick-'+k,checked:play.ticked.includes(k)}),label=el('label',{},tick),text=el('button',{type:'button',textContent:q.text});
  tick.setAttribute('aria-label','Done with clue '+(k+1));
  tick.onchange=()=>{play.ticked=tick.checked?[...play.ticked,k]:play.ticked.filter(x=>x!==k);draw();save();};
  text.onclick=()=>{lit=lit===k?null:k;if(lit!==null&&!locked())person=puzzle.people[q.person].id;draw();if(lit!==null){const o=puzzle.objects[q.item];reveal(o.row*cols+o.column);showPerson();}};
  return el('li',{},label,text);
 }));
}
function draw(){
 const over=locked();
 $('people').replaceChildren(...puzzle.people.map(p=>{
  const b=el('button',{type:'button',className:engine.state.confirmed[p.id]?'done':'',title:p.name+', '+p.occupation},face(p),p.first),left=engine.state.possible[p.id]?.size||0;
  if(left)b.append(el('span',{className:'count'+(left===1?' one':''),textContent:left}));
  b.setAttribute('aria-pressed',p.id===person);b.setAttribute('aria-label',p.name+', '+p.occupation+(engine.state.confirmed[p.id]?', placed':left?`, ${left} ${left===1?'marker':'markers'}`:''));
  b.onclick=()=>{person=p.id;draw();say(`${p.name}, ${p.occupation.toLowerCase()}.`);$('people').querySelector('[aria-pressed=true]').focus({preventScroll:true});};
  return b;
 }));
 $('only-name').textContent=first(person);
 const target=lit===null?null:puzzle.objects[puzzle.clues[lit].item];
 cells.forEach((n,i)=>{
  const c=puzzle.cells[i],o=items[i],s=puzzle.open[i]?engine.status(i):{kind:'closed'},m=n.querySelector('.marks');
  n.classList.toggle('x',s.kind==='manual-x'||s.kind==='automatic-x');n.classList.toggle('auto',s.kind==='automatic-x');n.classList.toggle('lit',!!target&&o===target);
  const who=s.kind==='confirmed'?[s.personId]:s.kind==='possible'?s.personIds:[],folk=who.map(id=>puzzle.people.find(p=>p.id===id));
  m.className='marks'+(s.kind==='possible'?' maybes':'');
  m.replaceChildren(...folk.map(p=>{const f=face(p,s.kind==='confirmed'?'stand':p.id===person?'me':'');f.dataset.name=p.first;return f;}));
  n.setAttribute('aria-label',[square(i),c.roomName,o?.label,s.kind==='confirmed'?folk[0].first+' placed':s.kind==='possible'?'maybe '+folk.map(p=>p.first).join(', '):s.kind.endsWith('-x')?'crossed out':''].filter(Boolean).join(', '));
 });
 [...$('clues').children].forEach((li,k)=>{li.classList.toggle('ticked',play.ticked.includes(k));li.hidden=(only||big)&&puzzle.people[puzzle.clues[k].person].id!==person;li.lastChild.setAttribute('aria-pressed',lit===k);});
 document.querySelectorAll('[data-tool]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.tool===tool);b.disabled=over;});
 $('undo').disabled=over||!history.length;$('check').disabled=over;$('hint').disabled=over||!play.hints;$('hint').textContent=`Hint (${play.hints})`;
 drawEnding();
}
// The first of a person's clues that a square does not fit, or -1. This uses only the
// clues and the board, never the answer.
const misfit=(id,i)=>meant.findIndex(q=>puzzle.people[q.person].id===id&&!q.allow[i]);
const quote=k=>{const t=meant[k].type,means={beside:' That means the very next square, in the same room.',straight:` That means in line with it, in the same ${/ (north|south) of /.test(puzzle.clues[k].text)?'column':'row'} and the same room.`}[t]||'';return `“${puzzle.clues[k].text}”${means}`;};
// Everything on the board that cannot be right, in words.
function problems(){
 const out=[],confirmed=engine.state.confirmed;
 for(const p of puzzle.people){
  const c=confirmed[p.id];
  if(c){const k=misfit(p.id,c.index);if(k>=0)out.push({id:p.id,k,text:`${p.first} does not fit where you placed them. ${quote(k)}`});continue;}
  const bad=[...engine.state.possible[p.id]||[]].map(i=>misfit(p.id,i)).filter(k=>k>=0);
  if(bad.length)out.push({id:p.id,k:bad[0],text:`${bad.length===1?'One of '+p.first+'’s markers does':bad.length+' of '+p.first+'’s markers do'} not fit. ${quote(bad[0])}`});
 }
 if(out.length)return out;
 for(const p of puzzle.people)if(!confirmed[p.id]&&!puzzle.cells.some((_,i)=>puzzle.open[i]&&misfit(p.id,i)<0&&!['confirmed','automatic-x'].includes(engine.status(i).kind)))
  out.push({id:p.id,k:-1,text:`${p.first} has no square left that fits, so someone already placed is in the wrong spot.`});
 if(out.length||puzzle.people.some(p=>!confirmed[p.id]))return out;
 const count={};Object.values(confirmed).forEach(c=>{const s=puzzle.cells[c.index];if(s.countsAsRoom)count[s.roomId]=(count[s.roomId]||0)+1;});
 const pairs=Object.values(count).filter(n=>n===2).length;
 if(pairs!==1)out.push({id:person,k:-1,text:`Everyone fits their own clues, but ${pairs||'no'} ${pairs===1||!pairs?'room holds':'rooms hold'} exactly two people. It should be one room only.`});
 return out;
}
function check(){
 if(locked())return;const list=problems();
 if(!list.length)return say(Object.keys(engine.state.confirmed).length||Object.keys(engine.state.possible).length?'Everything on the board fits the clues so far.':'Nothing to check yet. Mark or place someone first.');
 person=list[0].id;lit=list[0].k<0?null:list[0].k;draw();showPerson();
 say(list[0].text+(list.length>1?` ${list.length-1} more to look at after this one: ${list.slice(1).map(x=>first(x.id)).join(', ')}.`:''));
}
function act(i,how){
 if(locked())return;
 const o=items[i];
 if(o)return say(`That is the ${o.label.toLowerCase()}. Nobody can stand on it.`);
 if(!puzzle.open[i])return say('Nobody could have stood there.');
 const s=engine.status(i),before=marks(),name=first(person);let r,done;
 // An X replaces whatever is on the square: "maybe" marks from anyone, or a placed person.
 if(how==='cross'&&['confirmed','possible'].includes(s.kind)){
  const off=s.kind==='confirmed'?[s.personId]:s.personIds;
  for(const id of off)if(s.kind==='confirmed')engine.unconfirm(id);else engine.togglePossible(id,i);
  r=engine.toggleManualX(i);const names=off.map(first);
  done=`Square crossed out. ${names.length>1?names.slice(0,-1).join(', ')+' and '+names.at(-1):names[0]} ${s.kind==='confirmed'?'was taken off the board':names.length>1?'were unmarked there':'was unmarked there'}.`;
 }else if(s.kind==='confirmed'){
  if(s.personId!==person){person=s.personId;draw();return say(`${first(person)} is placed here. Tap again to pick them up.`);}
  r=engine.unconfirm(person);done=`${name} is off the board again.`;
 }else if(s.kind==='automatic-x')return say('Someone placed in this row or column rules this square out.');
 else if(how==='cross'){r=engine.toggleManualX(i);done=s.kind==='manual-x'?'Cross removed.':'Square crossed out.';}
 else if(s.kind==='manual-x')return say('You crossed this square out. Use Cross out to clear it first.');
 else if(engine.state.confirmed[person])return say(`${name} is already placed. Tap their square to pick them up.`);
 else if(how==='place'){if(!engine.state.possible[person]?.has(i))engine.togglePossible(person,i);r=engine.confirm(person,i);done=`${name} is placed in ${room(i)}. Their row and column are crossed off.`;}
 else{r=engine.togglePossible(person,i);done=r.marked?`${name} may have been in ${room(i)}.`:`${name} is no longer marked in that square.`;}
 if(!r.ok){restore(before);return say(r.reason);}
 history.push(before);
 // Placing someone, or crossing a square out, can leave others with a single marker.
 const single=how==='maybe'?[]:puzzle.people.filter(p=>engine.state.possible[p.id]?.size===1&&before.possible[p.id]?.length>1).map(p=>p.first);
 if(how==='place'&&s.kind!=='confirmed'){const next=puzzle.people.find(p=>!engine.state.confirmed[p.id]);
  if(next)person=next.id;else done=allRight()?'Everyone is in the right place.':'Everyone is placed, but something does not fit. '+(problems()[0]?.text||'');
  // Say so at once when the square breaks one of their clues, and stay on that person.
  const placed=engine.status(i).personId,k=placed&&!allRight()?misfit(placed,i):-1;if(k>=0){person=placed;lit=k;done=`${name} is placed, but that square does not fit. ${quote(k)} Tap them again to pick them up.`;}}
 if(single.length&&!allRight())done+=` Down to one marker: ${single.join(', ')}.`;
 save();draw();say(done);
 if(allRight()&&big)setBig(false);
 if(allRight())$('ending').scrollIntoView({block:'start'});
}
function hint(){
 if(locked()||!play.hints)return;
 const wrong=puzzle.people.filter((p,k)=>{const c=engine.state.confirmed[p.id];return c&&c.index!==puzzle.where[k];});
 let text;
 if(wrong.length){person=wrong[0].id;text=`${wrong[0].first} is not where you placed them.`;}
 else{const k=puzzle.order.find(k=>!engine.state.confirmed[puzzle.people[k].id]);
  person=puzzle.people[k].id;text=`Try ${puzzle.people[k].first} next. They were in the ${puzzle.cells[puzzle.where[k]].roomName.toLowerCase()}.`;}
 play.hints--;save();draw();say(text);
}
function drawEnding(){
 const box=$('ending');box.hidden=!allRight()&&!play.over;if(box.hidden)return;
 const victim=puzzle.people[puzzle.victim],culprit=puzzle.people[puzzle.culprit],room=puzzle.cells[puzzle.where[puzzle.culprit]].roomName.toLowerCase();
 const portrait=(p,role)=>el('figure',{},face(p),el('figcaption',{textContent:role?`${role}: ${p.first}`:p.occupation}));
 if(play.over){
  const won=play.over==='won',again=el('button',{type:'button',className:'main',textContent:'New puzzle',onclick:()=>fetchPuzzle()});
  box.replaceChildren(el('h2',{textContent:won?'Case solved':'The culprit got away'}),el('div',{className:'portraits'},portrait(victim,'Victim'),portrait(culprit,'Culprit')),el('p',{textContent:`${culprit.name} was alone with ${victim.name} in the ${room}.`+(won?` You named the culprit on attempt ${play.accused.length}.`:'')}),again);return;
 }
 const left=ATTEMPTS-play.accused.length,choices=el('div',{className:'choices'},...puzzle.people.filter(p=>p!==victim).map(p=>{
  const b=el('button',{type:'button',disabled:play.accused.includes(p.id)},face(p),p.first);b.onclick=()=>accuse(p);return b;}));
 box.replaceChildren(el('h2',{textContent:`The victim was ${victim.name}`}),el('div',{className:'portraits'},portrait(victim)),el('p',{textContent:`Who was the culprit? You have ${left} ${left===1?'attempt':'attempts'} left.`}),choices);
}
function accuse(p){
 if(play.over||!allRight())return;play.accused.push(p.id);
 if(p===puzzle.people[puzzle.culprit])play.over='won';else if(play.accused.length>=ATTEMPTS)play.over='lost';
 save();draw();say(play.over==='won'?'You got it.':play.over?'That was your last attempt.':`${p.first} was not alone with the victim.`);
}
async function fetchPuzzle(){
 if(busy)return;busy=true;$('wait').hidden=false;$('new').disabled=$('size').disabled=true;if(puzzle)draw();
 try{
  const mine=await libraryFor(size),all=[...mine,...starters(size)],one=all.find(b=>b.id===$('plan').value);
  const next=await window.DeductoPuzzleClient.make({difficulty:$('difficulty').value,seed:crypto.getRandomValues(new Uint32Array(1))[0]|0,avoid:puzzle?.boardId,choices:one?[one]:mine.length?mine:null,size});
  if(!next)throw new Error('none');busy=false;start(next);scrollTo(0,0);
 }catch(e){busy=false;if(puzzle){const back=window.DeductoPlayBoards.sizeOf(puzzle.cells);if(back!==size){size=back;$('size').value=size;listPlans();}draw();}console.error(e);say('No puzzle could be made this time. Try again, or pick another floor plan or difficulty.');}
 $('wait').hidden=true;$('new').disabled=$('size').disabled=false;
}
$('setup').onsubmit=e=>{e.preventDefault();fetchPuzzle();};
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{tool=b.dataset.tool;draw();});
$('undo').onclick=()=>{const m=history.pop();if(!m)return;restore(m);save();draw();say('Undone.');};
$('hint').onclick=hint;$('check').onclick=check;
$('only').onchange=()=>{only=$('only').checked;draw();$('clues').scrollTop=0;};
// Reset replays the same case from the start. Undo brings the marks back.
$('reset').onclick=()=>{if(busy||!puzzle)return;const before=marks(),used=play.over||allRight();play=fresh();restore(play);history=used?[]:[before];lit=null;buildClues();save();draw();say('Same case, clean board.');};
const board=$('board'),at=e=>{const n=e.target.closest('.cell');return n?Number(n.dataset.i):null;};
const letGo=()=>{if(hold){clearTimeout(hold.timer);cells[hold.i]?.classList.remove('holding');}hold=null;};
let held=false;
// Pointing at a marker or an item names it. With several markers on a square, the one
// under the pointer is named, or all of them when the pointer is between markers.
const tip=$('tip');
function nameAt(e){
 const n=e.target.closest?.('.cell');if(!n)return '';
 const o=items[n.dataset.i];if(o)return o.label;
 const list=[...n.querySelectorAll('.marks i')],one=list.find(f=>{const r=f.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;});
 return one?one.dataset.name:list.map(f=>f.dataset.name).join(', ');
}
function showTip(e){
 const text=e.pointerType==='mouse'&&puzzle?nameAt(e):'';tip.hidden=!text;if(!text)return;tip.textContent=text;
 const w=tip.offsetWidth,h=tip.offsetHeight,c=e.target.closest('.cell').getBoundingClientRect(),above=c.top-h-5;
 tip.style.left=Math.max(4,Math.min(innerWidth-w-4,e.clientX-w/2))+'px';tip.style.top=(above>4?above:c.bottom+5)+'px';
}
board.addEventListener('pointermove',showTip);board.addEventListener('click',e=>setTimeout(()=>showTip(e)));
board.addEventListener('pointerleave',()=>{tip.hidden=true;});addEventListener('scroll',()=>{tip.hidden=true;},true);
board.onpointerdown=e=>{held=false;const i=at(e);if(i===null||e.button||locked()||!puzzle.open[i]||engine.status(i).kind==='confirmed')return;
 cells[i].classList.add('holding');hold={i,timer:setTimeout(()=>{letGo();held=true;act(i,'place');},1000)};};
for(const t of ['pointerup','pointercancel','pointerleave'])board.addEventListener(t,letGo);
board.onpointermove=e=>{if(hold&&document.elementFromPoint(e.clientX,e.clientY)?.closest('.cell')!==cells[hold.i])letGo();};
board.onclick=e=>{const i=at(e);if(held){held=false;return;}if(i!==null)act(i,tool);};
board.oncontextmenu=e=>{e.preventDefault();const i=at(e);if(i!==null&&e.pointerType!=='touch'&&!held)act(i,'cross');};
board.onkeydown=e=>{const i=at(e),to={ArrowUp:i-cols,ArrowDown:i+cols,ArrowLeft:i%cols?i-1:i,ArrowRight:i%cols<cols-1?i+1:i}[e.key];
 if(to!==undefined){e.preventDefault();if(cells[to]){cells[i].tabIndex=-1;cells[to].tabIndex=0;cells[to].focus();}}
 else if(e.key==='x'||e.key==='X')act(i,'cross');else if(e.key==='p'||e.key==='P')act(i,'place');};
function load(){try{const s=JSON.parse(localStorage.getItem(SAVE(size)));return s?.puzzle?.version===1&&s.play?s:null;}catch{return null;}}
// Every size keeps its own unfinished puzzle, so changing size never loses one.
function open(n){
 size=n;$('size').value=n;$('plan').value='';try{localStorage['deducto-play-size']=n;}catch{}
 listPlans();const saved=load();if(saved)start(saved.puzzle,saved.play);else return fetchPuzzle();
}
$('size').onchange=()=>{if(busy)$('size').value=size;else open(sizeFrom($('size').value));};
let last;try{last=sizeFrom(localStorage['deducto-play-size']);}catch{}
open(last??8);
}
