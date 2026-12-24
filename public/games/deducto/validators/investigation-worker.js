'use strict';
importScripts('/games/deducto/validators/investigation-solver.js?v=3.2.0');
self.addEventListener('message',event=>{
 const {requestId,options}=event.data||{};
 try{const started=performance.now();const result=self.DeductoInvestigationSolver.solve(options);self.postMessage({requestId,result,elapsedMs:performance.now()-started});}
 catch(error){self.postMessage({requestId,error:error&&error.message?error.message:String(error)});}
});
