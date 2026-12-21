'use strict';
importScripts('/games/deducto/validators/investigation-solver.js?v=1.3.3');
self.addEventListener('message',event=>{
 const {requestId,options}=event.data||{};
 try{const result=self.DeductoInvestigationSolver.solve(options);self.postMessage({requestId,result});}
 catch(error){self.postMessage({requestId,error:error&&error.message?error.message:String(error)});}
});
