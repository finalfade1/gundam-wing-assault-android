/* CP92: transactional research-continuation adapter. NOT Director 7 event-loop emulation.
   A blocked or internally inconsistent hypothetical continuation cannot partially change
   grid/AI/scheduler. The original CP88 engine remains immutable in prior checkpoint. */
(function(root){'use strict';
const Base=root.SourceScheduler88?.Scheduler88, Sessions=root.SourceSession91;
if(!Base||!Sessions)throw Error('CP92 requires CP88 and CP91 source modules');
class Scheduler92 extends Base {
  constructor(grid,ai,continuation){super(grid,ai,continuation);this.checkpoint=92;}
  continueHypothesis(options={}){
    // Capture + validate the entire shared session before the first mutation.
    const before=Sessions.create(this.grid,this.ai,this);
    if(before.status!=='EXPORTED')return {status:'BLOCKED',code:'PRECONDITION_SESSION_INVALID',detail:before.code};
    let outcome;
    try{outcome=super.continueHypothesis(options);}catch(e){
      const rollback=Sessions.restore(before.text,this.grid,this.ai,this);
      return {status:'BLOCKED',code:'CONTINUATION_EXCEPTION_ROLLED_BACK',restored:rollback.status==='RESTORED_RESEARCH_MODEL'};
    }
    const after=Sessions.create(this.grid,this.ai,this);
    if(outcome.status==='BLOCKED'||after.status!=='EXPORTED'){
      const rollback=Sessions.restore(before.text,this.grid,this.ai,this);
      return {...outcome,status:'BLOCKED',code:outcome.status==='BLOCKED'?outcome.code:'POSTCONDITION_SESSION_INVALID',
        rolledBack:rollback.status==='RESTORED_RESEARCH_MODEL',candidateOnly:true};
    }
    return {...outcome,checkpoint92:'ATOMIC_RESEARCH_TRANSITION',historicalDirectorEventOrderVerified:false};
  }
  preflight(){
    const state=Sessions.create(this.grid,this.ai,this);
    return {status:state.status==='EXPORTED'?'VALID_RESEARCH_STATE':'BLOCKED',code:state.code||null,
       pendingBattle:!!this.pending,retreatPending:!!this.retreat,terminal:this.terminal,
       historicalDirectorEventOrderVerified:false};
  }
}
root.SourceScheduler92={Scheduler92};
})(typeof window!=='undefined'?window:globalThis);
