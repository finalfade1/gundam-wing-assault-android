/* CP181 source-frame handler integration at native score frame 103.
 * Previously hidden behind CP175 ORIGINAL_SCORE_HANDLER_NOT_YET_PORTED.
 * Do not generate a synthetic stage picture or Strobes external cast.
 */
(function(root){'use strict';
const SHA='3a278472f25587cbda5b3e768917719fcd15c9f4d6830c2b91e4526850e93336';
class SourceTransition181 {
 constructor(runtime){if(!runtime?.registerFrameScript)throw Error('CP175 score runtime required');
  this.runtime=runtime;this.calls=[];this.gStobeN=null;}
 register(){const e=this.runtime;
  e.registerFrameScript(2,23,'new',(ctx,state)=>{
   if(ctx.frame!==103||this.gStobeN!==null||state.created)
    throw Error('NATIVE_CONVERTTOPICT_SOURCE_INSTANCE_LIFETIME_DRIFT');
   // Original Lingo 'on new me': gStobeN = 0. Frame103/104 share the
   // same recovered script detail index; creation must not repeat at 104.
   this.gStobeN=0;state.created=true;
   this.calls.push({source:'ConvertTopict.new',frame:ctx.frame,gStobeN:0,
    sceneRendering:false});
  },{sourceSha256:SHA});
  e.registerFrameScript(2,23,'exitFrame',(ctx,state)=>{
   if(![103,104].includes(ctx.frame)||!state.created||this.gStobeN!==0)
    throw Error('NATIVE_CONVERTTOPICT_SOURCE_STATE_DRIFT');
   // Original first increments global gStobeN, then creates bitmap cast
   // from (the stage).picture, moves it to an external 'Strobes' cast.
   // The archived DCR does not include a separate Strobes cast or a live
   // rendered bitmap compositor. Fail BEFORE mutating cast or source state.
   this.calls.push({source:'ConvertTopict.exitFrame',frame:ctx.frame,
    nextOriginalOperation:'gStobeN = gStobeN + 1; new(#bitmap); (the stage).picture; move(..., castLib "Strobes")',
    fidelity:'BLOCKED_NOT_FABRICATED'});
   return e._block('ORIGINAL_STAGE_PICTURE_AND_STROBES_CAST_UNAVAILABLE',{
    source:'Scripts/BehaviorScript 23 - ConvertTopict.ls',
    originalFrame:ctx.frame,requires:['Director stage.picture bitmap pixels','external Strobes cast library','Director cast member move semantics'],
    originalLingoPreserved:true,actionCompleted:false});
  },{sourceSha256:SHA});
  return this;
 }
 audit(){return {checkpoint:181,originalConvertTopictNewPorted:true,
  originalStrobeCaptureImplemented:false,stagePixelsFabricated:false,
  sourceCalls:this.calls.slice()};}
}
root.GundamSourceTransitionCP181={SourceTransition181};
})(typeof window!=='undefined'?window:globalThis);
