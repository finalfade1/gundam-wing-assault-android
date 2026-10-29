/* CP181: narrowly modeled nested Director/Lingo go() suspension.
 * Experimental ScummVM-correlated scheduling, NOT certified Director 7 parity.
 * This is a SUBCLASS of CP175. Earlier CP167–CP180 engines stay untouched.
 * Recovered Lingo frame handlers 10/14/16 have a terminal go(the frame)
 * immediately after sendAllSprites(#doyourthing). A nested sprite go can
 * suspend that caller. We preserve its final statement as a continuation.
 * Every other competing go() still fails closed.
 */
(function(root){'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
const SOURCE={
 10:{file:'Scripts/BehaviorScript 10 - LoopOop.ls',sha:'1508becc16b65d276b5a1e17f381788fae76d4ce2a4eba5d53ac2de7dd9a56f4',frame:89},
 14:{file:'Scripts/BehaviorScript 14 - WeaponSelecterScript.ls',sha:'469200b2b5631bdeb3067131fdd2f42b2f0a2221318d9272ee744df8bebd5998',frame:114},
 16:{file:'Scripts/BehaviorScript 16 - AttackScript.ls',sha:'ce12230ada5e423db419d70c4e9db04a3bd44ae2708d20c1bcb22ca906f3c2e6',frame:130}
};
class DirectorNavigation181 extends root.GundamDirector7RuntimeCP175.Director7EventRuntime175 {
 constructor(opts){super(opts);this._scoreCalls=[];this._spriteCalls=[];this._firstGoOrigin=null;
  this.frozenContinuation=null;this.continuationHistory=[];this.originalDirector7GoParityProven=false;}
 _frameInvoke(name,payload={}){
  const action=this.scoreInstance?.entry;
  this._scoreCalls.push(action?{name,frame:this.frame,member:action.script_member,cast_lib:action.cast_lib,
   source:action.script_file,sha:action.source_sha256}:null);
  try{return super._frameInvoke(name,payload);}finally{this._scoreCalls.pop();}
 }
 _invoke(kind,id,name,binding=null,payload={}){
  this._spriteCalls.push({kind,id,name,slot:binding?.slot??null,frame:this.frame});
  try{return super._invoke(kind,id,name,binding,payload);}finally{this._spriteCalls.pop();}
 }
 go(target){
  if(this.pendingGo){
   const f=this._scoreCalls.at(-1),expected=f&&SOURCE[f.member];
   const insideSprite=this._spriteCalls.length>0;
   const origin=this._firstGoOrigin;
   if(target==='the frame'&&!insideSprite&&expected&&f.name==='exitFrame'&&f.cast_lib===2&&
      f.frame===expected.frame&&f.source===expected.file&&f.sha===expected.sha&&
      this.pendingGo.from===expected.frame&&this.pendingGo.to!==this.pendingGo.from&&
      origin?.kind==='BehaviorScript'&&origin.name==='doyourthing'&&
      origin.frame===f.frame&&!this.frozenContinuation){
    // This one continuation is VERIFIED against exact recovered .ls contents.
    // Time/placement of subsequent thaw is MODELLED from ScummVM, not measured in Adobe D7.
    const freeze={script_member:f.member,source:f.source,original_frame:f.frame,
     interrupted_go:clone(this.pendingGo),nested_sprite:origin.slot,
     continuation:'go(the frame)',basis:'Recovered Lingo source and ScummVM go()/frozen-state implementation',
     native_Director7_equivalence_proven:false};
    this.frozenContinuation=freeze;
    this.entry('ORIGINAL_LINGO_CALLER_SUSPENDED',freeze);
    return {status:'LINGO_CALLER_SUSPENDED',pending_to:this.pendingGo.to};
   }
   return super.go(target); // preserve CP175 fail-closed behavior for all unproven conflicts
  }
  const result=super.go(target);
  if(result.status==='GO_QUEUED'){
   const origin=this._spriteCalls.at(-1);
   this._firstGoOrigin=origin?clone(origin):{kind:'FrameScript',frame:this.frame,member:this._scoreCalls.at(-1)?.member};
  }
  return result;
 }
 _applyPending(){
  const prior=this.pendingGo&&clone(this.pendingGo);
  const suspended=this.frozenContinuation;
  const result=super._applyPending();
  if(result.status==='BLOCKED')return result;
  this._firstGoOrigin=null;
  if(suspended){
   if(!prior||prior.from!==suspended.original_frame||prior.to!==result.frame)
    return this._block('CP181_FROZEN_NAVIGATION_SOURCE_DRIFT',{prior,suspended});
   // Original saved source has EXACTLY one remaining instruction after the
   // sendAllSprites call. Model thaw only at frame-entry boundary, not during
   // the nested event's former frame. ScummVM reference, *not* D7 verification.
   this.frozenContinuation=null;
   const resume=super.go('the frame');
   if(resume.status!=='GO_QUEUED'||resume.to!==result.frame)
    return this._block('CP181_FROZEN_CONTINUATION_REPLAY_FAILED',{resume});
   const record={...suspended,resumed_frame:result.frame,resumed_navigation:clone(this.pendingGo),
    outcome:'SCUMMVM_CORRELATED_RESEARCH_THW_MODEL_ONLY'};
   this.continuationHistory.push(record);this.entry('LINGO_CALLER_RESUMED_AFTER_FRAME_ENTRY',record);
  }
  return result;
 }
 getNavigationAudit(){return {model:'CP181 narrow freeze/thaw after source sendAllSprites',
   certifiedMacromediaDirector7:false,continuations:this.continuationHistory.map(clone),
   frozen:this.frozenContinuation&&clone(this.frozenContinuation),
   pendingGo:this.pendingGo&&clone(this.pendingGo)};}
}
root.GundamDirectorNavigationCP181={DirectorNavigation181,SOURCE};
})(typeof window!=='undefined'?window:globalThis);
