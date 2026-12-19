/* CP187: BOUNDED, OPT-IN correction to CP175 event dispatch, not another VM.
 * Director's published message processing order (Lingo in a Nutshell, Ch 2)
 * and ScummVM D6+ Movie::broadcastEvent enqueue sprite instances ahead of
 * the frame handler, once. CP175 used the reverse, starving sprite 51 at 149.
 * The patch applies only to EXITFRAME, native battle score 130..149.
 * Unverified: Adobe Director 7 exact nested go/freeze, native clock, rendering.
 * CP176's existing source-effect journal contains FindWinner's sendSprite(51,
 * #BattleOver). Execute ONLY that source command synchronously and once per
 * recorded occurrence. Never re-run battle damage or silently commit grid.
 */
(function(root){'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
const fail=m=>{throw Error('CP187_SOURCE_ROUTING:'+m);};
class SourceEventRouting187 {
 constructor(runtime,bridge,handler176,{researchExitFrameOrder=false,bootstrap=null}={}){
  if(!runtime?._deliver||!runtime?._invoke||!runtime?._frameInvoke||!runtime?.active||
     !bridge?.combat?.session||typeof handler176?.journalRecord!=='function')fail('MISSING_CP175_CP170_CP176');
  if(typeof researchExitFrameOrder!=='boolean')fail('EXPLICIT_ORDER_MODE_REQUIRED');
  this.e=runtime;this.bridge=bridge;this.cp176=handler176;
  this.researchExitFrameOrder=researchExitFrameOrder;this.bootstrap=bootstrap;
  this.messages=[];this.order=[];this.deliveredRecords=new Set();this.installed=false;
  this.priorDeliver=null;this.priorJournal=null;
 }
 install(){
  if(this.installed)fail('DOUBLE_INSTALL');
  const e=this.e,self=this,cp176=this.cp176;
  const prior=e._deliver,priorJournal=cp176.journalRecord;
  this.priorDeliver=prior;this.priorJournal=priorJournal;
  // Guard all changed behavior to this application's original battle span.
  e._deliver=function(name,payload={},opts={}){
   if(!self.researchExitFrameOrder||name!=='exitFrame'||this.frame<130||this.frame>149)
    return prior.call(this,name,payload,opts);
   if(this.halted)return this.halted;
   const {sprites=true,movie=true}=opts;
   const order=[];
   if(sprites){
    // Take a stable copy of identities. Exiting earlier via go must not resume
    // old-frame callbacks after a score transfer.
    for(const b of [...this.active.values()].sort((a,b)=>a.slot-b.slot)){
     order.push({frame:this.frame,kind:'sprite',slot:b.slot,script:b.script,instanceId:b.instanceId});
     const r=this._invoke('BehaviorScript',b.script,name,b,payload);
     if(r.status==='BLOCKED'||this.pendingGo||this.stopRequested){self.order.push(...order);return r;}
    }
   }
   order.push({frame:this.frame,kind:'score',member:this.scoreInstance?.entry?.script_member??null});
   const r=this._frameInvoke(name,payload);
   if(r.status==='BLOCKED'||this.pendingGo||this.stopRequested){self.order.push(...order);return r;}
   if(movie){order.push({frame:this.frame,kind:'movie'});const m=this._movie(name,payload);
    self.order.push(...order);return m;}
   self.order.push(...order);return {status:'DELIVERED'};
  };
  // Original effect is already created by the unchanged CP168 damage engine.
  // Install where CP176 consumes its existing source record, before it queues go.
  cp176.journalRecord=function(rec,ctx,expected,draw){
   const result=priorJournal.call(this,rec,ctx,expected,draw);
   if(!rec||!Number.isInteger(rec.seq)||!Array.isArray(rec.stage_effects_NOT_executed))fail('BAD_CP168_SOURCE_RECORD');
   const events=rec.stage_effects_NOT_executed.filter(x=>x.op==='sendSprite'&&x.method==='BattleOver');
   const unknown=rec.stage_effects_NOT_executed.filter(x=>x.op==='sendSprite'&&x.method!=='BattleOver');
   if(unknown.length)fail('UNPORTABLE_SOURCE_SPRITE_MESSAGE');
   if(!events.length)return result;
   if(self.deliveredRecords.has(rec.seq))fail('DUPLICATE_FINDWINNER_SOURCE_RECORD');
   if(!['AttackButtonScript.mouseDown','Tie Tester.exitFrame','AttackScript.timeit'].includes(expected))fail('INCORRECT_SOURCE_CALLER');
   const battle=self.bridge.combat;
   if(battle.phase!=='RESOLVED'||!self.bridge.opened||self.bridge.committed||!battle.result)fail('NOT_IN_SOURCE_RESULTS');
   const expectedCount=Number(!!battle.result.playerNeutralized)+Number(!!battle.result.botNeutralized);
   if(events.length!==expectedCount||!events.every(x=>x.sprite===51))fail('BATTLEOVER_SOURCE_COUNT_OR_TARGET_MISMATCH');
   const active=self.e.active.get(51);
   if(!active||active.script!==19||!active.state?.cp185ContinueInit||
     active.state.sprt!==51)fail('AUTHORED_BATTLEOVER_RECEIVER_NOT_ACTIVE');
   if(ctx.frame!==self.e.frame||self.e.pendingGo)fail('BATTLEOVER_NOT_BEFORE_NAVIGATION');
   for(let i=0;i<events.length;i++){
    const send=self.e.sendSprite(51,'BattleOver');
    if(send.status!=='EXECUTED')fail('SOURCE_SENDSPRITE_BLOCKED:'+send.status);
    self.messages.push({frame:self.e.frame,recordSeq:rec.seq,index:i,method:'BattleOver',
     sprite:51,state:active.state.state,cycle:active.state.Cycle,
     renderingComplete:false,nativeDirector7ParityCertified:false});
   }
   self.deliveredRecords.add(rec.seq);
   return result;
  };
  // CP177 already ports original MovieScript.showAll, but its score-script
  // wrapper mistakenly restricts the SAME authored source handler to frame2.
  // CP55 source map binds Showall to 2, 150, 176 and 266. Reuse CP177's
  // existing stage-effect method; do not create a second copy of showAll.
  if(this.bootstrap){
   if(typeof this.bootstrap.showAll!=='function')fail('ORIGINAL_BOOTSTRAP_SHOWALL_REQUIRED');
   e.registerFrameScript(2,20,'exitFrame',ctx=>{
    const entry=e.scoreActions.score_frame_actions[String(ctx.frame)];
    if(![2,150,176,266].includes(ctx.frame)||entry?.script_member!==20||
       entry?.cast_lib!==2||entry.source_sha256!==
        '5c5e6151e606a2dac220f01d33ccebdbdfa75ab63a1b38c84afdb53579c7188f')
     fail('SCORE_SHOWALL_SOURCE_BINDING_DRIFT');
    return this.bootstrap.showAll();
   },{sourceSha256:'5c5e6151e606a2dac220f01d33ccebdbdfa75ab63a1b38c84afdb53579c7188f'});
  }
  this.installed=true;return this;
 }
 audit(){return {checkpoint:187, optInSpriteFirst:this.researchExitFrameOrder,
  originalDirector7ParityCertified:false,sourceMessageDelivered:this.messages.map(clone),
  dispatchOrder:this.order.map(clone),gridCommitted:this.bridge.committed,
  sourceResultsRecalculated:false};}
}
root.GundamSourceEventRoutingCP187={SourceEventRouting187};
})(typeof window!=='undefined'?window:globalThis);
