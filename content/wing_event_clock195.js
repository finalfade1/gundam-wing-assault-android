/* CP195 original-source game events run on a fixed logical clock.
 * Canvas display uses requestAnimationFrame independently. The native Director
 * movie FPS is NOT certified; researchTicksPerSecond is a configurable fallback.
 */
(function(root){'use strict';
class WingEventClock195 {
 constructor({step,draw,requestFrame,cancelFrame,now,ticksPerSecond=12,maxCatchup=3}){
  if(!(ticksPerSecond>0&&ticksPerSecond<=120))throw Error('CP195_BAD_UNVERIFIED_RESEARCH_TEMPO');
  this.step=step;this.draw=draw;this.requestFrame=requestFrame;this.cancelFrame=cancelFrame;
  this.now=now;this.tickDuration=1000/ticksPerSecond;this.maxCatchup=maxCatchup;
  this.running=false;this.previous=null;this.lag=0;this.handle=null;this.ticks=0;this.renders=0;this.overruns=0;this.errors=[];this.events=[];
  this.onFrame=this.onFrame.bind(this);
 }
 onFrame(time){if(!this.running)return;const current=Number.isFinite(time)?time:this.now();
  const dt=this.previous===null?0:Math.max(0,Math.min(250,current-this.previous));this.previous=current;this.lag+=dt;
  let budget=0;while(this.lag>=this.tickDuration&&budget<this.maxCatchup){
   try{const r=this.step();this.events.push({tick:this.ticks,status:r?.status||'UNKNOWN',frame:r?.frame??null});
    if(this.events.length>200)this.events.shift();}catch(e){this.errors.push(String(e.stack||e));this.stop();return;}
   this.ticks++;this.lag-=this.tickDuration;budget++;
  }
  if(this.lag>=this.tickDuration){this.overruns++;this.lag=this.lag%this.tickDuration;}
  try{this.draw(current,this.lag/this.tickDuration);this.renders++;}catch(e){this.errors.push(String(e.stack||e));this.stop();return;}
  this.handle=this.requestFrame(this.onFrame);
 }
 start(){if(this.running)return;this.previous=null;this.lag=0;this.running=true;this.handle=this.requestFrame(this.onFrame);}
 stop(){this.running=false;if(this.handle!==null){this.cancelFrame(this.handle);this.handle=null;}this.previous=null;this.lag=0;}
 audit(){return {ticks:this.ticks,renders:this.renders,overruns:this.overruns,errors:this.errors.slice(-10),
  researchEventTickMillis:this.tickDuration,nativeDirectorMovieTempoCertified:false,visualRefreshSeparatedFromGameEvents:true};}
}
root.GundamWingEventClock195={WingEventClock195};
})(typeof window!=='undefined'?window:globalThis);
