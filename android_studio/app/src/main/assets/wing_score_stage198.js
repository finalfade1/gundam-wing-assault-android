/* CP198 source-stage geometry + film-loop integration.
 * No changes to CP191 movement, AI, damage, or CP197's return barrier.
 * Data authority: original source score SOURCE_84, native cast register points,
 * and recovered film frames. Palette, Xtra and Director tempo are NOT certified.
 */
(function(root){'use strict';
const Source=root.SOURCE_84;
const Prior=root.GundamWingStage196;
if(!Source?.members||!Source?.films||!Prior?.ScoreStage196)throw Error('CP198_REQUIRES_PRESERVED_SOURCE_STAGE');
const member=(id)=>Source.members[String(id)]||null;
const type=(id)=>Source.member_types[String(id)]?.kind||'unknown';
function finite(v){return typeof v==='number'&&Number.isFinite(v);}
function centerRect(op){return {x:op.cx-op.w/2,y:op.cy-op.h/2,w:op.w,h:op.h};}
function projectedRect(op){
 const m=member(op.member),original=member(op.sourceMember);
 const dynamic=!!(m&&original&&Number(op.member)!==Number(op.sourceMember));
 if(!m||op.filmChild||op.stretch)return {...centerRect(op),geometry:'SCORE_RECT_CENTER',dynamic};
 // A runtime cast member substitution changes the cast registration point,
 // not just its pixels. The authored score rect still supplies sprite loc.
 if(dynamic)return {x:op.cx-m.regx,y:op.cy-m.regy,w:m.width,h:m.height,
   geometry:'SUBSTITUTED_CAST_NATIVE_REG',dynamic};
 // For same-size static score sprites, use the original cast reg point.
 // On mismatched saved rectangles retain the exact authored score geometry:
 // Director's reshape/registration outcome remains unresolved.
 if(m.width===op.w&&m.height===op.h)return {x:op.cx-m.regx,y:op.cy-m.regy,w:op.w,h:op.h,
   geometry:'NATIVE_SCORE_REG',dynamic:false};
 return {...centerRect(op),geometry:'SCORE_RECT_MISMATCH_UNCERTIFIED',dynamic:false};
}
function filmChildRect(parent,film,child){
 // Native saved film rect is [top,left,bottom,right]. CP84 previously drew
 // children in *untranslated* film-local coordinates. Map each child's local
 // centre, rectangle size and parent placement together. Scaling remains a
 // flagged candidate when author-ed parent dimensions differ from film rect.
 const [top,left,bottom,right]=film.rect;
 const w=right-left,h=bottom-top;
 if(!(w>0&&h>0))throw Error('CP198_INVALID_ORIGINAL_FILM_RECT');
 const fx=(left+right)/2,fy=(top+bottom)/2;
 const sx=parent.w/w,sy=parent.h/h;
 return {...child,sourceMember:child.member,filmChild:true,
  cx:parent.cx+(child.cx-fx)*sx,cy:parent.cy+(child.cy-fy)*sy,
  w:child.w*sx,h:child.h*sy,blend:parent.blend??100,
  nativeFilmGeometryCertified:sx===1&&sy===1,filmScale:{x:sx,y:sy}};
}
class ScoreStage198 extends Prior.ScoreStage196 {
 constructor(stage){super(stage);this.nativeRegistrations=0;this.castChanges=0;this.castGeom=[];
  this.filmChildDraws=0;this.filmTransitions=[];this.lastFilmVisuals=[];
  this._filmFrame=0;this._filmKnown=new Set();this._filmVisited=new Set();this.unverifiedXtra=0;
  this.sourceScaledFilmChildren=0;this.strobeFallbacks=0;this._lastFilmNow=0;
 }
 resolve(frame,snapshot,game,now=0){
  const result=super.resolve(frame,snapshot,game,now);
  // Do not discard the score dimensions: the original Score is immutable.
  for(const op of result){const b=projectedRect(op);op.renderRect=b;op.kind=type(op.member);
   if(b.dynamic&&this.castGeom.length<150)this.castGeom.push({frame,slot:op.slot,from:op.sourceMember,to:op.member,
    originalScore:{w:op.w,h:op.h},renderRect:b});}
  return result;
 }
 _drawBitmap(op,preferLegacy=true){
  // Keep the CP196 verified native placement and fixed Treize-header repair,
  // but project everything else through recovered cast metadata.
  if(this.activeFrame===89&&op.slot>=91&&op.slot<=106&&!op.filmChild)
   return super._drawBitmap(op,preferLegacy);
  const m=member(op.member),stage=this.stage;
  if(!m)return super._drawBitmap(op,preferLegacy);
  const b=op.renderRect||projectedRect(op),file='m'+String(op.member).padStart(3,'0')+'.png';
  const entry=stage.images?.get(file);
  // Native/index-only grayscale bitmaps are strictly a *fallback*; prefer the
  // preserved calibrated RGBA art, but never claim it is Macromedia palette parity.
  const img=entry?.ready?entry.image:stage.extraImage('assets/'+file);
  if(!img){this.note(Number(op.member));return false;}
  const c=stage.ctx;c.save();c.globalAlpha=Math.max(0,Math.min(1,(op.blend??100)/100));
  c.drawImage(img,b.x,b.y,b.w,b.h);c.restore();
  if(b.geometry==='NATIVE_SCORE_REG')this.nativeRegistrations++;
  if(b.geometry==='SUBSTITUTED_CAST_NATIVE_REG')this.castChanges++;
  if(op.filmChild)this.filmChildDraws++;
  // CP196's fixed Treize bitmap needs a separate contextual Mobile Doll overlay.
  if(this.activeFrame>=105&&this.activeFrame<=149&&op.slot===22&&Number(op.member)===23&&!op.filmChild&&
   this.activeBot>=96&&this.activeBot<=106&&this.activeBot!==105){this.drawMobileDollHUD(this.activeBot);this.mobileDollHudRestorations++;}
  return true;
 }
 _drawFilmChild(op,now,depth){
  if(depth>3){this.note(op.member);return false;}
  const k=type(op.member);
  if(k==='bitmap')return this._drawBitmap(op,true);
  if(k==='filmLoop')return this._film198(op,now,depth+1);
  if(k==='xtra'){
   this.unverifiedXtra++;
   // Original kaboom is a Flash Xtra. Use recovered CP183 vector captures
   // as explicit candidates, not as alleged native Flash Asset Xtra playback.
   if(Number(op.member)===126){
    const n=1+(Math.floor(now/100)%25),file='assets/kaboom_'+String(n).padStart(2,'0')+'.png';
    const img=this.stage.extraImage(file);const r=centerRect(op);
    if(img){this.stage.ctx.save();this.stage.ctx.globalAlpha=(op.blend??100)/100;
     this.stage.ctx.drawImage(img,r.x,r.y,r.w,r.h);this.stage.ctx.restore();return true;}
   }
  }
  this.note(op.member);return false;
 }
 _film198(op,now,depth=0){
  const film=Source.films[String(op.member)];if(!film?.frames?.length){this.note(op.member);return false;}
  this.filmSamples++;
  const channel=String(op.slot),old=this.filmEpochs.get(channel);
  // A film-loop held by a channel continues across ordinary Score frame
  // transitions; leaving the Score and returning starts a new film lifetime.
  const epoch=old?.member===op.member&&this._filmKnown.has(channel)?old.epoch:now;
  this.filmEpochs.set(channel,{member:op.member,epoch});this._filmVisited.add(channel);
  const index=Math.floor(Math.max(0,now-epoch)/100)%film.frames.length;
  const prior=this.lastFilmVisuals.find(x=>x.slot===op.slot&&x.member===op.member);
  if(!prior||prior.index!==index){this.filmTransitions.push({slot:op.slot,member:op.member,index});
   if(this.filmTransitions.length>150)this.filmTransitions.shift();}
  const sample={slot:op.slot,member:op.member,index,total:film.frames.length};
  this.lastFilmVisuals=this.lastFilmVisuals.filter(x=>x.slot!==op.slot);this.lastFilmVisuals.push(sample);
  this.lastFilmState.push(sample);if(this.lastFilmState.length>20)this.lastFilmState.shift();
  // 140/141 are palette-sensitive full-screen strobes. Their underlying native
  // 8-bit palette cannot yet be certified; retain the calibrated battle stage
  // rather than painting false grayscale while still sampling original phases.
  if(Number(op.member)===140||Number(op.member)===141){this.strobeFallbacks++;
   this.stage.drawImage('battle_blue_original.png',0,0,432,330);return true;}
  let drawn=false;
  for(const child of film.frames[index]){
   const adjusted=filmChildRect(op,film,child);
   if(!adjusted.nativeFilmGeometryCertified)this.sourceScaledFilmChildren++;
   drawn=this._drawFilmChild(adjusted,now,depth)||drawn;
  }
  return drawn;
 }
 _film(op,now){return this._film198(op,now,0);}
 draw(frame,snapshot,game,now=0){
  this._filmVisited=new Set();this._lastFilmNow=now;
  // Resolve and paint from preserved native score and CP196 journal.
  const out=super.draw(frame,snapshot,game,now);
  this._filmKnown=this._filmVisited;
  for(const key of this.filmEpochs.keys())if(!this._filmKnown.has(key))this.filmEpochs.delete(key);
  return out;
 }
 audit(){return {...super.audit(),checkpoint:198,
  verifiedSourceCastGeometryApplied:true,sourceNativeRegisterDraws:this.nativeRegistrations,
  sourceDynamicMemberDraws:this.castChanges,castGeometrySamples:this.castGeom.slice(-15),
  sourceFilmChildDraws:this.filmChildDraws,scaledFilmChildrenUncertified:this.sourceScaledFilmChildren,
  sampledOriginalFilmFrames:this.lastFilmVisuals.slice(-10),filmSampleTransitions:this.filmTransitions.slice(-20),
  strobePaletteFallbackDraws:this.strobeFallbacks,FlashXtraCandidateOps:this.unverifiedXtra,
  director7FilmTempoCertified:false,director7PaletteCertified:false,
  mobileDollHUDNativeCertified:false};}
}
class WingPresentation198 extends Prior.WingPresentation196 {
 constructor(canvas){super(canvas);this.scoreStage=new ScoreStage198(this);}
 audit(){return {...super.audit(),checkpoint:198,sourceScoreRenderStage:'CP198 original cast/film geometry; native pixel parity unverified'};}
}
root.GundamWingStage198={WingPresentation198,ScoreStage198,projectedRect,filmChildRect};
})(typeof window!=='undefined'?window:globalThis);
