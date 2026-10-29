/* CP198: freeze the original-source event clock and visual film time together
 * during app pause/Android focus loss; no gameplay or scheduling-rule changes.
 * The clock rate itself remains a documented 12Hz research assumption.
 */
(function(root){'use strict';
const Parent=root.GundamWingEventClock195?.WingEventClock195;
if(!Parent)throw Error('CP198_NEEDS_CP195_CLOCK');
class WingEventClock198 extends Parent {
 constructor(opts){super(opts);this.paused=false;this.visualTime=0;this.pauseCount=0;this.resumeCount=0;this.pausedFrames=0;this.clockResets=0;}
 pause(){if(this.paused)return;this.paused=true;this.pauseCount++;this.previous=null;this.lag=0;}
 resume(){if(!this.paused)return;this.paused=false;this.resumeCount++;this.previous=null;this.lag=0;}
 onFrame(timestamp){if(!this.running)return;
  if(this.paused){this.pausedFrames++;this.previous=null;this.lag=0;this.handle=this.requestFrame(this.onFrame);return;}
  const current=Number.isFinite(timestamp)?timestamp:this.now();
  if(this.previous!==null)this.visualTime+=Math.max(0,Math.min(250,current-this.previous));
  return super.onFrame(current);
 }
 start(){this.visualTime=0;super.start();}
 audit(){return {...super.audit(),checkpoint:198,pauseCount:this.pauseCount,resumeCount:this.resumeCount,
  pausedFrames:this.pausedFrames,logicalPresentationMilliseconds:this.visualTime,
  gameAndFilmClocksFrozenOnPause:true};}
}
root.GundamWingEventClock198={WingEventClock198};
})(typeof window!=='undefined'?window:globalThis);
