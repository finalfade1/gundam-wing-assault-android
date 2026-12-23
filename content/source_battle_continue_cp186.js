/* CP186: extend the EXISTING CP175/176/185 Director source dispatcher.
 * Original script 16 (attack timeout) and 19 (continue fight) are the sole
 * authorities. CP168 owns battle/damage, CP170 owns grid commit, CP173 has a
 * separate explicit research-only return model. No second battle engine.
 * The original runtime's nested go/time-out and bitmap/ink parity are NOT
 * certified. Strict mode halts, compatibility mode follows the Battle transfer.
 */
(function(root){'use strict';
const ATTACK_SHA='ce12230ada5e423db419d70c4e9db04a3bd44ae2708d20c1bcb22ca906f3c2e6';
const CONTINUE_SHA='2d54023e840d8b3aef1b7df3c67e6bcc8199a44464c9c9cc3c391ade807f5014';
const HOT_SHA={27:'d0d01f34c2a70bdeaa4b317200c54c6e3e6f0f5de38a9141c498bd34eaf1c1f3',
 28:'500c81b321fb4508d8822c430757f622271fb1af0f87b5ae74a07f0fc3c1143d'};
const copy=x=>JSON.parse(JSON.stringify(x));
function check(ok,msg){if(!ok)throw Error('CP186_SOURCE_CONTEXT:'+msg);}
class SourceBattleContinue186 {
 constructor(runtime,bridge,{researchTimeout=false,onTimeout=null}={}){
  check(!!runtime?.registerFrameScript&&!!runtime?.register&&!!runtime?.active,'REQUIRES_CP175_RUNTIME');
  check(!!bridge?.combat?.attackExitFrameStep&&!!bridge?.binding?.match&&!!bridge?.grid,'REQUIRES_CP168_CP170');
  check(typeof researchTimeout==='boolean','EXPLICIT_TIMEOUT_MODE');
  this.e=runtime;this.bridge=bridge;this.researchTimeout=researchTimeout;
  check(onTimeout===null||typeof onTimeout==='function','TIMEOUT_OBSERVER_REQUIRED');
  this.onTimeout=onTimeout;
  this.events=[];this.journal=[];this.sequence=0;this.autoClicks=0;this.researchTimeoutUsed=false;
 }
 log(handler,ctx,more={}){const r={seq:++this.sequence,handler,frame:ctx.frame,slot:ctx.slot??null,...copy(more)};
  this.events.push(r);return r;}
 effect(op,ctx,more={}){const r={seq:++this.sequence,op,frame:ctx.frame,slot:ctx.slot??null,...copy(more),
  status:'SOURCE_OPERATION_JOURNALED_NOT_RENDERED'};this.journal.push(r);return r;}
 checkBehavior(ctx,state,handler){
  check(ctx.frame>=130&&ctx.frame<=149&&[50,51].includes(ctx.slot),'ORIGINAL_CONTINUE_FRAME_OR_CHANNEL');
  const native=(ctx.sourceBindings.bindings[String(ctx.frame)]||[]).find(x=>x.slot===ctx.slot);
  const score=(ctx.sourceScore.frames[String(ctx.frame)]||[]).find(x=>x.slot===ctx.slot);
  check(native?.script_member===19&&native?.dispatch_eligible&&score?.member===native.sprite_cast_member,
   'ORIGINAL_CONTINUE_BEHAVIOR_DRIFT');
  check(state?.sprt===ctx.slot&&state?.cp185ContinueInit===true,'CONTINUE_NEW_NOT_EXECUTED');
  check(Number.isInteger(state.Cycle)&&state.Cycle>=0&&[0,1].includes(state.state)&&
   Number.isFinite(state.opacity)&&[10,-10,0].includes(state.DIRECTION),'ORIGINAL_STATE_INVALID');
  check(this.bridge.opened&&!this.bridge.committed,'ENCOUNTER_NOT_OPEN');
  return this.log(handler,ctx);
 }
 click(ctx,state,reason){
  this.checkBehavior(ctx,state,'Continue Fight script.mouseDown');
  check(this.bridge.combat.phase==='RESOLVED','RESULT_NOT_YET_CALCULATED');
  check(this.e.pendingGo===null,'NAVIGATION_ALREADY_PENDING');
  const row=this.bridge.binding.match(ctx.frame,ctx.slot,19);
  check(row.status==='SOURCE_BINDING_VERIFIED'&&['Checkbox2','Checkbox3'].includes(row.name),
   'ORIGINAL_CHECKBOX_CAST_MEMBER_UNVERIFIED');
  // The original memberNum comparison depends on the current Director stage;
  // until dynamic cast mutation is implemented, require the authored saved
  // member to match the source score. A mutated stage must never be assumed.
  const expected=ctx.slot===50?'Checkbox2':'Checkbox3';
  check(row.name===expected,'ORIGINAL_CHECKBOX_CHANNEL_DRIFT');
  const n=this.bridge.baseline?.encounter;
  check(n&&Number.isInteger(n.initiator),'NATIVE_PREBATTLE_SNAPSHOT_MISSING');
  const rec=this.bridge.combat.continueFightClick(row.name,{BotToGoBack:n.initiator});
  check(rec.handler==='Continue Fight script.mouseDown','CP168_ALREADY_PORTED_SOURCE_MISMATCH');
  const ops=rec.stage_effects_NOT_executed;
  check(ops.filter(x=>x.op==='go').length===1,'EXPECTED_ONE_ORIGINAL_GO');
  for(const op of ops)if(op.op!=='go')this.effect(op.op,ctx,op);
  const go=ops.find(x=>x.op==='go');
  this.log('CONTINUE_CHOICE_SOURCE_DISPATCH',ctx,{reason,member:row.name,sourceGo:go.target,
   gridArmorCommitted:this.bridge.committed,automatic:reason==='ORIGINAL_BATTLEOVER_TIMER'});
  if(reason==='ORIGINAL_BATTLEOVER_TIMER')this.autoClicks++;
  return ctx.go(go.target);
 }
 register(){const e=this.e,b=this.bridge;
  // The only timer is the original per-exitFrame Lingo counter. Every tick is
  // a source EVENT step, never an assumed 60Hz wall-clock interval.
  e.registerFrameScript(2,16,'exitFrame',ctx=>{
   check(ctx.frame===130&&b.combat.phase==='ATTACK_SELECTION','ORIGINAL_ATTACK_EXIT_PHASE');
   check(!b.committed,'GRID_MUST_NOT_BE_COMMITTED_BEFORE_RESULTS');
   const timer=b.combat.session.pTimer;
   check(Number.isInteger(timer)&&timer>=0&&timer<=20,'ORIGINAL_ATTACK_TIMER_DRIFT');
   if(timer===20&&!this.researchTimeout){
    // At tick 21, timeit() calls Battle() which go(next), and exitFrame
    // *then* sends all sprite events and does go(current). The CP181 model
    // covers a sprite-origin nested go, not a movie/global Battle-origin go.
    // Fail before Finish/FindWinner changes armor. No fabricated timing.
    this.log('ATTACK_TIMEOUT_UNRESOLVED_NATIVE_GO',ctx,{nextTick:21,
     source:'AttackScript.timeit -> MovieScript.Battle -> go(frame+1) -> sendAllSprites -> go(frame)',
     reason:'historical Director 7 call-stack resumption unverified'});
    throw Error('CP186_ORIGINAL_ATTACK_TIMEOUT_NAVIGATION_REENTRANCY_UNVERIFIED');
   }
   if(timer===20&&this.researchTimeout){
    // Research only. CP168 already translates FindWinner and damage ONCE.
    // Caller continuation after Battle's go is intentionally not certified.
    check(!this.researchTimeoutUsed,'DOUBLE_TIMEOUT_FINDWINNER');
    const result=b.combat.attackExitFrameStep();
    check(result.handler==='AttackScript.timeit'&&b.combat.phase==='RESOLVED',
     'PREVIOUS_CP168_TIMEOUT_RESULT_DRIFT');
    this.researchTimeoutUsed=true;
    // Forward the existing result once, including any BattleOver message.
    // As in the click path, transfer before resuming the old frame.
    if(this.onTimeout)this.onTimeout(result,ctx);
    this.log('ORIGINAL_TIMEIT_21_RESEARCH_ONLY',ctx,{timer:21,nativeDirectorGoParity:false,
      omittedAfterBattle:'sendAllSprites(doyourthing);go(the frame)',resultSeq:result.seq});
    return ctx.go('the frame + 1');
   }
   const result=b.combat.attackExitFrameStep();
   check(result.handler==='AttackScript.exitFrame'&&b.combat.session.pTimer===timer+1,
     'CP168_ORIGINAL_TIMER_PORT_DRIFT');
   this.log('ATTACK_EXITFRAME_TICK',ctx,{timer:b.combat.session.pTimer,
    sourceEventNotElapsedTime:true});
   const r=ctx.sendAllSprites('doyourthing');
   if(r.status==='BLOCKED')return r;
   return ctx.go('the frame');
  },{sourceSha256:ATTACK_SHA});

  e.register('BehaviorScript',19,'exitFrame',(ctx,state)=>{
   this.checkBehavior(ctx,state,'Continue Fight script.exitFrame');
   state.opacity=Math.max(0,Math.min(100,state.opacity+state.DIRECTION));
   this.effect('set_sprite_blend',ctx,{blend:state.opacity,source:'original Continued Fight script'});
   if(state.state===1){
    state.Cycle+=1;
    if(state.Cycle>30)return this.click(ctx,state,'ORIGINAL_BATTLEOVER_TIMER');
   }
   return {status:'SOURCE_CONTINUE_EXIT',cycle:state.Cycle,opacity:state.opacity,rendered:false};
  },{sourceSha256:CONTINUE_SHA});
  e.register('BehaviorScript',19,'mouseEnter',(ctx,state)=>{
   this.checkBehavior(ctx,state,'Continue Fight script.mouseEnter');state.DIRECTION=10;
   this.effect('cursor',ctx,{value:280});
  },{sourceSha256:CONTINUE_SHA});
  e.register('BehaviorScript',19,'mouseLeave',(ctx,state)=>{
   this.checkBehavior(ctx,state,'Continue Fight script.mouseLeave');state.DIRECTION=-10;
   this.effect('cursor',ctx,{value:-1});
  },{sourceSha256:CONTINUE_SHA});
  e.register('BehaviorScript',19,'mouseDown',(ctx,state)=>this.click(ctx,state,'DIRECT_ORIGINAL_CHECKBOX_CLICK'),
   {sourceSha256:CONTINUE_SHA});
  e.register('BehaviorScript',19,'BattleOver',(ctx,state)=>{
   this.checkBehavior(ctx,state,'Continue Fight script.BattleOver');
   check(this.bridge.combat.phase==='RESOLVED'&&ctx.slot===51,'ONLY_ORIGINAL_END_FIGHT_BATTLEOVER');
   state.state=1;state.Cycle=0;
   this.log('SOURCE_BATTLEOVER_SET_AUTO_CHOICE',ctx,{needsOriginalTimerTicks:31});
  },{sourceSha256:CONTINUE_SHA});
  for(const member of [27,28])for(const name of ['mouseDown','mouseUp','mouseEnter','mouseLeave']){
   e.register('BehaviorScript',member,name,(ctx,state,payload)=>{
    check(ctx.frame===149&&ctx.slot===(member===27?46:47),'AUTHORED_HOTSPOT_CONTEXT_MISMATCH');
    const bnd=(ctx.sourceBindings.bindings['149']||[]).find(x=>x.slot===ctx.slot);
    check(bnd?.script_member===member&&bnd.dispatch_eligible,'AUTHORED_HOTSPOT_BINDING_MISMATCH');
    this.log('ORIGINAL_HOTSPOT_FORWARD_'+name,ctx,{destination:member===27?50:51});
    return ctx.sendSprite(member===27?50:51,name,payload);
   },{sourceSha256:HOT_SHA[member]});
  }
  return this;
 }
 audit(){return {checkpoint:186,sourceAttackSha:ATTACK_SHA,sourceContinueSha:CONTINUE_SHA,
  runtimeModel:'CP175 + CP181; no new event scheduler',researchTimeout:this.researchTimeout,
  nativeDirectorTimeoutNavigationCertified:false,visualStageEffectsRendered:false,
  gridArmorCommitted:this.bridge.committed,autoClicks:this.autoClicks,
  events:this.events.map(copy),journal:this.journal.map(copy)};}
}
root.GundamSourceBattleContinueCP186={SourceBattleContinue186,ATTACK_SHA,CONTINUE_SHA};
})(typeof window!=='undefined'?window:globalThis);
