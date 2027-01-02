(function(root){'use strict';
// Adds an approve button to Map Library cards. Approving first makes a real puzzle on
// every floor in use, so a board that cannot work never reaches players.
const ask=async(path,options)=>{const r=await fetch(path,{credentials:'same-origin',cache:'no-store',...options}),d=await r.json();if(!r.ok)throw new Error(d.error||'Request failed.');return d;};
function addTo(card,actions,record,badge){
 const note=Object.assign(document.createElement('p'),{className:'muted'});note.setAttribute('aria-live','polite');
 if(!['8x8','12x12','16x16','20x20','40x20','40x40'].includes(record.columns_count+'x'+record.rows_count)){note.textContent='The new game uses boards of 8, 12, 16, 20 or 40 squares a side, or 40 × 20.';card.append(note);return;}
 const button=Object.assign(document.createElement('button'),{className:'btn',type:'button'});let status=record.status;
 const show=()=>{badge.textContent=status;button.textContent=status==='approved'?'Remove from game':'Approve for game';};
 const set=async next=>{status=(await ask('/api/deducto/maps/'+record.id+'/status',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:next})})).status;};
 button.onclick=async()=>{
  button.disabled=true;
  try{
   if(status==='approved'){await set('draft');note.textContent='Players no longer see this board.';}
   else{
    note.textContent='Making test puzzles on this board…';
    const {map}=await ask('/api/deducto/maps/'+record.id);
    const floors=Object.fromEntries(Object.entries(map.floors).map(([k,f])=>[k,{...f,features:map.architecturalFeatures?.floors?.[k]||[]}]));
    const boards=root.DeductoPlayBoards.fromSaved({id:record.id,name:record.name,floors});
    if(!boards.length)throw new Error('This board has no occupiable squares yet.');
    for(const board of boards)if(!await root.DeductoPuzzleClient.make({difficulty:'easy',seed:1,choices:[board]}))
     throw new Error('No fair puzzle could be made on “'+board.name+'”. It may need more open squares, or at least two rooms with space for two people.');
    await set('approved');note.textContent='Approved. Players can now get this board.';
   }
  }catch(e){note.textContent='Not changed: '+e.message;}
  show();button.disabled=false;
 };
 show();actions.append(button);card.append(note);
}
root.DeductoApproval=Object.freeze({addTo});
})(window);
