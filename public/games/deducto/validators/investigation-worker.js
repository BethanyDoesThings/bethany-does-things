'use strict';
importScripts('/games/deducto/validators/occupancy.js?v=1.0.0','/games/deducto/validators/spatial-relations.js?v=1.0.0','/games/deducto/validators/investigation-solver.js?v=4.2.0');
self.addEventListener('message',event=>{
 const {requestId,options}=event.data||{};
 try{const started=performance.now();const result=self.DeductoInvestigationSolver.solve(options);self.postMessage({requestId,result,elapsedMs:performance.now()-started});}
 catch(error){self.postMessage({requestId,error:error&&error.message?error.message:String(error)});}
});
