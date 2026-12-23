/* CP175 exact, bounded ports of two original score-script exitFrame handlers.
 * DO NOT use synthetic handlers to overcome any remaining source dependencies.
 * Both were already decompiled by CP55 and inventoried by CP93. */
(function(root){'use strict';
function registerVerifiedSourceFrameHandlers175(runtime){
 if(!runtime||typeof runtime.registerFrameScript!=='function')throw Error('Original CP175 event runtime required');
 // BehaviorScript 11 - LoopNOOop.ls: on exitFrame / go(the frame) / end
 runtime.registerFrameScript(2,11,'exitFrame',ctx=>ctx.go('the frame'));
 // BehaviorScript 14 - WeaponSelecterScript.ls: exact source call ordering.
 // This stops if any original doyourthing handler has not yet been ported.
 runtime.registerFrameScript(2,14,'exitFrame',ctx=>{
  const r=ctx.sendAllSprites('doyourthing');
  if(r.status==='BLOCKED')return r;
  return ctx.go('the frame');
 });
 return runtime;
}
root.GundamDirector7RecoveredFramePortsCP175={registerVerifiedSourceFrameHandlers175};
})(typeof window!=='undefined'?window:globalThis);
