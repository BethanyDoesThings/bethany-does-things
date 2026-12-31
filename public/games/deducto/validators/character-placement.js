(function(root){'use strict';
// Builds a hidden arrangement that obeys the room rule. Pure logic, no page access.
const isRoom=c=>c.countsAsRoom!==false;
// Rows, columns and rooms belong to a floor.
const rowOf=c=>(c.floor??'')+'|'+c.row,columnOf=c=>(c.floor??'')+'|'+c.column,roomName=c=>(c.floor??'')+'|'+c.roomId;

// Largest number of squares that can be chosen with no shared row or column.
function matching(cells,indices){
 const byRow=new Map(),owner=new Map();
 for(const i of indices){const r=rowOf(cells[i]);if(!byRow.has(r))byRow.set(r,new Set());byRow.get(r).add(columnOf(cells[i]));}
 let size=0;
 for(const row of byRow.keys()){
  const seen=new Set();
  const augment=r=>{for(const c of byRow.get(r)){if(seen.has(c))continue;seen.add(c);if(!owner.has(c)||augment(owner.get(c))){owner.set(c,r);return true;}}return false;};
  if(augment(row))size++;
 }
 return size;
}

// Room occupancy is not capped. Only rows and columns bound the cast.
function capacity(cells,eligible){
 const usable=cells.map((c,i)=>i).filter(eligible),rows=new Set(),cols=new Set(),rooms=new Set();let open=false;
 usable.forEach(i=>{const c=cells[i];rows.add(rowOf(c));cols.add(columnOf(c));if(isRoom(c))rooms.add(roomName(c));else open=true;});
 return {rows:rows.size,columns:cols.size,rooms:rooms.size,hasOpenArea:open,maximum:rooms.size?matching(cells,usable):0};
}

// Returns [{index,roomId}] with the culprit/victim pair first, or null.
// Method: choose the pair, lay everyone else out on free rows and columns, then
// swap or move people until no other room holds exactly two.
// seat(index) names the occupiable object on a square, if any. No two characters
// may be given the same one.
function find({cells,eligible,count,random=Math.random,pairLimit=200,steps=4000,seat=()=>null}){
 const clashes=list=>{const taken=new Set();let n=0;for(const i of list){const s=seat(i);if(s===null||s===undefined)continue;if(taken.has(s))n++;else taken.add(s);}return n;};
 const pick=list=>list[Math.floor(random()*list.length)];
 const shuffle=list=>{for(let i=list.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list};
 const usable=cells.map((c,i)=>i).filter(eligible),rooms=new Map();
 usable.forEach(i=>{if(!isRoom(cells[i]))return;const k=roomName(cells[i]);if(!rooms.has(k))rooms.set(k,[]);rooms.get(k).push(i);});
 const pairRooms=[...rooms.keys()].filter(k=>rooms.get(k).length>1),stats={attemptedPairs:0,searchNodes:0};
 if(count<2||count>matching(cells,usable)||!pairRooms.length)return {placements:null,...stats};
 const roomOf=i=>isRoom(cells[i])?roomName(cells[i]):null;
 for(let attempt=0;attempt<pairLimit;attempt++){
  const key=pick(pairRooms),first=pick(rooms.get(key));
  const partners=rooms.get(key).filter(i=>rowOf(cells[i])!==rowOf(cells[first])&&columnOf(cells[i])!==columnOf(cells[first])&&!clashes([first,i]));
  if(!partners.length)continue;
  const second=pick(partners);stats.attemptedPairs++;
  const open=shuffle(usable.filter(i=>roomOf(i)!==key&&[first,second].every(p=>rowOf(cells[i])!==rowOf(cells[p])&&columnOf(cells[i])!==columnOf(cells[p]))));
  // Random starting layout: a largest row/column matching, trimmed to size.
  const at=new Map(),byRow=new Map();
  open.forEach(i=>{const c=cells[i],r=rowOf(c);at.set(r+','+c.column,i);if(!byRow.has(r))byRow.set(r,[]);byRow.get(r).push(i);});
  const owner=new Map();
  for(const row of shuffle([...byRow.keys()])){
   const seen=new Set();
   const augment=r=>{for(const i of byRow.get(r)){const col=columnOf(cells[i]);if(seen.has(col))continue;seen.add(col);if(!owner.has(col)||augment(rowOf(cells[owner.get(col)]))){owner.set(col,i);return true;}}return false;};
   augment(row);
  }
  if(owner.size<count-2)continue;
  const chosen=shuffle([...owner.values()]).slice(0,count-2);
  const usedRows=new Set(chosen.map(i=>rowOf(cells[i]))),usedCols=new Set(chosen.map(i=>columnOf(cells[i]))),totals=new Map();
  let twos=0;
  const add=(i,delta)=>{const room=roomOf(i);if(room===null)return;const before=totals.get(room)||0,after=before+delta;twos+=(after===2)-(before===2);totals.set(room,after);};
  chosen.forEach(i=>add(i,1));
  for(let step=0;step<steps&&(twos||clashes([first,second,...chosen]))&&chosen.length;step++){
   stats.searchNodes++;
   let k=Math.floor(random()*chosen.length);
   for(let tries=0;tries<8&&totals.get(roomOf(chosen[k]))!==2;tries++)k=Math.floor(random()*chosen.length);
   const old=chosen[k],from=cells[old];let changes;
   if(random()<0.5){
    const next=pick(open),to=cells[next];
    if(next===old||(rowOf(to)!==rowOf(from)&&usedRows.has(rowOf(to)))||(columnOf(to)!==columnOf(from)&&usedCols.has(columnOf(to))))continue;
    changes=[[k,next]];
   }else{
    const j=Math.floor(random()*chosen.length);if(j===k)continue;const other=cells[chosen[j]];
    if((other.floor??'')!==(from.floor??''))continue;   // columns cannot be traded between floors
    const x=at.get(rowOf(from)+','+other.column),y=at.get(rowOf(other)+','+from.column);
    if(x===undefined||y===undefined)continue;
    changes=[[k,x],[j,y]];
   }
   const before=twos+clashes([first,second,...chosen]),previous=changes.map(([n])=>[n,chosen[n]]);
   const apply=list=>{list.forEach(([n])=>{add(chosen[n],-1);usedRows.delete(rowOf(cells[chosen[n]]));usedCols.delete(columnOf(cells[chosen[n]]));});
    list.forEach(([n,i])=>{chosen[n]=i;add(i,1);usedRows.add(rowOf(cells[i]));usedCols.add(columnOf(cells[i]));});};
   apply(changes);
   if(twos+clashes([first,second,...chosen])>before&&random()>0.02)apply(previous);
  }
  if(!twos&&!clashes([first,second,...chosen]))return {placements:[first,second,...chosen].map(i=>({index:i,roomId:cells[i].roomId})),...stats};
 }
 return {placements:null,...stats};
}

// Automatic cast size: the largest for which an arrangement is actually found.
function largest({cells,eligible,random=Math.random}){
 for(let count=capacity(cells,eligible).maximum;count>=3;count--)
  if(find({cells,eligible,count,random,pairLimit:60,steps:2000}).placements)return count;
 return 0;
}
root.DeductoCharacterPlacement=Object.freeze({capacity,find,largest,version:'1.1.0'});
})(typeof self!=='undefined'?self:window);
