/* CP202: Observe actual translated source-handler calls. DO NOT synthesize native D7 callbacks.
 * This is an evidence logger around CP175/181, not a replacement gameplay scheduler.
 * A CP175 SOURCE handler event is NOT proof of historical Macromedia runtime order. */
(function(root){'use strict';
class CallbackWitness202{
 constructor(){this.cursor=0;this.runtime=null;this.events=[];this.limit=800;this.warnings=[];}
 attach(game){const runtime=game?.runtime;if(!runtime)return;
  if(runtime!==this.runtime){this.runtime=runtime;this.cursor=0;this.events=[];this.warnings=[];}}
 observe(game,reason='UNKNOWN'){
  this.attach(game);if(!this.runtime)return;
  const log=this.runtime.log||[];
  // Event runtime keeps only 2,000 entries. Observe after every action/step.
  const newest=log.filter(x=>x.n>this.cursor);
  if(log.length && this.cursor && log[0].n>this.cursor+1)
   this.warnings.push({type:'LOG_GAP',from:this.cursor,to:log[0].n});
  for(const x of newest){this.cursor=Math.max(this.cursor,x.n);
   // CP175's _invoke() emits CALL / RETURN, not AUTHORED_HANDLER_CALL.
   // Include these real emissions; changing this observer does not alter game execution.
   if(x.kind==='CALL'||x.kind==='RETURN'||x.kind==='AUTHORED_SCORE_HANDLER_CALL'||x.kind==='AUTHORED_SCORE_HANDLER_RETURN'||x.kind==='AUTHORED_HANDLER_CALL'||x.kind==='AUTHORED_HANDLER_RETURN'||x.kind==='CONTROL_TRANSFER_APPLIED'||x.kind==='ORIGINAL_LINGO_CALLER_SUSPENDED'||x.kind==='LINGO_CALLER_RESUMED_AFTER_FRAME_ENTRY'||x.kind==='FRAME_CHANGED'){
    const observedKind=x.kind==='CALL'?'AUTHORED_HANDLER_CALL':x.kind==='RETURN'?'AUTHORED_HANDLER_RETURN':x.kind;
    this.events.push({seq:x.n,frame:x.frame,kind:observedKind,name:x.name||x.handler||null,script:x.script||null,slot:x.slot??null,reason});
   }
  }
  if(this.events.length>this.limit)this.events.splice(0,this.events.length-this.limit);
 }
 audit(){return {checkpoint:202,eventOrigin:'RECOVERED_SCRIPT_PORT_RUNTIME_NOT_NATIVE_DIRECTOR',historicalDirector7Certified:false,
  observedSourceCallbacks:this.events.slice(),warnings:this.warnings.slice(-20),
  nativeFlashFlagsKnown:false,sourceRuntimeAttached:!!this.runtime};}
}
root.GundamWingCallbackWitness202={CallbackWitness202};
})(typeof window!=='undefined'?window:globalThis);
