/* SWF header/ShowFrame metadata decoded directly from original embedded files.
 * Flash's movie timing belongs to Flash, not the unverified Director Score FPS.
 */
(function(root){'use strict';
const SWFS=Object.freeze({
 'kaboom':Object.freeze({frames:25,fps:12,showFrames:25,swfVersion:4,source:'reference/original_flash/kaboom.swf'}),
 's1':Object.freeze({frames:1,fps:12,showFrames:1,swfVersion:4,source:'reference/original_flash/s1.swf'}),
 's2':Object.freeze({frames:1,fps:12,showFrames:1,swfVersion:4,source:'reference/original_flash/s2.swf'}),
 'BanDai':Object.freeze({frames:1,fps:15,showFrames:1,swfVersion:3,source:'reference/original_flash/BanDai.swf'}),
 'LaserBeam':Object.freeze({frames:2,fps:12,showFrames:1,swfVersion:1,source:'reference/original_flash/LaserBeam.swf',warning:'Only one physical ShowFrame record'})});
class FlashTimeline199 {
 constructor(){this.epochs=new Map();this.visited=new Set();this.samples=[];this.unverifiedScaleMode=true;}
 beginDraw(){this.visited.clear();}
 sample(slot,member,now,symbol='kaboom'){
  const src=SWFS[symbol];if(!src)throw Error('UNKNOWN_ORIGINAL_SWF:'+symbol);
  const key=slot+':'+member;this.visited.add(key);
  if(!this.epochs.has(key))this.epochs.set(key,Math.max(0,now));
  const elapsed=Math.max(0,now-this.epochs.get(key));
  const index=Math.min(src.showFrames-1,Math.floor(elapsed*src.fps/1000));
  const result={slot,member,symbol,index,authoredFrames:src.frames,sourceFps:src.fps,
   loopBehaviorCertified:false,scaleModeCertified:false};
  this.samples.push(result);if(this.samples.length>60)this.samples.shift();return result;
 }
 endDraw(){for(const key of this.epochs.keys())if(!this.visited.has(key))this.epochs.delete(key);}
 audit(){return {originalSWFs:SWFS,sourceHeaderFrameRatesVerified:true,lastSamples:this.samples.slice(-10),
  directorFlashAssetXtraScaleModeCertified:false,flashAutoLoopCertified:false};}
}
root.GundamWingFlash199={SWFS,FlashTimeline199};
})(typeof window!=='undefined'?window:globalThis);
