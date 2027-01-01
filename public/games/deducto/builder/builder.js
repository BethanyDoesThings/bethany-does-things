(function(){'use strict';
const D=window.DeductoBoardData,$=id=>document.getElementById(id),MAPS='/api/deducto/maps',LIMIT=10*1024*1024;
const el=(tag,props={},...kids)=>{const n=Object.assign(document.createElement(tag),props);n.append(...kids);return n;};
let board=D.newBoard(20),floorKey='GF',step='picture',tool='box',thing='add',room=null,item=null,strength=45,lines='#ffffff',hand=false,corner=0,redraw=false;
let past=[],future=[],saved=board,lastTag='',lastAt=0,busy=false,drag=null,cursor=null,over=null,view={k:1,x:0,y:0},first=true;
const canvas=$('board'),ctx=canvas.getContext('2d'),images=new Map(),touches=new Map(),held=new Set();
const floor=()=>board.floors[floorKey],size=()=>board.size;
const say=(text,bad=false)=>{$('say').textContent=text;$('say').classList.toggle('bad',bad);};
const copyOf=b=>({...b,grid:{...b.grid},floors:Object.fromEntries(Object.entries(b.floors).map(([k,f])=>[k,{...f,box:{...f.box},cells:f.cells.slice(),spaces:f.spaces.slice(),features:f.features.slice()}]))});

// Every change goes through here. Typing in one box counts as one step to undo.
function edit(change,{tag='',quiet=false}={}){
 const next=copyOf(board);change(next.floors[floorKey],next);
 if(!tag||tag!==lastTag||Date.now()-lastAt>1500){past.push(board);if(past.length>200)past.shift();}
 lastTag=tag;lastAt=Date.now();future=[];board=next;if(quiet){buttons();paint();}else show();
}
function jump(from,to){const b=from.pop();if(!b)return;held.clear();to.push(board);board=b;lastTag='';if(!board.floors[floorKey])floorKey=Object.keys(board.floors)[0];$('name').value=board.name;show();}
const dirty=()=>board!==saved;

// ---- picture ----
function picture(f=floor()){
 if(!f.art)return null;let img=images.get(f.art.url);
 if(!img){img=new Image();img.onload=()=>{if(floor().art?.url===f.art.url){if(first)fit();paint();}};img.onerror=()=>{img.failed=true;say('The saved picture could not be loaded. The grid and rooms are still here.',true);};img.src=f.art.url;images.set(f.art.url,img);}
 return img.complete&&img.naturalWidth?img:null;
}
const dims=()=>{const f=floor(),img=picture();return f.art?(img?[img.naturalWidth,img.naturalHeight]:[f.art.w,f.art.h]):[1000,1000];};
async function shrink(file){
 const url=URL.createObjectURL(file),img=new Image();
 try{await new Promise((ok,no)=>{img.onload=ok;img.onerror=()=>no(new Error('That picture could not be opened. Try saving it as PNG or JPEG.'));img.src=url;});}catch(e){URL.revokeObjectURL(url);throw e;}
 const most=Math.max(img.naturalWidth,img.naturalHeight);if(file.size<=LIMIT&&most<=5000)return {file,url,w:img.naturalWidth,h:img.naturalHeight};
 const k=Math.min(1,4000/most),c=el('canvas',{width:Math.round(img.naturalWidth*k),height:Math.round(img.naturalHeight*k)});c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
 const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.9));if(!blob||blob.size>LIMIT)throw new Error('That picture is too large. Use one under 10 MB.');
 const small=new File([blob],file.name.replace(/\.\w+$/,'')+'.jpg',{type:blob.type});return {file:small,url:URL.createObjectURL(blob),w:c.width,h:c.height};
}
async function setPicture(file){
 if(!file)return;if(!/^image\/(png|jpeg|webp|avif)$/.test(file.type)){say('Choose a PNG, JPEG, WebP or AVIF picture.',true);return;}
 try{const {url,w,h,file:use}=await shrink(file),had=!!floor().art;
  edit((f,b)=>{f.art={url,file:use,fileName:use.name||'Floor plan',w,h};if(!had)f.box={l:.05,t:.05,r:.95,b:.95};b.moved=true;});first=true;fit();
  say(had?'Picture replaced. Your rooms and grid stayed where they were.':floor().spaces.length?'Picture added. This floor already has rooms on it.':'Picture added. Next, line up the grid.');if(!had&&!floor().spaces.length)go('grid');
 }catch(e){say(e.message,true);}
 $('file').value='';
}

// ---- drawing ----
const toWorld=(x,y)=>[(x-view.x)/view.k,(y-view.y)/view.k];
function frame(f=floor(),[w,h]=dims()){return {x:f.box.l*w,y:f.box.t*h,w:(f.box.r-f.box.l)*w,h:(f.box.b-f.box.t)*h};}
function fit(){const r=canvas.getBoundingClientRect(),[w,h]=dims(),pad=14;if(!r.width)return;view.k=Math.min((r.width-pad*2)/w,(r.height-pad*2-56)/h);view.x=(r.width-w*view.k)/2;view.y=Math.max(pad,(r.height-56-h*view.k)/2);first=!!floor().art&&!picture();paint();}
function zoomAt(by,x,y){const r=canvas.getBoundingClientRect();x??=r.width/2;y??=r.height/2;const k=Math.max(.05,Math.min(20,view.k*by));view.x=x-(x-view.x)*k/view.k;view.y=y-(y-view.y)*k/view.k;view.k=k;paint();}
let queued=false;function paint(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;draw();});}}
const boxOf=(a,b)=>{const n=size(),x0=Math.min(a%n,b%n),x1=Math.max(a%n,b%n),y0=Math.min(Math.floor(a/n),Math.floor(b/n)),y1=Math.max(Math.floor(a/n),Math.floor(b/n)),out=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)out.push(y*n+x);return out;};
const chosen=()=>drag?.squares||(cursor?boxOf(cursor.a,cursor.b):[]);
const HANDLES=[['l','t'],['','t'],['r','t'],['r',''],['r','b'],['','b'],['l','b'],['l','']];
const handleAt=(g,[a,b])=>[g.x+(a==='l'?0:a==='r'?g.w:g.w/2),g.y+(b==='t'?0:b==='b'?g.h:g.h/2)];
function draw(){
 const r=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1,W=Math.round(r.width*dpr),H=Math.round(r.height*dpr);if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,r.width,r.height);
 const f=floor(),n=size(),[w,h]=dims(),img=picture(),g=frame(),X=v=>v*view.k+view.x,Y=v=>v*view.k+view.y,cw=g.w/n*view.k,ch=g.h/n*view.k,gx=X(g.x),gy=Y(g.y);
 if(img)ctx.drawImage(img,X(0),Y(0),w*view.k,h*view.k);else{ctx.fillStyle='#efe9dc';ctx.fillRect(X(0),Y(0),w*view.k,h*view.k);}
 const rooms=step==='rooms'||step==='things'||step==='check',spaces=new Map(f.spaces.map(s=>[s.id,s])),at=i=>[gx+(i%n)*cw,gy+Math.floor(i/n)*ch];
 if(rooms){
  ctx.globalAlpha=strength/100;
  f.cells.forEach((c,i)=>{const s=spaces.get(c.spaceId),[x,y]=at(i);if(s){ctx.fillStyle=s.color||'#c9b89a';ctx.fillRect(x,y,cw+.5,ch+.5);}});
  ctx.globalAlpha=1;
  // Blocked squares are hatched. Squares outside every room are dimmed.
  f.cells.forEach((c,i)=>{const [x,y]=at(i);
   if(D.isBlocked(c)){ctx.strokeStyle='#7a0f35';ctx.lineWidth=Math.max(1.5,cw*.07);ctx.beginPath();ctx.moveTo(x+cw*.2,y+ch*.2);ctx.lineTo(x+cw*.8,y+ch*.8);ctx.moveTo(x+cw*.8,y+ch*.2);ctx.lineTo(x+cw*.2,y+ch*.8);ctx.stroke();}
   else if(!spaces.has(c.spaceId)){ctx.fillStyle='#10081e88';ctx.fillRect(x,y,cw+.5,ch+.5);}});
 }
 ctx.strokeStyle=step==='grid'||step==='picture'?lines:'#2a183899';ctx.globalAlpha=step==='picture'?.35:step==='grid'?.9:.6;ctx.lineWidth=1;ctx.beginPath();
 for(let i=0;i<=n;i++){ctx.moveTo(gx+i*cw,gy);ctx.lineTo(gx+i*cw,gy+n*ch);ctx.moveTo(gx,gy+i*ch);ctx.lineTo(gx+n*cw,gy+i*ch);}ctx.stroke();ctx.globalAlpha=1;
 if(rooms){
  ctx.strokeStyle='#1b1030';ctx.lineWidth=Math.max(2,Math.min(5,cw*.1));ctx.lineCap='round';ctx.beginPath();
  f.cells.forEach((c,i)=>{const [x,y]=at(i),right=i%n<n-1?f.cells[i+1].spaceId:null,down=i+n<n*n?f.cells[i+n].spaceId:null;
   if(c.spaceId!==right){ctx.moveTo(x+cw,y);ctx.lineTo(x+cw,y+ch);}if(c.spaceId!==down){ctx.moveTo(x,y+ch);ctx.lineTo(x+cw,y+ch);}
   if(c.spaceId&&i%n===0){ctx.moveTo(x,y);ctx.lineTo(x,y+ch);}if(c.spaceId&&i<n){ctx.moveTo(x,y);ctx.lineTo(x+cw,y);}});ctx.stroke();
  if(step!=='rooms')for(const x of f.features){ctx.fillStyle=x.charactersCanStand===false?'#7a0f3566':'#0b6b6b55';ctx.strokeStyle=x.id===item?'#ff2fa8':'#fff';ctx.lineWidth=x.id===item?4:2;for(const p of x.footprint){const [a,b]=at(p.y*n+p.x);ctx.fillRect(a,b,cw,ch);ctx.strokeRect(a+2,b+2,cw-4,ch-4);}}
  ctx.textAlign='center';ctx.textBaseline='middle';
  // A name sits in the middle of its squares, on two lines or smaller if the room is narrow.
  const label=(text,squares,ink='#2a1838',paper='#ffffffe0')=>{
   if(!squares.length||!text)return;const xs=squares.map(i=>i%n),ys=squares.map(i=>Math.floor(i/n)),wide=(Math.max(...xs)-Math.min(...xs)+1)*cw-4,on=new Set(squares);
   const mx=(Math.max(...xs)+Math.min(...xs)+1)/2,my=(Math.max(...ys)+Math.min(...ys)+1)/2;let px=gx+mx*cw,py=gy+my*ch;
   if(!on.has(Math.min(n-1,Math.floor(my))*n+Math.min(n-1,Math.floor(mx)))){const near=squares.reduce((a,b)=>Math.hypot(b%n+.5-mx,Math.floor(b/n)+.5-my)<Math.hypot(a%n+.5-mx,Math.floor(a/n)+.5-my)?b:a);px=gx+(near%n+.5)*cw;py=gy+(Math.floor(near/n)+.5)*ch;}
   let font=Math.max(11,Math.min(17,cw*.5)),rows=[text];const set=()=>{ctx.font=`900 ${font}px Nunito,system-ui,sans-serif`;},most=()=>Math.max(...rows.map(r=>ctx.measureText(r).width))+8;set();
   if(most()>wide&&text.includes(' ')){const w=text.split(' ');let best=1;for(let k=1;k<w.length;k++)if(Math.abs(w.slice(0,k).join(' ').length-w.slice(k).join(' ').length)<Math.abs(w.slice(0,best).join(' ').length-w.slice(best).join(' ').length))best=k;rows=[w.slice(0,best).join(' '),w.slice(best).join(' ')];}
   while(most()>wide&&font>8){font--;set();}
   const t=most(),tall=font*1.2*rows.length+4;ctx.fillStyle=paper;ctx.beginPath();ctx.roundRect(px-t/2,py-tall/2,t,tall,5);ctx.fill();ctx.fillStyle=ink;rows.forEach((r,k)=>ctx.fillText(r,px,py+(k-(rows.length-1)/2)*font*1.2+1));};
  const mine={};f.cells.forEach((c,i)=>{if(c.spaceId)(mine[c.spaceId]??=[]).push(i);});for(const s of f.spaces)label(s.name,mine[s.id]||[]);
  if(step==='things')for(const x of f.features)if(x.id===item||cw>26)label(x.name,x.footprint.map(p=>p.y*n+p.x),'#fff','#7a0f35d8');
  const picked=step==='rooms'&&room&&mine[room]||[];if(picked.length){const on=new Set(picked);ctx.strokeStyle='#ff2fa8';ctx.lineWidth=4;ctx.beginPath();for(const i of picked){const [x,y]=at(i);if(!on.has(i-n)){ctx.moveTo(x,y);ctx.lineTo(x+cw,y);}if(!on.has(i+n)){ctx.moveTo(x,y+ch);ctx.lineTo(x+cw,y+ch);}if(i%n===0||!on.has(i-1)){ctx.moveTo(x,y);ctx.lineTo(x,y+ch);}if(i%n===n-1||!on.has(i+1)){ctx.moveTo(x+cw,y);ctx.lineTo(x+cw,y+ch);}}ctx.stroke();}
  ctx.fillStyle='#ffffff99';ctx.strokeStyle='#ff2fa8';ctx.lineWidth=2;for(const i of new Set([...step==='rooms'?held:[],...chosen()])){const [x,y]=at(i);ctx.fillRect(x,y,cw,ch);ctx.strokeRect(x+1,y+1,cw-2,ch-2);}
 }
 if(step==='grid'){
  ctx.strokeStyle='#ff2fa8';ctx.lineWidth=3;ctx.strokeRect(gx,gy,n*cw,n*ch);
  for(const q of HANDLES){const [x,y]=handleAt(g,q);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(X(x),Y(y),8,0,7);ctx.fill();ctx.stroke();}
 }
}

// ---- working on the board ----
function squareAt(x,y,clamp=false){const g=frame(),n=size(),[wx,wy]=toWorld(x,y);let c=Math.floor((wx-g.x)/g.w*n),r=Math.floor((wy-g.y)/g.h*n);if(clamp){c=Math.max(0,Math.min(n-1,c));r=Math.max(0,Math.min(n-1,r));}return c<0||r<0||c>=n||r>=n?null:r*n+c;}
const pos=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
function apply(squares){
 if(!squares.length)return;const key=floorKey,n=size();
 if(step==='rooms'){
  if(tool==='pick'){const id=floor().cells[squares.at(-1)].spaceId;room=id;show();if(id)$('rooms').querySelector('.on')?.scrollIntoView({block:'nearest'});return;}
  if(tool==='erase'){if(!squares.some(i=>floor().cells[i].spaceId))return;edit(f=>{for(const i of squares)f.cells[i]=D.empty(key,i%n,Math.floor(i/n));});return;}
  const s=floor().spaces.find(s=>s.id===room);
  // With no room chosen, squares are selected first and named afterwards.
  if(!s){if(squares.length===1&&held.has(squares[0]))held.delete(squares[0]);else squares.forEach(i=>held.add(i));show();say(held.size?held.size+(held.size===1?' square':' squares')+' selected.':'Nothing selected.');return;}
  if(squares.every(i=>floor().cells[i].spaceId===s.id))return;
  edit(f=>{for(const i of squares)f.cells[i]=D.assign(f.cells[i],s);});say(s.name+' has '+floor().cells.filter(c=>c.spaceId===s.id).length+' squares.');
 }
 if(step==='things'){
  if(redraw&&item){edit(f=>D.changeFeature(f,item,{footprint:D.footprint(f,n,squares)}));redraw=false;show();say('Moved.');return;}
  if(thing==='add'){
   const hit=squares.length===1&&floor().features.find(x=>x.footprint.some(p=>p.y*n+p.x===squares[0]));if(hit){item=hit.id;show();return;}
   edit(f=>{item=D.addFeature(f,key,n,{name:'New item'},squares).id;});const input=$('things').querySelector('.edit input');input?.focus();input?.select();say('Item added. Give it a name.');return;}
  const on=thing==='block',loose=squares.filter(i=>!floor().cells[i].spaceId).length;if(loose===squares.length){say('Those squares are not in a room, so nobody can stand there already.');return;}
  edit(f=>{for(const i of squares)f.cells[i]=D.block(f.cells[i],on);});
 }
}
const moveBox=(box,what,dx,dy)=>{const b={...box},least=.02;if(what==='move'){b.l+=dx;b.r+=dx;b.t+=dy;b.b+=dy;return b;}
 if(what.includes('l'))b.l=Math.min(b.r-least,b.l+dx);if(what.includes('r'))b.r=Math.max(b.l+least,b.r+dx);if(what.includes('t'))b.t=Math.min(b.b-least,b.t+dy);if(what.includes('b'))b.b=Math.max(b.t+least,b.b+dy);return b;};
function grab(x,y){const g=frame();let best=null;for(const q of HANDLES){const [hx,hy]=handleAt(g,q),d=Math.hypot(hx*view.k+view.x-x,hy*view.k+view.y-y);if(d<22&&(!best||d<best.d))best={d,what:q.join('')};}if(best)return best.what;const [wx,wy]=toWorld(x,y);return wx>=g.x&&wx<=g.x+g.w&&wy>=g.y&&wy<=g.y+g.h?'move':null;}
canvas.onpointerdown=e=>{
 const [x,y]=pos(e);touches.set(e.pointerId,[x,y]);canvas.setPointerCapture(e.pointerId);cursor=null;
 if(touches.size===2){if(drag?.before)board=drag.before;drag={pinch:true};paint();return;}
 if(touches.size>2)return;
 if(hand||e.button===1||step==='picture'||step==='check'){drag={pan:[x,y]};e.preventDefault();return;}
 if(e.button!==0)return;
 if(step==='grid'){
  if(corner){const [wx,wy]=toWorld(x,y),[w,h]=dims(),p=[wx/w,wy/h];
   if(corner===1){corner=p;cornerNote();}else{const [a,b]=[corner,p],box={l:Math.min(a[0],b[0]),r:Math.max(a[0],b[0]),t:Math.min(a[1],b[1]),b:Math.max(a[1],b[1])};if(box.r-box.l<.02||box.b-box.t<.02){say('Those two corners are too close together. Click the bottom-right corner.',true);return;}corner=0;edit((f,b)=>{f.box=box;b.moved=true;});cornerNote();say('Grid set. Fine-tune it with the corners or the small steps.');}return;}
  const what=grab(x,y);drag=what?{what,start:[x,y],box:floor().box,before:board,squares:[]}:{pan:[x,y]};return;
 }
 const i=squareAt(x,y);if(i===null){drag={pan:[x,y]};return;}
 drag={from:i,squares:[i],brush:step==='rooms'&&tool==='brush',on:new Set([i]),last:i};paint();
};
canvas.onpointermove=e=>{
 const [x,y]=pos(e);
 if(touches.has(e.pointerId)){const was=touches.get(e.pointerId);
  if(drag?.pinch&&touches.size===2){const other=[...touches].find(([id])=>id!==e.pointerId)[1],d0=Math.hypot(was[0]-other[0],was[1]-other[1]),d1=Math.hypot(x-other[0],y-other[1]);view.x+=(x-was[0])/2;view.y+=(y-was[1])/2;if(d0>5)zoomAt(d1/d0,(x+other[0])/2,(y+other[1])/2);}
  touches.set(e.pointerId,[x,y]);}
 if(drag?.pan){view.x+=x-drag.pan[0];view.y+=y-drag.pan[1];drag.pan=[x,y];paint();return;}
 if(drag?.what){const [w,h]=dims(),box=moveBox(drag.box,drag.what,(x-drag.start[0])/view.k/w,(y-drag.start[1])/view.k/h);board=copyOf(drag.before);board.floors[floorKey].box=box;board.moved=true;paint();return;}
 if(drag?.squares){const i=squareAt(x,y,true);if(drag.brush){for(const j of path(drag.last,i))drag.on.add(j);drag.last=i;drag.squares=[...drag.on];}else drag.squares=boxOf(drag.from,i);paint();}
 const i=squareAt(x,y),c=i===null?null:floor().cells[i];if(i!==over){over=i;hint(i,c);}
 canvas.style.cursor=hand||step==='picture'||step==='check'?'grab':step==='grid'?(corner?'crosshair':{move:'move',lt:'nwse-resize',rb:'nwse-resize',rt:'nesw-resize',lb:'nesw-resize',l:'ew-resize',r:'ew-resize',t:'ns-resize',b:'ns-resize'}[grab(x,y)]||'grab'):'crosshair';
};
// A quick brush stroke skips squares, so the gap is filled in.
function path(a,b){const n=size(),ax=a%n,ay=Math.floor(a/n),dx=b%n-ax,dy=Math.floor(b/n)-ay,k=Math.max(Math.abs(dx),Math.abs(dy))||1;return Array.from({length:k+1},(_,i)=>Math.round(ay+dy*i/k)*n+Math.round(ax+dx*i/k));}
function hint(i,c){const show=c&&(step==='rooms'||step==='things');$('here').hidden=!show;if(!show)return;const n=size(),x=step==='things'&&floor().features.find(f=>f.footprint.some(p=>p.y*n+p.x===i));$('here').textContent=x?x.name+(x.charactersCanStand===false?' (nobody can stand here)':''):(floor().spaces.find(s=>s.id===c.spaceId)?.name||'Not in a room')+(D.isBlocked(c)?' (blocked)':'');}
canvas.onpointerup=canvas.onpointercancel=e=>{
 touches.delete(e.pointerId);const d=drag;if(d?.pinch){if(!touches.size)drag=null;return;}drag=null;if(!d)return;
 if(d.what){if(board!==d.before){past.push(d.before);future=[];lastTag='';show();}return;}
 if(d.squares&&e.type==='pointerup')apply(d.squares);paint();
};
canvas.onpointerleave=()=>{$('here').hidden=true;over=null;};
canvas.onwheel=e=>{e.preventDefault();zoomAt(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0015)),...pos(e));};
canvas.onkeydown=e=>{
 const by={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key],n=size();
 if(by&&step==='grid'){e.preventDefault();nudge(...by);return;}
 if(step!=='rooms'&&step!=='things')return;
 if(by){e.preventDefault();cursor??={a:0,b:0};const x=Math.max(0,Math.min(n-1,cursor.b%n+by[0])),y=Math.max(0,Math.min(n-1,Math.floor(cursor.b/n)+by[1]));cursor.b=y*n+x;if(!e.shiftKey)cursor.a=cursor.b;hint(cursor.b,floor().cells[cursor.b]);paint();}
 if((e.key==='Enter'||e.key===' ')&&cursor){e.preventDefault();apply(chosen());}
};
function nudge(dx,dy){const [w,h]=dims();edit((f,b)=>{f.box=moveBox(f.box,$('nudge-what').value,dx/w,dy/h);b.moved=true;},{tag:'nudge',quiet:true});}

// ---- side panel ----
function go(next){step=next;cursor=null;held.clear();corner=0;redraw=false;show();}
function cornerNote(){$('corners').setAttribute('aria-pressed',!!corner);$('corner-note').textContent=!corner?'':corner===1?'Click the top-left corner of the house on the picture.':'Now click the bottom-right corner.';}
const field=(text,input)=>el('label',{},text,input);
// Gives the selected squares to a room.
function fill(s){const list=[...held];held.clear();edit(f=>{for(const i of list)f.cells[i]=D.assign(f.cells[i],s);});say(list.length+(list.length===1?' square':' squares')+' added to '+s.name+'.');}
function clearRooms(){held.clear();room=item=null;edit((f,b)=>{const empty=D.newFloor(floorKey,b.size);f.cells=empty.cells;f.spaces=[];f.features=[];});tool='box';show();say('All rooms and furniture on '+floor().name+' are cleared. Press Undo to bring them back.');}
function roomCard(s,count){
 const on=s.id===room,li=el('li',{className:'row'+(on?' on':'')}),chip=el('i');chip.style.background=s.color;const label=el('span',{textContent:s.name||'No name'});
 const head=el('button',{type:'button'},chip,label,el('small',{textContent:(D.corridor(s)?'corridor, ':s.type==='exterior'?'outdoors, ':'')+count+(count===1?' square':' squares')}));head.setAttribute('aria-expanded',on);head.onclick=()=>{if(held.size){fill(s);return;}room=on?null:s.id;if(tool==='erase'||tool==='pick')tool='box';show();};li.append(head);
 if(on){
  const name=el('input',{value:s.name,maxLength:60}),type=el('select',{},...[['room','Room'],['corridor','Corridor: nobody stands here'],['exterior','Outdoors: not a room']].map(([value,textContent])=>el('option',{value,textContent}))),colour=el('input',{type:'color',value:/^#[0-9a-f]{6}$/i.test(s.color)?s.color:'#c9b89a'}),gone=el('button',{type:'button',textContent:'Delete room'});
  name.oninput=()=>{label.textContent=name.value||'No name';edit(f=>D.changeSpace(f,s.id,{name:name.value}),{tag:'name'+s.id,quiet:true});};type.value=s.type;type.onchange=()=>edit(f=>D.changeSpace(f,s.id,{type:type.value}));
  colour.oninput=()=>{chip.style.background=colour.value;edit(f=>D.changeSpace(f,s.id,{color:colour.value}),{tag:'colour'+s.id,quiet:true});};gone.onclick=()=>{room=null;edit(f=>D.removeSpace(f,floorKey,s.id));say(s.name+' deleted. Press Undo to bring it back.');};
  li.append(el('div',{className:'edit'},field('Name',name),field('Kind',type),el('div',{className:'two'},field('Colour',colour),gone)));
 }
 return li;
}
function thingCard(x){
 const on=x.id===item,li=el('li',{className:'row'+(on?' on':'')}),label=el('span',{textContent:x.name||'No name'}),head=el('button',{type:'button'},label,el('small',{textContent:x.charactersCanStand===false?'nobody stands here':x.charactersCanStand?'can stand here':'not set'}));head.setAttribute('aria-expanded',on);head.onclick=()=>{item=on?null:x.id;redraw=false;show();};li.append(head);
 if(on){
  const name=el('input',{value:x.name,maxLength:80}),type=el('select',{},...D.TYPES.map(([value,textContent])=>el('option',{value,textContent}))),stand=el('input',{type:'checkbox',checked:x.charactersCanStand===true}),move=el('button',{type:'button',textContent:redraw?'Now draw it on the board':'Move or resize'}),gone=el('button',{type:'button',textContent:'Delete item'});
  name.oninput=()=>{label.textContent=name.value||'No name';edit(f=>D.changeFeature(f,x.id,{name:name.value}),{tag:'item'+x.id,quiet:true});};type.value=x.type;type.onchange=()=>edit(f=>D.changeFeature(f,x.id,{type:type.value}));
  stand.onchange=()=>edit(f=>D.changeFeature(f,x.id,{charactersCanStand:stand.checked}));move.setAttribute('aria-pressed',redraw);move.onclick=()=>{redraw=!redraw;show();if(redraw)say('Drag over the squares where '+(x.name||'it')+' should be.');};gone.onclick=()=>{item=null;edit(f=>{f.features=f.features.filter(y=>y.id!==x.id);});say(x.name+' deleted. Press Undo to bring it back.');};
  li.append(el('div',{className:'edit'},field('Name',name),field('Kind',type),el('label',{className:'tick'},stand,'A character can stand here'),el('div',{className:'two'},move,gone)));
 }
 return li;
}
function buttons(){$('undo').disabled=!past.length;$('redo').disabled=!future.length;$('save').disabled=busy;$('save').textContent=busy?'Saving…':dirty()?'Save':board.id?'Saved':'Save';}
function show(){
 const f=floor(),n=size();buttons();
 if(room&&!f.spaces.some(s=>s.id===room))room=null;if(item&&!f.features.some(x=>x.id===item))item=null;
 document.querySelectorAll('[data-step]').forEach(b=>{if(b.dataset.step===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});document.querySelectorAll('[data-panel]').forEach(p=>{p.hidden=p.dataset.panel!==step;});
 document.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===tool));document.querySelectorAll('[data-thing]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.thing===thing));$('hand').setAttribute('aria-pressed',hand);$('tint').hidden=step==='picture'||step==='grid';
 $('drop-title').textContent=f.art?'Replace the picture':'Choose a picture';$('art-note').textContent=f.art?'Now showing: '+f.art.fileName:'No picture on '+f.name+' yet. You can also build a board without one.';$('remove-art').hidden=!f.art;
 const keys=Object.keys(board.floors);$('floor').replaceChildren(...keys.map(value=>el('option',{value,textContent:board.floors[value].name})));$('floor').value=floorKey;$('add-floor').replaceChildren(el('option',{value:'',textContent:'Choose…'}),...D.FLOORS.filter(([k])=>!board.floors[k]).map(([value,textContent])=>el('option',{value,textContent})));$('remove-floor').hidden=keys.length<2;
 $('size').value=n;cornerNote();
 const count={};for(const c of f.cells)if(c.spaceId)count[c.spaceId]=(count[c.spaceId]||0)+1;
 const now=f.spaces.find(s=>s.id===room);$('tool-note').textContent=tool==='erase'?'Drag over squares to take them out of their room.':tool==='pick'?'Click a room on the board to change its name, kind or colour.':now?'Click or drag on the board to add squares to '+now.name+'.':held.size?held.size+(held.size===1?' square':' squares')+' selected. Name the new room and press Add'+(f.spaces.length?', or click a room below to add them to it.':'.'):'Click squares, or drag across them, to select the squares of a room. Then name it and press Add.';$('fresh').hidden=!now;$('unhold').hidden=!held.size;document.querySelectorAll('.clear-rooms').forEach(b=>{b.hidden=!f.spaces.length&&!f.features.length;});$('old-rooms').hidden=!f.art||!f.spaces.length;
 $('rooms').replaceChildren(...f.spaces.map(s=>roomCard(s,count[s.id]||0)));
 $('thing-note').textContent=thing==='add'?'Drag over the squares an item covers, such as a bed or stairs. Click an item to change it.':thing==='block'?'Drag over squares where nobody can stand and no clue item can go.':'Drag over blocked squares to open them again.';
 $('things').replaceChildren(...f.features.map(thingCard));
 if(step==='check'){const all=Object.keys(board.floors).filter(k=>board.floors[k].spaces.length||k===floorKey).flatMap(k=>D.check(board,k));if(!board.name.trim())all.unshift({warn:true,text:'Give the board a name at the top of the page.'});$('notes').replaceChildren(...(all.length?all:[{text:'Every square is in a room. Nothing to fix.'}]).map(q=>el('li',{textContent:q.text,className:q.stop?'stop':q.warn?'warn':''})));$('copy').hidden=!board.id;}
 paint();
}

// ---- saving ----
async function ask(path,options){
 const r=await fetch(path,{credentials:'same-origin',cache:'no-store',...options}),text=await r.text();let d={};try{d=JSON.parse(text);}catch{}
 if(r.status===401){const e=new Error('You are signed out. Sign in using the link, then come back here and press Save again. Your work is still on this page.');e.signedOut=true;throw e;}
 if(!r.ok)throw new Error(d.error||'The server could not do that (error '+r.status+').');return d;
}
function problem(e){say(e.message+' ',true);if(e.signedOut)$('say').append(el('a',{href:'/admin/login.html',target:'_blank',textContent:'Sign in'}));}
async function tryPuzzle(map){
 const floors=Object.fromEntries(Object.entries(map.floors).map(([k,f])=>[k,{...f,features:map.architecturalFeatures.floors[k]||[]}])),boards=DeductoPlayBoards.fromSaved({id:'test',name:map.board.name,floors});
 if(!boards.length)return 'There are no rooms to stand in yet.';
 for(const b of boards)if(!await DeductoPuzzleClient.make({difficulty:'easy',seed:1,choices:[b]}))return 'No fair puzzle could be made on '+b.name+'. It may need more open squares, or at least two rooms with space for two people.';
 return '';
}
async function save(copy=false){
 if(busy)return;const stop=Object.keys(board.floors).flatMap(k=>D.check(board,k)).find(q=>q.stop);if(stop){say(stop.text,true);return;}
 busy=true;buttons();const sent=board;let note='';
 try{
  const out={...board,...(copy?{id:null,status:'draft',name:(board.name.trim()||'Untitled Deducto Map')+' copy'}:{})};
  // A board that players already get must still work after the change.
  if(out.status==='approved'){say('Checking that players can still get puzzles on this board…');const why=await tryPuzzle(D.toMap(out));if(why){out.status='draft';note=' It was taken out of the game: '+why;}}
  say('Saving…');const map=D.toMap(out),form=new FormData();form.append('name',map.board.name);form.append('map',JSON.stringify(map));
  for(const [k,f] of Object.entries(out.floors)){let file=f.art?.file;if(f.art&&!file&&copy){const r=await fetch(f.art.url,{credentials:'same-origin'});if(!r.ok)throw new Error('The picture could not be copied.');const b=await r.blob();file=new File([b],f.art.fileName,{type:b.type});}if(file)form.append('artwork_'+k,file,file.name);else if(!f.art)form.append('remove_artwork_'+k,'1');}
  const r=await ask(MAPS,{method:'POST',body:form});if(!r.ok||!r.id)throw new Error('The server did not confirm the save.');
  // Pictures are on the server now, so they are not sent again. Work done meanwhile stays unsaved.
  const settle=b=>{const c=copyOf(b);Object.assign(c,{id:r.id,status:r.status,name:copy?r.name:c.name||r.name});for(const [k,f] of Object.entries(c.floors))if(f.art?.file&&f.art===sent.floors[k]?.art)f.art={...f.art,file:null};return c;};
  const same=board===sent;board=settle(board);if(same)saved=board;
  $('name').value=board.name;history.replaceState(null,'','?editMapId='+r.id);past=[];future=[];
  say((copy?'Saved as a new board, “'+r.name+'”.':'Saved to the Map Library.')+note,!!note);
 }catch(e){say('Not saved. ',true);problem({message:'Not saved. '+e.message,signedOut:e.signedOut});}
 busy=false;show();
}
async function open(id){
 say('Opening the board…');
 try{const r=await ask(MAPS+'/'+encodeURIComponent(id));board=saved=D.fromMap(r.map,r.record);if(!board.id)board.id=id;floorKey=Object.keys(board.floors).find(k=>board.floors[k].spaces.length)||(board.floors.GF?'GF':Object.keys(board.floors)[0]);past=[];future=[];$('name').value=board.name;first=true;step='rooms';tool='box';show();fit();say('Opened. To change a room, press Edit room and click it.');}
 catch(e){problem(e);}
}

// ---- controls ----
$('size').append(...D.SIZES.map(n=>el('option',{value:n,textContent:n+' × '+n})));
document.querySelectorAll('[data-step]').forEach(b=>{b.onclick=()=>go(b.dataset.step);});
document.querySelectorAll('[data-tool]').forEach(b=>{b.onclick=()=>{tool=b.dataset.tool;hand=false;show();};});
document.querySelectorAll('[data-thing]').forEach(b=>{b.onclick=()=>{thing=b.dataset.thing;redraw=false;hand=false;show();};});
document.querySelectorAll('[data-nudge]').forEach(b=>{b.onclick=()=>nudge(...b.dataset.nudge.split(',').map(Number));});
$('undo').onclick=()=>jump(past,future);$('redo').onclick=()=>jump(future,past);$('save').onclick=()=>save();$('copy').onclick=()=>save(true);
$('name').oninput=()=>edit((f,b)=>{b.name=$('name').value;},{tag:'board-name',quiet:true});
$('file').onchange=()=>setPicture($('file').files[0]);$('drop').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('file').click();}};
addEventListener('dragover',e=>{e.preventDefault();$('drop').classList.add('over');});addEventListener('dragleave',()=>$('drop').classList.remove('over'));
addEventListener('drop',e=>{e.preventDefault();$('drop').classList.remove('over');setPicture(e.dataTransfer.files[0]);});
addEventListener('paste',e=>{const file=[...e.clipboardData?.files||[]].find(f=>f.type.startsWith('image/'));if(file){e.preventDefault();setPicture(file);}});
$('remove-art').onclick=()=>{edit((f,b)=>{f.art=null;f.box={l:.02,t:.02,r:.98,b:.98};b.moved=true;});fit();say('Picture removed. Press Undo to bring it back.');};
$('fresh').onclick=()=>{room=null;tool='box';show();say('Select the squares of the next room.');};$('unhold').onclick=()=>{held.clear();show();say('');};document.querySelectorAll('.clear-rooms').forEach(b=>{b.onclick=clearRooms;});
$('floor').onchange=()=>{held.clear();floorKey=$('floor').value;room=item=null;first=true;show();fit();};
$('add-floor').onchange=()=>{const k=$('add-floor').value;if(!k)return;edit((f,b)=>{b.floors[k]=D.newFloor(k,b.size);});floorKey=k;room=item=null;show();fit();say(floor().name+' added. Add its picture next.');};
$('remove-floor').onclick=()=>{const name=floor().name,k=floorKey;edit((f,b)=>{delete b.floors[k];floorKey=Object.keys(b.floors)[0];});fit();say(name+' deleted. Press Undo to bring it back.');};
$('size').onchange=()=>{held.clear();const n=Number($('size').value),had=floor().spaces.length;edit((f,b)=>D.resize(b,n));say('The board is now '+n+' × '+n+'.'+(had?' Your rooms were kept. Check their edges.':''));};
$('corners').onclick=()=>{corner=corner?0:1;hand=false;$('hand').setAttribute('aria-pressed',false);cornerNote();};
$('whole').onclick=()=>edit((f,b)=>{f.box={l:0,t:0,r:1,b:1};b.moved=true;});$('lines').onchange=()=>{lines=$('lines').value;paint();};
$('add-room').onsubmit=e=>{e.preventDefault();const name=$('room-name').value.trim();if(!name){$('room-name').focus();return;}const type=/corridor|hallway/i.test(name)?'corridor':/garden|patio|veranda|yard|terrace|deck|pool/i.test(name)?'exterior':'room';const list=[...held],as=type==='room'?'':type==='corridor'?' as a corridor':' as outdoors';held.clear();edit(f=>{const s=D.addSpace(f,floorKey,name,type);for(const i of list)f.cells[i]=D.assign(f.cells[i],s);room=list.length?null:s.id;});if(tool==='erase'||tool==='pick')tool='box';$('room-name').value='';show();say(name+' added'+as+(list.length?' with '+list.length+(list.length===1?' square':' squares')+'. Select the next room’s squares.':'. Now click or drag over its squares on the board.'));};
$('strength').oninput=()=>{strength=Number($('strength').value);paint();};
$('hand').onclick=()=>{hand=!hand;show();};$('in').onclick=()=>zoomAt(1.35);$('out').onclick=()=>zoomAt(1/1.35);$('fit').onclick=fit;
$('test').onclick=async()=>{$('test').disabled=true;$('test-note').textContent='Making a test puzzle…';try{const why=await tryPuzzle(D.toMap(board));$('test-note').textContent=why||'This board works: a fair puzzle was made on it. Save it, then approve it in the Map Library.';}catch(e){$('test-note').textContent='The test could not run: '+e.message;}$('test').disabled=false;};
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)&&document.activeElement.type!=='range')return;const k=e.key.toLowerCase();if(k==='z'){e.preventDefault();e.shiftKey?jump(future,past):jump(past,future);}if(k==='y'){e.preventDefault();jump(future,past);}if(k==='s'){e.preventDefault();save();}});
addEventListener('beforeunload',e=>{if(dirty())e.preventDefault();});
new ResizeObserver(()=>{if(canvas.clientWidth)fit();}).observe(canvas);document.fonts?.ready.then(paint);
show();
(async()=>{
 const id=new URLSearchParams(location.search).get('editMapId');
 try{const r=await fetch('/api/admin/auth/status',{credentials:'same-origin',cache:'no-store'}),a=await r.json();if(r.ok&&!a.authenticated){location.replace('/admin/login.html?return='+encodeURIComponent(location.pathname+location.search));return;}}catch{}
 if(id)open(id);else say('Start with a picture of your floor plan.');
})();
})();
