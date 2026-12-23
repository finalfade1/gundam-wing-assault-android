/* CP182 uses, does not replace, CP181 source handler lifetime and CP175 frame dispatch.
 * Frame103/104 only proceed if an actual validated Stage capture and named cast
 * provider are supplied. Neither is fabricated in the shipping research UI.
 */
(function(root){'use strict';
const SHA='3a278472f25587cbda5b3e768917719fcd15c9f4d6830c2b91e4526850e93336';
class SourceTransition182 extends root.GundamSourceTransitionCP181.SourceTransition181 {
 constructor(runtime,{snapshotProvider=null,castProvider=null}={}){
  super(runtime);
  // Original .dir MCsL proved Strobes is native castLib 4 (initially empty).
  // Do not rely on a nonexistent Strobes.cst file or invent a new cast.
  this.nativeStrobes=castProvider===null&&root.GundamOriginalStrobesCP182?.NativeStrobesCast182?
    new root.GundamOriginalStrobesCP182.NativeStrobesCast182():null;
  this.stageCast=new root.GundamOriginalStageCastCP182.OriginalStageCast182({snapshotProvider,
   castProvider:castProvider|| (this.nativeStrobes?()=>this.nativeStrobes:null)});
 }
 register(){super.register();this.runtime.registerFrameScript(2,23,'exitFrame',(ctx,state)=>{
  if(![103,104].includes(ctx.frame)||!state.created||this.gStobeN!==ctx.frame-103)
   throw Error('CP182_SOURCE_CONVERTTOPICT_LIFETIME_DRIFT');
  let staged;
  try{staged=this.stageCast.preflight(ctx.frame,this.gStobeN+1);}
  catch(e){const code=String(e.message||e).split(':')[0];
   this.calls.push({source:'ConvertTopict.exitFrame',frame:ctx.frame,
    fidelity:'BLOCKED_BEFORE_SOURCE_MUTATION',code});
   return this.runtime._block(code,{frame:ctx.frame,
    source:'Scripts/BehaviorScript 23 - ConvertTopict.ls',reason:String(e.message||e),
    originalStagePixelsCaptured:false,counterUnchanged:this.gStobeN});}
  // Native source performs create picture / move / increment. This commit
  // represents only a normalized bitmap *data* model, not Director rendering.
  const record=this.stageCast.commit(staged);
  this.gStobeN++;
  this.calls.push({source:'ConvertTopict.exitFrame',frame:ctx.frame,
   fidelity:staged.fixture?'EXPLICIT_NON_ORIGINAL_PIXEL_FIXTURE':'PIXELS_SUPPLIED_UNVERIFIED',
   castSlot:record.slot,checksum:record.checksum,bitmapRendered:false});
 },{sourceSha256:SHA});return this;}
 audit(){return {...super.audit(),checkpoint:182,sourceCaptureModel:this.stageCast.audit(),
  authenticStageCaptureSucceeded:false};}
}
root.GundamSourceTransitionCP182={SourceTransition182};
})(typeof window!=='undefined'?window:globalThis);
