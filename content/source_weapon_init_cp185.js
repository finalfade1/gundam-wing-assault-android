/* CP185: literal port of ORIGINAL BehaviorScript 8 - WeaponInit.ls::new.
 * Source and compiled LASM: sprt=me.spriteNum; sprite(sprt).visible=0.
 * No new combat, score scheduler, raster renderer, or fabricated stage state.
 * Deliberately keeps source requests journaled rather than claiming pixels were drawn.
 */
(function(root){'use strict';
const SOURCE_SHA='72beb937f0dd0ebe3fb5edba3561e14d13dd8bb04baa3b91dca4909345c0f8dd';
const copy=x=>JSON.parse(JSON.stringify(x));
class SourceWeaponInit185 {
 constructor(runtime,boot,bridge){
  if(!runtime?.register||!runtime?.score?.frames||!runtime?.bindings?.bindings||!boot?.stage||!bridge?.combat)
   throw Error('CP185_REQUIRES_EXISTING_SOURCE_RUNTIME_STAGE_AND_CP170_COMBAT');
  this.runtime=runtime;this.boot=boot;this.bridge=bridge;this.calls=[];
 }
 register(){
  this.runtime.register('BehaviorScript',8,'new',(ctx,state)=>{
   const {frame,slot}=ctx;
   if(!Number.isInteger(frame)||frame<114||frame>149||![5,6].includes(slot)||!state)
    throw Error('CP185_WEAPONINIT_ORIGINAL_SPRITE_CONTEXT_MISMATCH');
   if(Object.prototype.hasOwnProperty.call(state,'cp185WeaponInit'))
    throw Error('CP185_WEAPONINIT_DUPLICATE_NEW_ON_SAME_INSTANCE');
   const native=(ctx.sourceBindings.bindings[String(frame)]||[]).find(b=>b.slot===slot);
   const layer=(ctx.sourceScore.frames[String(frame)]||[]).find(b=>b.slot===slot);
   if(!native||native.script_member!==8||!native.dispatch_eligible||!layer||
      native.sprite_cast_member!==layer.member)
    throw Error('CP185_WEAPONINIT_CAST_BINDING_DRIFT');
   if(!this.bridge.opened||this.bridge.committed||!['WEAPON','WEAPON_SELECTED','ATTACK_SELECTION','RESOLVED'].includes(this.bridge.combat.phase))
    throw Error('CP185_WEAPONINIT_WITHOUT_NATIVE_OPEN_ENCOUNTER');
   // Original property assignment has two instructions; do not guess rendering.
   state.sprt=ctx.spriteNum;
   state.cp185WeaponInit=true;
   this.boot.stage('sprite.visible',{slot:state.sprt,value:0,source:'WeaponInit.new',
     stagePixelsRendered:false,originalSourceSha256:SOURCE_SHA});
   const record={frame,slot,script:8,source:'Scripts/BehaviorScript 8 - WeaponInit.ls',
    action:'sprite(sprt).visible = 0',rendered:false};
   this.calls.push(record);return copy(record);
  },{sourceSha256:SOURCE_SHA});
  return this;
 }
 audit(){return {checkpoint:185,originalSourceSha256:SOURCE_SHA,
  originalNativeDirectorSemanticsCertified:false,stageWritesRendered:false,calls:this.calls.map(copy)};}
}

const CONTINUE_SHA='2d54023e840d8b3aef1b7df3c67e6bcc8199a44464c9c9cc3c391ade807f5014';
class SourceContinueInit185 {
 constructor(runtime,bridge){
  if(!runtime?.register||!runtime?.bindings?.bindings||!bridge?.combat)
   throw Error('CP185_REQUIRES_ORIGINAL_CONTINUE_RUNTIME_AND_COMBAT');
  this.runtime=runtime;this.bridge=bridge;this.calls=[];
 }
 register(){
  this.runtime.register('BehaviorScript',19,'new',(ctx,state)=>{
   const frame=ctx.frame,slot=ctx.slot;
   if(!Number.isInteger(frame)||frame<130||frame>149||![50,51].includes(slot)||!state)
    throw Error('CP185_CONTINUE_ORIGINAL_SPRITE_CONTEXT_MISMATCH');
   const b=(ctx.sourceBindings.bindings[String(frame)]||[]).find(x=>x.slot===slot);
   if(!b||b.script_member!==19||!b.dispatch_eligible||
    !ctx.sourceScore.frames[String(frame)].some(x=>x.slot===slot&&x.member===b.sprite_cast_member))
    throw Error('CP185_CONTINUE_SOURCE_BINDING_DRIFT');
   if(Object.prototype.hasOwnProperty.call(state,'cp185ContinueInit'))
    throw Error('CP185_CONTINUE_DUPLICATE_INSTANCE_NEW');
   if(!this.bridge.opened||this.bridge.committed||!['ATTACK_SELECTION','RESOLVED'].includes(this.bridge.combat.phase))
    throw Error('CP185_CONTINUE_REQUIRES_ACTIVE_ORIGINAL_BATTLE');
   state.state=0;state.Cycle=0;state.sprt=ctx.spriteNum;
   state.opacity=0;state.DIRECTION=0;state.cp185ContinueInit=true;
   const record={frame,slot,source:'Scripts/BehaviorScript 19 - Continue Fight script.ls',
    action:'state=0; Cycle=0; sprt=me.spriteNum; opacity=0; DIRECTION=0',rendered:false};
   this.calls.push(record);return copy(record);
  },{sourceSha256:CONTINUE_SHA});
  return this;
 }
 audit(){return {checkpoint:185,originalSourceSha256:CONTINUE_SHA,
  onlyNewHandlerPorted:true,otherContinueCallbacksUnported:true,calls:this.calls.map(copy)};}
}
root.GundamSourceWeaponInitCP185={SourceWeaponInit185,SourceContinueInit185,SOURCE_SHA,CONTINUE_SHA};
})(typeof window!=='undefined'?window:globalThis);
