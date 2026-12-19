/* CP197: repair a verified production-controller race, not combat rules.
 * Source evidence: CP188/189 return handlers own frame-89 re-entry and
 * CP191.rearmAfterVerifiedRetreat() owns the subsequent encounter lifecycle.
 * Before the latter commits, the rendered frame 89 is NOT yet playable.
 */
(function(root){'use strict';
const Base=root.GundamWingUnified194?.UnifiedWing194;
if(!Base)throw Error('CP197_SOURCE_CONTROLLER_REQUIRED');
class UnifiedWing197 extends Base {
 constructor(options){super(options);this.retreatInputSuppressions=0;}
 pendingOriginalReturn(){
  const g=this.game;
  if(!g||g.runtime?.frame!==89)return false;
  // CP170's commit and CP188's sourceReturn are explicit authoritative
  // prerequisites for CP191 rearm. Do not use visual frame alone to unlock.
  return !!(g.bridge?.committed && g.return189?.sourceReturn && !g.completedReturn);
 }
 snapshot(){
  const s=super.snapshot();
  if(this.pendingOriginalReturn()){
   s.locked=true;s.control=null;s.returnHandoffPending=true;
   // It is still the source GRID scene. This is an input barrier,
   // not a fabricated game stage or added turn.
  }else s.returnHandoffPending=false;
  return s;
 }
 dispatch(type,value){
  // A source return may produce frame 89 before CP189's tail completes.
  // Prevent clicks during that inter-frame barrier, including on the same
  // user gesture that caused the navigation.
  if(this.pendingOriginalReturn()&&['SELECT','MOVE','WEAPON','STANCE','CONTINUE_FIGHT','END_FIGHT'].includes(type)){
   this.retreatInputSuppressions++;
   this.record('SOURCE_RETURN_INPUT_BARRIER',{type});
   return {status:'IGNORED_SOURCE_RETURN_NOT_COMMITTED',source:'CP188/189/191'};
  }
  // Bound automatic work between genuine player decisions. CP175's
  // lifetime fixture budget otherwise halts a long, healthy match.
  const e=this.game?.runtime;
  if(e&&!e.halted&&!e.pendingGo&&!this.error&&!this.busy&&!this.touchLocked){
   const control=this.snapshot().control;
   if((control==='GRID'&&type==='MOVE')||(control==='WEAPON'&&type==='WEAPON')){
    e.guard=0;e.dispatched=0;
   }
  }
  return super.dispatch(type,value);
 }
 audit(){return {...super.audit(),checkpoint:197,
  pendingOriginalReturn:this.pendingOriginalReturn(),
  retreatInputSuppressions:this.retreatInputSuppressions,
  sourceGameplayRulesPreserved:true};}
}
root.GundamWingUnified197={UnifiedWing197};
})(typeof window!=='undefined'?window:globalThis);
