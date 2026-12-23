/* CP200 Flash Xtra evidence gate: original embedded SWF timeline metadata
 * is proven, but native Director Flash Asset Xtra scaleMode / loop flags / 
 * directToStage are not in the extracted, verified movie timeline metadata.
 * Prevent rendering tests from silently elevating an assumption to a fact. */
(function(root){'use strict';
const Parent=root.GundamWingFlash199?.FlashTimeline199;
const SWFS=root.GundamWingFlash199?.SWFS;
if(!Parent||!SWFS)throw Error('CP200_NEEDS_ORIGINAL_SWF_METADATA');
class FlashTimeline200 extends Parent{
 constructor(){super();this.nativeBehaviorEvidence={};this.unverifiedRequests=[];}
 sample(slot,member,now,symbol='kaboom',options={}){
  const src=SWFS[symbol];if(!src)throw Error('UNKNOWN_ORIGINAL_SWF:'+symbol);
  const result=super.sample(slot,member,now,symbol);
  // Looping may only be enabled after discovering this sprite's original
  // Flash Xtra loop flag. Default policy: show last physical frame, no fake loop.
  if(options.nativeLoopCertified===true){
   const key=slot+':'+member,elapsed=Math.max(0,now-this.epochs.get(key));
   result.index=Math.floor(elapsed*src.fps/1000)%src.showFrames;
   result.loopBehaviorCertified=true;
  }
  result.directToStageCertified=options.nativeDirectToStageCertified===true;
  result.scaleModeCertified=options.nativeScaleModeCertified===true;
  if(!result.loopBehaviorCertified&&!result.scaleModeCertified){
   this.unverifiedRequests.push({slot,member,symbol});if(this.unverifiedRequests.length>75)this.unverifiedRequests.shift();
  }
  return result;
 }
 audit(){return {...super.audit(),checkpoint:200,headerFrameTimingConfirmed:true,
  nativeXtraLoopFlagsConfirmed:false,nativeXtraScaleModeConfirmed:false,
  sourceOneFrameTransitions:['s1','s2'],
  laserBeamPhysicalShowFrames:SWFS.LaserBeam.showFrames,
  unresolvedXtraInstances:this.unverifiedRequests.slice(-20)};}
}
root.GundamWingFlash200={FlashTimeline200};
})(typeof window!=='undefined'?window:globalThis);
