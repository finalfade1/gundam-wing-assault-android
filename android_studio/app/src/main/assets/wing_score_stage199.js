/* CP199 combines source Score/cast, source-key ink candidates, and original SWF
 * header timing. Source PCM/gameplay untouched. Honest compatibility flags. */
(function(root){'use strict';
const Base=root.GundamWingStage198,Palette=root.GundamWingPaletteInk199,Flash=root.GundamWingFlash199;
if(!Base?.ScoreStage198||!Palette?.BitmapInk199||!Flash?.FlashTimeline199)throw Error('CP199_DEPENDENCY_MISSING');
class ScoreStage199 extends Base.ScoreStage198 {
 constructor(stage){super(stage);this.ink199=new Palette.BitmapInk199(stage);this.flash199=new Flash.FlashTimeline199();this.inkOperations=0;this.currentPalette=null;}
 _drawBitmap(op,preferLegacy=true){
  // CP196's grid and Mobile Doll contextual restoration still need their own
  // source-backed hooks; preserve them without changing original engine data.
  if(this.activeFrame===89&&op.slot>=91&&op.slot<=106&&!op.filmChild)
   return super._drawBitmap(op,preferLegacy);
  const m=root.SOURCE_84.members[String(op.member)];if(!m)return super._drawBitmap(op,preferLegacy);
  const result=this.ink199.choose(op,preferLegacy);
  if(!result.image)return false;
  const box=op.renderRect||Base.projectedRect(op);
  const ctx=this.stage.ctx;ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,(op.blend??100)/100));
  ctx.drawImage(result.image,box.x,box.y,box.w,box.h);ctx.restore();
  if(result.status==='SOURCE_INK_MASK_APPLIED'){this.ink199.inkMaskDraws++;this.inkOperations++;}
  if(box.geometry==='SUBSTITUTED_CAST_NATIVE_REG')this.castChanges++;
  if(box.geometry==='NATIVE_SCORE_REG')this.nativeRegistrations++;
  if(op.filmChild)this.filmChildDraws++;
  if(this.activeFrame>=105&&this.activeFrame<=149&&op.slot===22&&Number(op.member)===23&&!op.filmChild&&
    this.activeBot>=96&&this.activeBot<=106&&this.activeBot!==105){this.drawMobileDollHUD(this.activeBot);this.mobileDollHudRestorations++;}
  return true;
 }
 _drawFilmChild(op,now,depth){
  if(Number(op.member)!==126)return super._drawFilmChild(op,now,depth);
  const info=this.flash199.sample(op.slot,op.member,now,'kaboom');
  const file='assets/kaboom_'+String(info.index+1).padStart(2,'0')+'.png';
  const img=this.stage.extraImage(file);if(!img)return false;
  const r=Base.projectedRect(op);const c=this.stage.ctx;c.save();c.globalAlpha=(op.blend??100)/100;
  c.drawImage(img,r.x,r.y,r.w,r.h);c.restore();return true;
 }
 draw(frame,snapshot,game,now=0){this.currentPalette=this.ink199.observe(frame);
  this.flash199.beginDraw();try{return super.draw(frame,snapshot,game,now);}finally{this.flash199.endDraw();}}
 audit(){return {...super.audit(),checkpoint:199,paletteInk:this.ink199.audit(),flashTiming:this.flash199.audit(),
  actualDirectorpixelEquivalenceCertified:false};}
}
class WingPresentation199 extends Base.WingPresentation198 {
 constructor(canvas){super(canvas);this.scoreStage=new ScoreStage199(this);}
 audit(){return {...super.audit(),checkpoint:199,paletteInkAndFlashHeadersIntegrated:true};}
}
root.GundamWingStage199={ScoreStage199,WingPresentation199};
})(typeof window!=='undefined'?window:globalThis);
