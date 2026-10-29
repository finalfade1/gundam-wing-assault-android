/* CP201 recovered original VWSC authored Score tempo: explicit 20 fps through
 * frame 259, inherited through 363. The game continues to use prior CP197
 * score/controller bridge and its bounded per-render-frame catch-up policy.
 * Native Director callback ordering within a 50ms Score frame is NOT certified. */
(function(root){'use strict';
const Parent=root.GundamWingEventClock200?.WingEventClock200;
const score=root.GundamNativeScore201;
if(!Parent||!score||score.nativeScoreFps!==20)throw Error('CP201_CLOCK_REQUIRES_SCORE');
class WingEventClock201 extends Parent{
 constructor(options){super({...options,ticksPerSecond:score.nativeScoreFps});
  this.originalScoreFpsVerified=true;this.sourceDataHash=score.basis;}
 audit(){return {...super.audit(),checkpoint:201,
  originalNativeScoreFrameRate:20,sourceAuthoredMovieTempoCertified:true,
  historicalDirector7EventCallbackOrderingCertified:false};}
}
root.GundamWingEventClock201={WingEventClock201};
})(typeof window!=='undefined'?window:globalThis);
