(function(root){'use strict';
// Chooses which candidate clues to show, using the real solver to find the
// arrangements still possible and adding clues that rule out the wrong ones.
//
// The solver is only ever shown clues; squares are barred temporarily to ask
// questions of the form "could this person be anywhere else?".
//
// proof says what is actually known about the final set:
//   'unique'          the whole search space was covered and one arrangement fits
//   'pool-exhausted'  several fit, and it is proven that no candidate clue can
//                     rule any of them out
//   'unproven'        a search budget ran out; uniqueness is NOT established
//   'no-solution' | 'clue-limit'
const SOLUTION_LIMIT=32;
const sameSquare=(a,b)=>a.row===b.row&&a.column===b.column&&(a.floor??'')===(b.floor??'');
const square=(personId,cell)=>({personId,floor:cell.floor,row:cell.row,column:cell.column});

// Is there any arrangement fitting these clues with the listed squares barred?
// Answers 'yes', 'no' (proven) or 'unknown' (budget ran out).
async function exists(solve,clues,excluded){
 const result=await solve(clues,{excluded,maxSolutions:1,stopAfterFirst:true});
 if(result.solutions.length)return 'yes';
 return result.status==='NONE'?'no':'unknown';
}

// people: [{id}]. pool: clue objects with personId. truth: Map personId -> cell.
// squares: every cell a character may be considered for.
// accepts(clue, cell): may the clue's subject stand on this cell?
// solve(clues, options): the game solver.
// characterClues(subjectId, referenceId): true character-relative clues, or [].
async function select({people,pool,truth,squares,accepts,solve,familyOf,characterClues=()=>[],maxClues=200}){
 const selected=[],chosen=new Set(),familyCount=new Map(),labelCount=new Map(),reasons=new Map();
 const add=(clue,reason)=>{
  selected.push(clue);chosen.add(clue);reasons.set(clue,reason);
  const family=familyOf(clue);familyCount.set(family,(familyCount.get(family)||0)+1);
  if(clue.objectLabel)labelCount.set(clue.objectLabel,(labelCount.get(clue.objectLabel)||0)+1);
 };
 const usable=pool.filter(clue=>accepts(clue,truth.get(clue.personId)));
 const order=new Map(usable.map((clue,index)=>[clue,index]));
 const size=clue=>clue.candidates?clue.candidates.length:Infinity;
 // Family balance, then less repeated wording, then the narrowest clue.
 // It only ranks choices; it never ends the selection.
 const better=(a,b)=>(familyCount.get(familyOf(a))||0)-(familyCount.get(familyOf(b))||0)
  ||(labelCount.get(a.objectLabel)||0)-(labelCount.get(b.objectLabel)||0)
  ||size(a)-size(b)||order.get(a)-order.get(b);
 const best=list=>list.reduce((top,clue)=>!top||better(clue,top)<0?clue:top,null);

 for(const person of people){
  const clue=best(usable.filter(c=>c.personId===person.id));
  if(clue&&selected.length<maxClues)add(clue,'character-coverage');
 }

 const elsewhere=assignment=>assignment.some(x=>!sameSquare(x.cell,truth.get(x.personId)));
 // Does a clue fail in one of these arrangements?
 const rulesOut=(clue,assignment)=>{
  const at=assignment.find(x=>x.personId===clue.personId);
  return !!at&&!accepts(clue,at.cell,assignment);
 };
 const settled=(person)=>exists(solve,selected,[square(person,truth.get(person))]);

 let result,proof='';
 for(;;){
  result=await solve(selected,{maxSolutions:SOLUTION_LIMIT});
  if(result.status==='UNIQUE'){proof='unique';break;}
  if(result.status==='NONE'){proof='no-solution';break;}
  if(selected.length>=maxClues){proof='clue-limit';break;}
  const wrong=result.solutions.filter(elsewhere);
  const count=clue=>wrong.reduce((n,s)=>n+(rulesOut(clue,s)?1:0),0);
  let next=best(usable.filter(c=>!chosen.has(c)&&count(c)>0));
  if(next){add(next,'rules-out-a-solution');continue;}

  // Nothing rules out the arrangements shown. Unless the search was complete,
  // others may exist, so ask about each remaining clue directly.
  let unknown=false;
  if(result.complete!==true){
   for(const person of people){
    const open=usable.filter(c=>c.personId===person.id&&!chosen.has(c));
    if(!open.length||await settled(person.id)==='no')continue;
    for(const clue of open.slice().sort(better)){
     const breaks=await exists(solve,selected,squares.filter(cell=>accepts(clue,cell)).map(cell=>square(person.id,cell)));
     if(breaks==='yes'){next=clue;break;}
     if(breaks==='unknown')unknown=true;
    }
    if(next)break;
   }
   if(next){add(next,'rules-out-a-solution');continue;}
  }

  // Object and feature clues can do no more. Try a character diagonal whose
  // reference position is proven by the clues already selected.
  const established=[],unsettled=[];
  for(const person of people){
   const answer=await settled(person.id);
   if(answer==='no')established.push(person.id);else if(answer==='yes')unsettled.push(person.id);else unknown=true;
  }
  let choice=null,excludes=0;
  for(const subject of unsettled)for(const reference of established){
   if(subject===reference)continue;
   for(const clue of characterClues(subject,reference)){
    // The reference is proven fixed, so "the clue can be false" is the same as
    // "the subject can stand on a square it does not allow".
    const allowed=squares.filter(cell=>clue.candidates.some(c=>sameSquare(c,cell)));
    const separates=await exists(solve,selected,allowed.map(cell=>square(subject,cell)));
    if(separates==='unknown')unknown=true;
    if(separates!=='yes')continue;
    const score=wrong.reduce((n,s)=>n+(allowed.some(cell=>sameSquare(cell,s.find(x=>x.personId===subject).cell))?0:1),0);
    if(!choice||score>excludes){choice=clue;excludes=score;}
   }
  }
  if(choice){add(choice,'character-diagonal');continue;}
  proof=unknown?'unproven':'pool-exhausted';break;
 }
 return {selected,result,proof,reasons};
}

// Character diagonals that are true for the hidden answer. candidates lists every
// square the solver would accept; the clue is offered only if at least two of them
// are squares a character could actually stand on.
function characterClues({subject,reference,subjectCell,referenceCell,spatial,squares,standable=squares,relations}){
 const target={row:referenceCell.row,column:referenceCell.column,floor:referenceCell.floor,roomId:referenceCell.roomId};
 return relations.filter(relation=>spatial.holds(relation,subjectCell,target)).map(relation=>(
  {type:'character-relative',personId:subject,otherPersonId:reference,relation,candidates:squares.filter(cell=>spatial.holds(relation,cell,target))}
 )).filter(clue=>standable.filter(cell=>spatial.holds(clue.relation,cell,target)).length>=2);
}

// For validation: every character-relative clue must refer to someone whose
// square is proven by the other clues, without circular chains.
async function verifyReferences({clues,truth,solve}){
 const proven=clues.filter(c=>c.type!=='character-relative'&&c.type!=='victim-identification');
 for(const clue of clues.filter(c=>c.type==='character-relative')){
  const cell=truth.get(clue.otherPersonId);
  if(!cell||await exists(solve,proven,[square(clue.otherPersonId,cell)])!=='no')return {ok:false,failed:clue};
  proven.push(clue);
 }
 return {ok:true,failed:null};
}
root.DeductoClueSelector=Object.freeze({select,characterClues,verifyReferences,SOLUTION_LIMIT,version:'1.0.0'});
})(typeof self!=='undefined'?self:window);
