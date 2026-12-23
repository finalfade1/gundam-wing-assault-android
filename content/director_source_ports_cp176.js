/* CP176 — verified source-handler adapters for CP175 Director event runtime.
 * Uses existing CP168/CP169/CP170 gameplay logic, NEVER a second combat model.
 * Dynamic stage changes are recorded as NOT_EXECUTED until a Director-compatible
 * renderer confirms application; this is not a historically certified D7 VM.
 * Port scope: BehaviorScript 15 & 17, frame actions 14.new/16.new/24.exitFrame.
 * Frame 14.exitFrame and 11.exitFrame remain in existing CP175 ports.
 */
(function(root){'use strict';
 const clone=x=>JSON.parse(JSON.stringify(x));
 const block=(code,detail={})=>({status:'BLOCKED',code,...detail});
 class OriginalHandlerBridge176 {
  constructor(runtime,bridge,{random3=null}={}) {
   if(!runtime?.register||!runtime?.registerFrameScript||!bridge?.binding?.match||!bridge?.combat?.session)
    throw Error('CP176 requires active CP175 runtime and EXISTING CP170 original encounter bridge');
   if(random3!==null&&typeof random3!=='function')throw Error('Random provider must be explicit callback');
   if(!bridge.opened||bridge.committed||!['WEAPON','WEAPON_SELECTED'].includes(bridge.combat.phase))
    throw Error('CP176 requires existing open source battle before attack resolution');
   this.runtime=runtime;this.bridge=bridge;this.random3=random3;
   this.effects=[];this.calls=[];this.counter=0;
  }
  record(type,detail){const r={seq:++this.counter,type,...clone(detail)};
   this.calls.push(r);return r;}
  effect(op,detail){const e={seq:++this.counter,op,...clone(detail),
    execution:'RECORDED_NOT_RENDERED',director_pixel_fidelity_verified:false};
   this.effects.push(e);return e;}
  verifyHit(ctx,script,channels,phase,frame){
   if(ctx.frame!==frame||!channels.includes(ctx.slot)||this.runtime.pendingGo||
      this.bridge.combat.phase!==phase||this.bridge.committed)throw Error('Original event context/phase does not match authored handler');
   const b=this.bridge.binding.match(frame,ctx.slot,script);
   if(b.status!=='SOURCE_BINDING_VERIFIED')throw Error('Original script/cast binding mismatch: '+b.code);
   return b;
  }
  blendState(ctx,state){
   if(!state||state.sprt!==ctx.slot)throw Error('Original behavior instance was not initialized');
   if(!Number.isFinite(state.opacity)||![20,-20,0].includes(state.DIRECTION))throw Error('Invalid original button blend state');
  }
  registerButton(script,frame,channels){
   const engine=this.runtime,bridge=this.bridge;
   engine.register('BehaviorScript',script,'new',(ctx,state)=>{
    if(!state||!channels.includes(ctx.slot)||ctx.frame!==frame)throw Error('Source new wrong sprite/frame');
    const b=bridge.binding.match(frame,ctx.slot,script);
    if(b.status!=='SOURCE_BINDING_VERIFIED')throw Error('Sprite instance not in original authored score');
    state.sprt=ctx.slot;state.opacity=0;state.DIRECTION=0;
    this.effect('set_sprite_blend',{slot:ctx.slot,blend:0,source:'on new me'});
    // WeaponButtonScript.new also assigns EMPTY to both global weapon names.
    // CP168.begin already initializes those values before sprite creation.
    if(script===15){const s=bridge.combat.session;
     if(![null,''].includes(s.gGundamWeapon)||![null,''].includes(s.gBotWeapon))
      throw Error('Original weapon globals unexpectedly nonempty at new');
     s.gGundamWeapon='';s.gBotWeapon='';
    }
    this.record('ORIGINAL_BEHAVIOR_NEW',{script,slot:ctx.slot,originalCast:b.name});
   });
   engine.register('BehaviorScript',script,'mouseEnter',(ctx,state)=>{
    this.blendState(ctx,state);state.DIRECTION=20;
    this.record('ORIGINAL_MOUSE_ENTER',{script,slot:ctx.slot});
   });
   engine.register('BehaviorScript',script,'mouseLeave',(ctx,state)=>{
    this.blendState(ctx,state);state.DIRECTION=-20;
    this.record('ORIGINAL_MOUSE_LEAVE',{script,slot:ctx.slot});
   });
   engine.register('BehaviorScript',script,'doyourthing',(ctx,state)=>{
    this.blendState(ctx,state);
    state.opacity=Math.max(0,Math.min(100,state.opacity+state.DIRECTION));
    this.effect('set_sprite_blend',{slot:ctx.slot,blend:state.opacity,source:'on doyourthing me'});
   });
   engine.register('BehaviorScript',script,'mouseDown',(ctx,state,payload)=>{
    this.blendState(ctx,state);
    this.verifyHit(ctx,script,channels,script===15?'WEAPON':'ATTACK_SELECTION',frame);
    if(script===15){
     const draw=payload?.random3??this.random3?.();
     if(!Number.isInteger(draw)||draw<1||draw>3)throw Error('DIRECTOR_RANDOM3_NOT_CAPTURED: outcome must be explicitly provided');
     // EXECUTE the already translated original WeaponButtonScript once only.
     const r=bridge.weapon(ctx.slot,draw);
     if(r.status!=='SOURCE_BOUND_HANDLER_EXECUTED')throw Error('Original CP170 weapon handler blocked: '+r.code);
     this.journalRecord(r.record,ctx,'WeaponButtonScript.mouseDown',draw);
     return this.queueOriginalGo(ctx,r.record,'the frame + 1');
    }
    // The original AttackScript.new must have established ATTACK_SELECTION.
    // Do NOT call CP170.resolve() here, because it calls attackScriptNew()
    // again and would overwrite the already initialized source instance.
    const r=bridge.binding.dispatchAttack(frame,ctx.slot);
    if(r.status!=='SOURCE_BOUND_HANDLER_EXECUTED')throw Error('Original CP169 attack handler blocked: '+r.code);
    this.journalRecord(r.record,ctx,'AttackButtonScript.mouseDown');
    return this.queueOriginalGo(ctx,r.record,'the frame + 1');
   });
  }
  journalRecord(rec,ctx,expected,draw){
   if(rec?.handler!==expected||!Array.isArray(rec.stage_effects_NOT_executed))
    throw Error('Source result not produced by expected recovered handler '+expected);
   this.record('EXISTING_TRANSLATED_ORIGINAL_HANDLER',{handler:expected,frame:ctx.frame,slot:ctx.slot,
    source_result_seq:rec.seq,explicit_random3:draw??null});
   for(const op of rec.stage_effects_NOT_executed){
    if(op.op==='go')continue;
    this.effect(op.op,{...op,source:expected});
   }
  }
  queueOriginalGo(ctx,rec,expected){
   const go=rec.stage_effects_NOT_executed.filter(x=>x.op==='go');
   if(go.length!==1||go[0].target!==expected)throw Error('Original handler generated unexpected navigation');
   // CP168's rec.source_frame can be stale for later battle phases;
   // ctx.go evaluates relative to CURRENT executing Director score frame.
   return ctx.go(expected);
  }
  register(){
   const e=this.runtime,b=this.bridge;
   this.registerButton(15,114,[30,31,32]);
   this.registerButton(17,130,[31,32]);
   // CP55/CP93 recovered the original score-script assignment; the .ls new
   // handler uses gArmorList values to set 12 armor pip visibility flags.
   e.registerFrameScript(2,14,'new',ctx=>{
    if(ctx.frame!==114||b.combat.phase!=='WEAPON')throw Error('Original weapon frame initialization out of order');
    const s=b.combat.session,a=s.gArmorList;
    if(!Array.isArray(a)||a.length!==16)throw Error('Original armor state missing');
    const p=a[s.gBattleGun-91],o=a[s.gBattleBot-91];
    if(!Number.isFinite(p)||!Number.isFinite(o))throw Error('Invalid native armor index');
    for(let i=0;i<=5;i++){
     if(p<=i)this.effect('set_sprite_visible',{slot:i+33,value:0,source:'WeaponSelecterScript.new'});
     if(o<=i)this.effect('set_sprite_visible',{slot:i+39,value:0,source:'WeaponSelecterScript.new'});
    }
    this.record('ORIGINAL_WEAPON_SCORE_NEW',{player:p,bot:o});
   });
   // Original AttackScript.new sets GundamAttack=NONE and pTimer=0.
   // Reuse the existing CP168 source translation once, not a second timer.
   e.registerFrameScript(2,16,'new',ctx=>{
    if(ctx.frame!==130||b.combat.phase!=='WEAPON_SELECTED'||
       b.combat.session.gGundamWeapon===b.combat.session.gBotWeapon)
     throw Error('AttackScript.new reached outside original non-tie route');
    const rec=b.combat.attackScriptNew();
    this.record('ORIGINAL_ATTACK_SCRIPT_NEW',{handler:rec.handler,frame:ctx.frame});
   });
   // Native Tie Tester.exitFrame: only equal weapon case sets Defend,
   // FindWinner, then go("winner"). CP168/CP85 own the ONE calculation.
   e.registerFrameScript(2,24,'exitFrame',ctx=>{
    if(ctx.frame!==126||b.combat.phase!=='WEAPON_SELECTED')throw Error('Tie Tester called outside authored source state');
    const s=b.combat.session;
    if(s.gGundamWeapon!==s.gBotWeapon)return {status:'NO_TIE'};
    const r=b.resolve();
    if(r.status!=='SOURCE_COMBAT_RESOLVED')throw Error('Source tie resolver blocked: '+r.code);
    this.journalRecord(r.record,{frame:ctx.frame,slot:null},'Tie Tester.exitFrame');
    return this.queueOriginalGo(ctx,r.record,'winner');
   });
   return this;
  }
  audit(){return {checkpoint:176,ports_added:13,
    existing_calculator:'SourceBattle85 via CP168/CP170',
    existing_grid:'SourceGrid86',
    existing_touch:'SourceTouch171',
    source_scene_effects_executed:false,
    director_rng_verified:false,
    original_callback_order_certified:false,
    stage_effects_pending:this.effects.length,
    effects:this.effects.map(clone),events:this.calls.map(clone)};}
 }
 root.GundamDirectorSourcePortsCP176={OriginalHandlerBridge176};
})(typeof window!=='undefined'?window:globalThis);
