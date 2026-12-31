'use strict';
{
const $=id=>document.getElementById(id),SAVE='deducto-play-8x8',HINTS={easy:1,standard:2,hard:3},ATTEMPTS=3;
const image=new Map(window.DeductoInvestigationObjects.items.map(x=>[x.id,'art/items/'+x.image.split('/').pop()]));
const el=(tag,props={},...kids)=>{const n=Object.assign(document.createElement(tag),props);n.append(...kids);return n;};
const square=i=>'ABCDEFGH'[i&7]+((i>>3)+1),plain=o=>JSON.parse(JSON.stringify(o));
let puzzle=null,engine=null,busy=false,cells=[],hold=null,history=[];
// Everything the player has done. Saved with the finished case itself, so a later
// change to the puzzle maker cannot alter a game in progress.
let play=null;
const fresh=()=>({confirmed:{},possible:{},crossed:[],ticked:[],hints:HINTS[puzzle.difficulty],attempts:ATTEMPTS,accused:[],over:null});
let person=null,tool='maybe',lit=null,view='both',close=null;
// Boards approved in the Map Library. Without any, the starter boards are used.
let mine=[];
const library=fetch('/api/deducto/play/boards?size=8').then(r=>r.ok?r.json():{boards:[]}).then(d=>{mine=(d.boards||[]).flatMap(window.DeductoPlayBoards.fromSaved);}).catch(()=>{}).then(()=>{
 const group=(label,list)=>{const g=el('optgroup',{label});g.append(...list.map(b=>el('option',{value:b.id,textContent:b.name})));return g;};
 if(mine.length)$('plan').append(group('Your floor plans',mine));$('plan').append(group('Starter boards',window.DeductoPlayBoards.list));
});

const marks=()=>({confirmed:plain(engine.state.confirmed),possible:Object.fromEntries(Object.entries(engine.state.possible).map(([k,s])=>[k,[...s]])),crossed:[...engine.state.manualXs]});
function restore(m){
 engine.state.confirmed=plain(m.confirmed);engine.state.possible=Object.fromEntries(Object.entries(m.possible).map(([k,l])=>[k,new Set(l)]));
 engine.state.manualXs.clear();m.crossed.forEach(i=>engine.state.manualXs.add(i));
}
function save(){Object.assign(play,marks());try{localStorage.setItem(SAVE,JSON.stringify({puzzle,play}));}catch{}}
const say=t=>{$('say').textContent=t;};
const first=id=>puzzle.people.find(p=>p.id===id).first;
const allRight=()=>puzzle.people.every((p,k)=>engine.state.confirmed[p.id]?.index===puzzle.where[k]);
const locked=()=>busy||!puzzle||!!play.over||allRight();
function face(p,cls=''){
 const n=p.portrait,s=el('i',{className:'face '+cls});
 s.style.backgroundImage=`url(art/${p.gender}.webp)`;s.style.backgroundPosition=`${n%5*25}% ${Math.floor(n/5)*220/940*100}%`;return s;
}

function start(p,saved){
 puzzle=p;history=[];lit=null;tool='maybe';
 const pair=[puzzle.culprit,puzzle.victim].map(k=>puzzle.people[k].id);
 engine=window.DeductoPlacementEngine.create({rows:8,columns:8,cells:puzzle.cells,people:puzzle.people,culpritId:pair[0],victimId:pair[1]});
 puzzle.objects.forEach(o=>engine.placeObject({...o,id:o.objectId}));
 play=saved||fresh();restore(play);person=puzzle.people.find(q=>!engine.state.confirmed[q.id])?.id||puzzle.people[0].id;
 $('difficulty').value=puzzle.difficulty;
 $('case-name').textContent=puzzle.saved?puzzle.boardName:'The '+puzzle.boardName.toLowerCase()+' case';
 const n=puzzle.people.length;
 $('story').textContent=`${n} people were in the house when it happened. Two of them, the victim and the culprit, were alone together in one room, and no other room held exactly two people. Work out where everyone stood.`;
 $('lines').textContent=n===8?'Every row and every column holds exactly one person.':`No two people share a row or a column. With ${n} people, the other rows and columns stay empty.`;
 close=null;setArt();buildBoard();buildClues();draw();save();
 say(saved?'Welcome back. Your puzzle is as you left it.':`Pick a character, then tap a square where ${first(person)} might have been.`);
}
// Places the picture and the grid as they were lined up in the board editor.
// Close up enlarges both together until the grid fills the frame.
function setArt(){
 const a=puzzle.art,img=$('art'),frame=$('frame');close??=frame.clientWidth<560;
 const g=a?.grid||{x:5,y:5,scale:95},k=!a||close?94/g.scale:1,x=!a||close?5.5:g.x,y=!a||close?5.5:g.y,on=!!a&&view!=='rooms';
 const put=(n,l,t,w,h)=>Object.assign(n.style,{left:l+'%',top:t+'%',width:w+'%',height:h+'%'});
 put($('plot'),x,y,g.scale*k,g.scale*k);
 if(a){put(img,x+(a.image.left-g.x)*k,y+(a.image.top-g.y)*k,a.image.width*k,a.image.height*k);if(img.getAttribute('src')!==a.url)img.src=a.url;}else img.removeAttribute('src');
 img.hidden=!on;frame.classList.toggle('art',on);frame.classList.toggle('picture',on&&view==='picture');
 $('views').hidden=!a;$('zoom').textContent=close?'Show whole picture':'Close up';
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view));
}
$('art').onerror=()=>{if(!puzzle?.art)return;puzzle.art=null;setArt();say('The floor plan picture could not be loaded, so the plain board is shown.');};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;setArt();});
$('zoom').onclick=()=>{close=!close;setArt();};
function buildBoard(){
 const seen=new Set(),room=i=>puzzle.cells[i]?.roomId;
 cells=puzzle.cells.map((c,i)=>{
  const o=puzzle.objects.find(x=>x.row===c.row&&x.column===c.column),n=el('button',{className:'cell',type:'button',tabIndex:i?-1:0});
  n.setAttribute('role','gridcell');n.dataset.type=c.roomType;n.dataset.i=i;if(c.roomColor)n.style.setProperty('--floor',c.roomColor);if(!puzzle.open[i]&&!o&&c.roomType!=='void'&&c.roomType!=='corridor')n.classList.add('shut');
  if(c.column<7&&room(i)!==room(i+1))n.classList.add('wall-e');
  if(c.row<7&&room(i)!==room(i+8))n.classList.add('wall-s');
  if(!seen.has(c.roomId)&&c.roomType!=='corridor'&&c.roomType!=='void'){seen.add(c.roomId);n.append(el('span',{className:'room',textContent:c.roomName}));}
  if(o)n.append(el('img',{className:'item',src:image.get(o.objectId),alt:''}),el('span',{className:'tag',textContent:o.label}));
  n.append(el('span',{className:'marks'}));return n;
 });
 $('board').replaceChildren(...cells);
}
function buildClues(){
 $('clues').replaceChildren(...puzzle.clues.map((q,k)=>{
  const tick=el('input',{type:'checkbox',id:'tick-'+k,checked:play.ticked.includes(k)}),label=el('label',{},tick),text=el('button',{type:'button',textContent:q.text});
  tick.setAttribute('aria-label','Done with clue '+(k+1));
  tick.onchange=()=>{play.ticked=tick.checked?[...play.ticked,k]:play.ticked.filter(x=>x!==k);draw();save();};
  text.onclick=()=>{lit=lit===k?null:k;if(lit!==null&&!locked())person=puzzle.people[q.person].id;draw();};
  return el('li',{},label,text);
 }));
}
function draw(){
 const over=locked();
 $('people').replaceChildren(...puzzle.people.map(p=>{
  const b=el('button',{type:'button',className:engine.state.confirmed[p.id]?'done':'',title:p.name+', '+p.occupation},face(p),p.first);
  b.setAttribute('aria-pressed',p.id===person);b.setAttribute('aria-label',p.name+', '+p.occupation+(engine.state.confirmed[p.id]?', placed':''));
  b.onclick=()=>{person=p.id;draw();say(`${p.name}, ${p.occupation.toLowerCase()}.`);$('people').querySelector('[aria-pressed=true]').focus({preventScroll:true});};
  return b;
 }));
 const target=lit===null?null:puzzle.objects[puzzle.clues[lit].item];
 cells.forEach((n,i)=>{
  const c=puzzle.cells[i],o=puzzle.objects.find(x=>x.row===c.row&&x.column===c.column),s=puzzle.open[i]?engine.status(i):{kind:'closed'},m=n.querySelector('.marks');
  n.classList.toggle('x',s.kind==='manual-x'||s.kind==='automatic-x');n.classList.toggle('auto',s.kind==='automatic-x');n.classList.toggle('lit',!!target&&o===target);
  const who=s.kind==='confirmed'?[s.personId]:s.kind==='possible'?s.personIds:[],folk=who.map(id=>puzzle.people.find(p=>p.id===id));
  m.className='marks'+(s.kind==='possible'?' maybes':'');
  m.replaceChildren(...folk.map(p=>face(p,s.kind==='confirmed'?'stand':p.id===person?'me':'')));
  n.setAttribute('aria-label',[square(i),c.roomName,o?.label,s.kind==='confirmed'?folk[0].first+' placed':s.kind==='possible'?'maybe '+folk.map(p=>p.first).join(', '):s.kind.endsWith('-x')?'crossed out':''].filter(Boolean).join(', '));
 });
 [...$('clues').children].forEach((li,k)=>{li.classList.toggle('ticked',play.ticked.includes(k));li.lastChild.setAttribute('aria-pressed',lit===k);});
 document.querySelectorAll('[data-tool]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.tool===tool);b.disabled=over;});
 $('undo').disabled=over||!history.length;$('hint').disabled=over||!play.hints;$('hint').textContent=`Hint (${play.hints})`;
 drawEnding();
}
function act(i,how){
 if(locked())return;
 const o=puzzle.objects.find(x=>x.row===i>>3&&x.column===(i&7));
 if(o)return say(`That is the ${o.label.toLowerCase()}. Nobody can stand on it.`);
 if(!puzzle.open[i])return say('Nobody could have stood there.');
 const s=engine.status(i),before=marks(),name=first(person);let r,done;
 if(s.kind==='confirmed'){
  if(s.personId!==person){person=s.personId;draw();return say(`${first(person)} is placed here. Tap again to pick them up.`);}
  r=engine.unconfirm(person);done=`${name} is off the board again.`;
 }else if(s.kind==='automatic-x')return say('Someone placed in this row or column rules this square out.');
 else if(how==='cross'){r=engine.toggleManualX(i);done=s.kind==='manual-x'?'Cross removed.':square(i)+' crossed out.';if(!r.ok)done='Clear the “maybe” marks here first.';}
 else if(s.kind==='manual-x')return say('You crossed this square out. Use Cross out to clear it first.');
 else if(engine.state.confirmed[person])return say(`${name} is already placed. Tap their square to pick them up.`);
 else if(how==='place'){if(!engine.state.possible[person]?.has(i))engine.togglePossible(person,i);r=engine.confirm(person,i);done=`${name} is placed in ${square(i)}. Their row and column are crossed off.`;}
 else{r=engine.togglePossible(person,i);done=r.marked?`${name} may have been in ${square(i)}.`:`${name} is no longer marked in ${square(i)}.`;}
 if(!r.ok){restore(before);return say(done&&how==='cross'?done:r.reason);}
 history.push(before);
 if(how==='place'&&s.kind!=='confirmed'){const next=puzzle.people.find(p=>!engine.state.confirmed[p.id]);
  if(next)person=next.id;else done=allRight()?'Everyone is in the right place.':'Everyone is placed, but at least one person is in the wrong square.';}
 save();draw();say(done);
 if(allRight())$('ending').scrollIntoView({block:'nearest'});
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
 if(play.over){
  const won=play.over==='won',again=el('button',{type:'button',className:'main',textContent:'New puzzle',onclick:()=>fetchPuzzle()});
  box.replaceChildren(el('h2',{textContent:won?'Case solved':'The culprit got away'}),el('p',{textContent:`${culprit.name} was alone with ${victim.name} in the ${room}.`+(won?` You named the culprit on attempt ${play.accused.length}.`:'')}),again);return;
 }
 const left=ATTEMPTS-play.accused.length,choices=el('div',{className:'choices'},...puzzle.people.filter(p=>p!==victim).map(p=>{
  const b=el('button',{type:'button',disabled:play.accused.includes(p.id)},face(p),p.first);b.onclick=()=>accuse(p);return b;}));
 box.replaceChildren(el('h2',{textContent:`The victim was ${victim.name}`}),el('p',{textContent:`Who was the culprit? You have ${left} ${left===1?'attempt':'attempts'} left.`}),choices);
}
function accuse(p){
 if(play.over||!allRight())return;play.accused.push(p.id);
 if(p===puzzle.people[puzzle.culprit])play.over='won';else if(play.accused.length>=ATTEMPTS)play.over='lost';
 save();draw();say(play.over==='won'?'You got it.':play.over?'That was your last attempt.':`${p.first} was not alone with the victim.`);
}
async function fetchPuzzle(){
 if(busy)return;busy=true;$('wait').hidden=false;$('new').disabled=true;if(puzzle)draw();
 try{
  await library;
  const all=[...mine,...window.DeductoPlayBoards.list],one=all.find(b=>b.id===$('plan').value);
  const next=await window.DeductoPuzzleClient.make({difficulty:$('difficulty').value,seed:crypto.getRandomValues(new Uint32Array(1))[0]|0,avoid:puzzle?.boardId,choices:one?[one]:mine.length?mine:null});
  if(!next)throw new Error('none');busy=false;start(next);scrollTo(0,0);
 }catch(e){busy=false;if(puzzle)draw();console.error(e);say('No puzzle could be made this time. Try again, or pick another floor plan or difficulty.');}
 $('wait').hidden=true;$('new').disabled=false;
}
$('cols').append(...[...'ABCDEFGH'].map(t=>el('span',{textContent:t})));$('rows').append(...[...'12345678'].map(t=>el('span',{textContent:t})));
$('setup').onsubmit=e=>{e.preventDefault();fetchPuzzle();};
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{tool=b.dataset.tool;draw();});
$('undo').onclick=()=>{const m=history.pop();if(!m)return;restore(m);save();draw();say('Undone.');};
$('hint').onclick=hint;
// Reset replays the same case from the start. Undo brings the marks back.
$('reset').onclick=()=>{if(busy||!puzzle)return;const before=marks(),used=play.over||allRight();play=fresh();restore(play);history=used?[]:[before];lit=null;buildClues();save();draw();say('Same case, clean board.');};
const board=$('board'),at=e=>{const n=e.target.closest('.cell');return n?Number(n.dataset.i):null;};
const letGo=()=>{if(hold){clearTimeout(hold.timer);cells[hold.i]?.classList.remove('holding');}hold=null;};
let held=false;
board.onpointerdown=e=>{held=false;const i=at(e);if(i===null||e.button||locked()||!puzzle.open[i]||engine.status(i).kind==='confirmed')return;
 cells[i].classList.add('holding');hold={i,timer:setTimeout(()=>{letGo();held=true;act(i,'place');},1000)};};
for(const t of ['pointerup','pointercancel','pointerleave'])board.addEventListener(t,letGo);
board.onpointermove=e=>{if(hold&&document.elementFromPoint(e.clientX,e.clientY)?.closest('.cell')!==cells[hold.i])letGo();};
board.onclick=e=>{const i=at(e);if(held){held=false;return;}if(i!==null)act(i,tool);};
board.oncontextmenu=e=>{e.preventDefault();const i=at(e);if(i!==null&&e.pointerType!=='touch'&&!held)act(i,'cross');};
board.onkeydown=e=>{const i=at(e),to={ArrowUp:i-8,ArrowDown:i+8,ArrowLeft:i&7?i-1:i,ArrowRight:(i&7)<7?i+1:i}[e.key];
 if(to!==undefined){e.preventDefault();if(cells[to]){cells[i].tabIndex=-1;cells[to].tabIndex=0;cells[to].focus();}}
 else if(e.key==='x'||e.key==='X')act(i,'cross');else if(e.key==='p'||e.key==='P')act(i,'place');};
function load(){try{const s=JSON.parse(localStorage.getItem(SAVE));return s?.puzzle?.version===1&&s.play?s:null;}catch{return null;}}
const saved=load();
if(saved)start(saved.puzzle,saved.play);else fetchPuzzle();
}
