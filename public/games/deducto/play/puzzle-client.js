(function(root){'use strict';
// Asks the background worker for a puzzle. Requests are answered in order.
let worker=null,count=0;const waiting=new Map();
function fail(message){waiting.forEach(w=>w.reject(new Error(message)));waiting.clear();worker?.terminate();worker=null;}
function make(options){
 return new Promise((resolve,reject)=>{
  if(!worker){
   worker=new Worker('puzzle-worker.js');
   worker.onmessage=e=>{const w=waiting.get(e.data.id);if(!w)return;waiting.delete(e.data.id);e.data.error?w.reject(new Error(e.data.error)):w.resolve(e.data.puzzle);};
   worker.onerror=e=>fail(e.message||'The puzzle maker could not start.');
  }
  const id=++count;waiting.set(id,{resolve,reject});worker.postMessage({id,options});
 });
}
root.DeductoPuzzleClient=Object.freeze({make});
})(window);
