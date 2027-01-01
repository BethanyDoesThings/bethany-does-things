(function(root){'use strict';
// Asks the background worker for a puzzle. If this browser will not run the worker,
// the same code is loaded into the page instead: slower to respond, same puzzles.
const SCRIPTS=['../assets/investigation-object-library.js','../assets/characters/character-profile-generator.js','../validators/character-placement.js','../validators/spatial-relations.js','../validators/occupancy.js','../validators/investigation-solver.js','../validators/investigation-truth-check.js','boards.js','puzzle.js'];
const here=new URL('.',document.currentScript.src),path=file=>new URL(file,here).href;
let count=0,loaded=null;
const inPage=async options=>{
 loaded??=SCRIPTS.reduce((before,src)=>before.then(()=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=path(src);s.onload=ok;s.onerror=()=>no(new Error('Could not load '+src));document.head.append(s);})),Promise.resolve());
 await loaded;await new Promise(r=>setTimeout(r,50));return root.DeductoPlayPuzzle.make(options);
};
let worker=null,broken=false;
const inWorker=options=>new Promise((resolve,reject)=>{
 worker??=new Worker(path('puzzle-worker.js'));const id=++count;
 worker.onmessage=e=>{if(e.data.id===id)e.data.error?reject(new Error(e.data.error)):resolve(e.data.puzzle);};
 worker.onerror=e=>{e.preventDefault();reject(new Error('worker'));};
 worker.postMessage({id,options});
});
// The page asks for one puzzle at a time.
async function make(options){
 if(!broken)try{return await inWorker(options);}catch{broken=true;worker?.terminate();}
 return inPage(options);
}
root.DeductoPuzzleClient=Object.freeze({make});
})(window);
