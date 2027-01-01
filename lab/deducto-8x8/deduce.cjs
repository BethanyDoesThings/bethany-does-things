'use strict';
// Solves the way a player would: only removes a square when a named rule rules
// it out, and never tries a guess. Input is the board view and the read clues.
// level 1: single clue, one square left, crossing off a row/column
// level 2: only one person can fill a row/column (when every one must be filled)
// level 3: two or more people sharing the same few rows/columns
// level 4: the "exactly one room holds exactly two" rule
function combos(list,k,start=0,cur=[],out=[]){if(cur.length===k){out.push(cur.slice());return out;}for(let i=start;i<list.length;i++){cur.push(list[i]);combos(list,k,i+1,cur,out);cur.pop();}return out;}
function deduce(view,clues,{maxLevel=4}={}){
 const n=view.people.length,cells=view.cells,d=Array.from({length:n},()=>view.open.slice()),used=new Set();let level=0;
 const steps=[];
 const drop=(p,test,lv,why)=>{let k=0;for(let i=0;i<64;i++)if(d[p][i]&&test(i)){d[p][i]=false;k++;}if(k){level=Math.max(level,lv);used.add(lv);steps.push({lv,p,k,why});}return k>0;};
 for(const c of clues)drop(c.person,i=>!c.allow[i],1,'clue');
 const list=p=>{const o=[];for(let i=0;i<64;i++)if(d[p][i])o.push(i);return o;};
 const axes=[i=>i>>3,i=>i&7],all=[...Array(n).keys()];
 const rooms=[...new Set(cells.filter(c=>c.countsAsRoom).map(c=>c.roomId))],roomOf=cells.map(c=>c.countsAsRoom?c.roomId:null);
 const openLines=axes.map(ax=>new Set(view.open.map((v,i)=>v?ax(i):-1).filter(x=>x>=0)));
 function pass(){
  for(const p of all){const l=list(p);if(!l.length)return 'dead';
   if(l.length===1)for(const q of all)if(q!==p&&drop(q,i=>i>>3===l[0]>>3||(i&7)===(l[0]&7),1,'row/column taken'))return true;}
  if(maxLevel<2)return false;
  for(let a=0;a<2;a++){const ax=axes[a];
   if(openLines[a].size===n)for(const line of openLines[a]){
    const who=all.filter(p=>d[p].some((v,i)=>v&&ax(i)===line));if(!who.length)return 'dead';
    if(who.length===1&&drop(who[0],i=>ax(i)!==line,2,'only person for this line'))return true;}
  }
  if(maxLevel<3)return false;
  for(let k=2;k<=3;k++)for(let a=0;a<2;a++){const ax=axes[a],lines=all.map(p=>new Set(list(p).map(ax)));
   const small=all.filter(p=>lines[p].size<=k&&list(p).length>1);
   for(const g of combos(small,k)){const u=new Set(g.flatMap(p=>[...lines[p]]));if(u.size<k)return 'dead';if(u.size!==k)continue;
    for(const q of all)if(!g.includes(q)&&drop(q,i=>u.has(ax(i)),3,k+' people share '+k+' lines'))return true;}}
  if(maxLevel<4)return false;
  const info=rooms.map(r=>{const can=all.filter(p=>list(p).some(i=>roomOf[i]===r)),must=can.filter(p=>list(p).every(i=>roomOf[i]===r));return{r,can,must,lo:must.length,hi:can.length};});
  const couldBeTwo=x=>x.lo<=2&&x.hi>=2,isTwo=x=>x.lo===2&&x.hi===2;
  const pair=info.filter(isTwo);if(pair.length>1)return 'dead';
  const possible=info.filter(couldBeTwo);if(!possible.length)return 'dead';
  const out=(x)=>x.can.filter(p=>!x.must.includes(p));
  if(pair.length===1){for(const x of info)if(x!==pair[0]){
    // Any other room may not end on exactly two.
    if(x.lo===1&&x.hi===2&&drop(out(x)[0],i=>roomOf[i]===x.r,4,'no second pair'))return true;
    if(x.lo===2&&x.hi===3&&drop(out(x)[0],i=>roomOf[i]!==x.r,4,'no second pair'))return true;}}
  else if(possible.length===1){const x=possible[0];
   if(x.lo===2)for(const p of out(x))if(drop(p,i=>roomOf[i]===x.r,4,'this must be the pair room'))return true;
   if(x.hi===2)for(const p of out(x))if(drop(p,i=>roomOf[i]!==x.r,4,'this must be the pair room'))return true;}
  return false;
 }
 let r;while((r=pass())===true);
 const left=all.map(list);
 return {dead:r==='dead',solved:r!=='dead'&&left.every(l=>l.length===1),left,level,steps,remaining:left.reduce((s,l)=>s+l.length,0)};
}
module.exports={deduce};
