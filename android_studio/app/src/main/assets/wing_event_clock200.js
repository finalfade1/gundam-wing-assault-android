/* CP200: preserve all source ticks even when WebView rendering is late.
 * A dropped simulation tick can discard an original event; CP195 dropped
 * clock debt after exceeding maxCatchup. This clock retains that debt and
 * separates game steps from visual frames. Native tempo remains unverified. */
(function(root){'use strict';
const Parent=root.GundamWingEventClock199?.WingEventClock199;
if(!Parent)throw Error('CP200_NEEDS_CP199_CLOCK');
class WingEventClock200 extends Parent{
 constructor(opts){super(opts);this.noTickDrops=true;this.backlogPeak=0;this.lateFrames=0;
  this.frameTransitions=[];this.onDirectorFrameExit=opts.onDirectorFrameExit||(()=>{});
  this.readFrame=opts.readFrame||(()=>null);this.manualTempoVerified=false;}
 onFrame(timestamp){if(!this.running)return;
  if(this.paused){this.pausedFrames++;this.previous=null;this.handle=this.requestFrame(this.onFrame);return;}
  const now=Number.isFinite(timestamp)?timestamp:this.now();
  const dt=this.previous===null?0:Math.max(0,now-this.previous);
  this.previous=now;this.visualTime+=dt;this.lag+=dt;
  let count=0;
  while(this.lag+1e-8>=this.tickDuration&&count<this.maxCatchup){
   const before=this.readFrame();
   try{const result=this.step();const after=this.readFrame();
    this.events.push({tick:this.ticks,status:result?.status||'UNKNOWN',frame:after});
    if(this.events.length>200)this.events.shift();
    if(before!==after){this.frameTransitions.push({tick:this.ticks,from:before,to:after});
     if(this.frameTransitions.length>100)this.frameTransitions.shift();
     // This is a frame-change witness, not proof that every same-frame
     // exitFrame callback or nested goto obeys Director 7 semantics.
     if(before===70)this.onDirectorFrameExit(70);}
   }catch(e){this.errors.push(String(e.stack||e));this.stop();return;}
   this.ticks++;this.lag-=this.tickDuration;count++;
  }
  if(this.lag>=this.tickDuration){this.lateFrames++;this.backlogPeak=Math.max(this.backlogPeak,this.lag);}
  try{this.draw(this.visualTime,this.lag/this.tickDuration);this.renders++;}
  catch(e){this.errors.push(String(e.stack||e));this.stop();return;}
  this.handle=this.requestFrame(this.onFrame);
 }
 audit(){return {...super.audit(),checkpoint:200,droppedEventTicks:0,
  retainedBacklogMilliseconds:this.lag,backlogPeakMilliseconds:this.backlogPeak,
  lateVisualFrames:this.lateFrames,frameTransitions:this.frameTransitions.slice(-25),
  nativeDirectorMovieTempoCertified:false,sourceFrameExitFiringOnlyInferredOnChange:true};}
}
root.GundamWingEventClock200={WingEventClock200};
})(typeof window!=='undefined'?window:globalThis);
