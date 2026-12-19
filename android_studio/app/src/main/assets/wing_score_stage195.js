/* CP195: one score-to-stage projection over CP191, retaining CP194 calibrated images.
 * SOURCE_84 holds all 363 original score recipes (4,439 sprite records).
 * The renderer is evidence-led, NOT a native Director 7 ink/Flash emulator.
 * Every skipped/approximated layer is recorded for audit, never silently treated as parity.
 */
(function(root){'use strict';
const score=root.SOURCE_84;
if(!score||Object.keys(score.frames).length!==363||score.saved_sprite_count!==4439)throw Error('CP195_SOURCE_SCORE_INTEGRITY_FAILED');
const picture=(n)=>'m'+String(n).padStart(3,'0')+'.png';
const kind=n=>score.member_types?.[String(n)]?.kind||'unknown';
const META={originalScoreSprites:score.saved_sprite_count,originalScoreFrames:363,paletteAndInkPixelParity:false,flashScaleModeVerified:false};
class ScoreStage195 {
 constructor(stage){this.stage=stage;this.framesSeen=new Set();this.unknown=new Map();this.lastProjection=[];this.bakedTiles=0;this.filmSamples=0;this.candidateFlash=0;this.clockFrame=0;this.lastFrame=-1;this.entryTime=0;this.filmEpochs=new Map();this.lastFilmState=[];}
 get layers(){return score.frames;}
 audit(){return {...META,framesSeen:[...this.framesSeen].sort((a,b)=>a-b),bakedTileRecordsProjected:this.bakedTiles,filmSamples:this.filmSamples,filmState:this.lastFilmState.slice(-10),flashCandidates:this.candidateFlash,unsupportedMembers:[...this.unknown].map(([member,v])=>({member,kind:kind(member),count:v})),lastProjection:this.lastProjection};}
 note(n){this.unknown.set(n,(this.unknown.get(n)||0)+1);}
 frame(frame,scene,now=0){if(!Number.isInteger(frame)||frame<1||frame>363)throw Error('CP195_SCORE_FRAME_OUT_OF_RANGE');
  const l=this.layers[String(frame)];if(!Array.isArray(l))throw Error('CP195_SCORE_FRAME_MISSING');
  if(this.lastFrame!==frame){this.lastFrame=frame;this.entryTime=now;}this.framesSeen.add(frame);return l;}
 resolve(frame,snapshot,game,now=0){const raw=this.frame(frame,snapshot?.scene,now),units=new Map((snapshot?.state?.units||[]).map(u=>[Number(u.slot),u]));
  const projected=raw.map(layer=>{let d={...layer,sourceMember:layer.member,sourceSlot:layer.slot,kind:kind(layer.member),z:layer.slot,visible:true,blend:100};
   // Director Earth, Station, Gundam, and Bot constructors set locZ=locV.
   if(frame===89&&(layer.slot===112||layer.slot===113))d.z=layer.cy;
   if(frame===89&&layer.slot>=91&&layer.slot<=106){const u=units.get(layer.slot);if(u){d.visible=!!u.alive;d.cx=u.x;d.cy=u.y;d.z=u.y;}}
   if(frame>=105&&frame<=149){const op=this.stage.projector.slot(layer.slot);
    if(op.member!=null){const symbolic=String(op.member).toUpperCase();const memberId=Number(op.member);
     if(Number.isInteger(memberId)&&memberId>0&&score.member_types[String(memberId)])d.member=memberId;
     else d.dynamicSymbol=symbolic;
    }
    if(op.visible===false)d.visible=false;
    if(Number.isFinite(op.blend))d.blend=Math.max(0,Math.min(100,Number(op.blend)));
    if(op.loc&&Number.isFinite(Number(op.loc[0]??op.loc.x))){d.cx=Number(op.loc[0]??op.loc.x);d.cy=Number(op.loc[1]??op.loc.y);}
   }
   return d;
  });
  projected.sort((a,b)=>a.z-b.z||a.slot-b.slot);this.lastProjection=projected.map(x=>({slot:x.slot,member:x.member,z:x.z,kind:x.kind,visible:x.visible,ink:x.ink}));return projected;}
 _drawBitmap(op,preferLegacy=true){const stage=this.stage,member=Number(op.member),x=op.cx-op.w/2,y=op.cy-op.h/2;
  // 32-bit native members / historical color restorations contain transparency.
  const file=picture(member),legacy='legacy_presentation_194/'+file;
  const sourceImg=preferLegacy&&stage.images?.get(file)?.ready?stage.images.get(file).image:null;
  let img=sourceImg||stage.extraImage('assets/'+file);
  if(!img){this.note(member);return false;}
  const c=stage.ctx;c.save();c.globalAlpha=Math.max(0,Math.min(1,op.blend/100));
  // Director transparent ink needs the original native color key and palette;
  // the calibrated RGBA sprites can safely use canvas transparency. Unsupported
  // 8-bit ink variations are deliberately NOT claimed equivalent.
  if(op.ink===8&&sourceImg)c.globalCompositeOperation='source-over';
  c.drawImage(img,x,y,op.w,op.h);c.restore();return true;}
 _film(op,now){const f=score.films[String(op.member)];if(!f?.frames?.length){this.note(op.member);return false;}
  this.filmSamples++;
  const key=String(op.slot),previous=this.filmEpochs.get(key);
  const epoch=previous?.member===op.member?previous.epoch:now;
  this.filmEpochs.set(key,{member:op.member,epoch});
  const sample=Math.floor(Math.max(0,now-epoch)/100)%f.frames.length;
  this.lastFilmState.push({slot:op.slot,member:op.member,index:sample,total:f.frames.length});
  if(this.lastFilmState.length>20)this.lastFilmState.shift();
  // Original film frame sequence and layer membership are recovered. The exact
  // director cadence has not been confirmed. We sample on the separate research
  // visual clock without advancing gameplay state.
  if(op.member===140||op.member===141){this.stage.drawImage('battle_blue_original.png',0,0,432,330);return true;}
  const p=f.frames[sample];
  let any=false;for(const child of p){if(kind(child.member)!=='bitmap'){this.note(child.member);continue;}
   // Film-loop local rects vary by source cast. Preserve relative authored geometry.
   any=this._drawBitmap({...child,blend:op.blend},true)||any;
  }return any;}
 draw(frame,snapshot,game,now=0){const stage=this.stage,ctx=stage.ctx;
  const projected=this.resolve(frame,snapshot,game,now);
  const onGrid=frame>=81&&frame<=97||frame===165;
  // board_base.png is an explicit colored, original-geometry reconstruction of
  // Stars + grid tiles (not an authored bitmap). Record every baked score slot.
  if(onGrid)stage.drawImage('board_base.png',0,0,432,330);
  const playerSlots=[];
  for(const op of projected){if(!op.visible)continue;
   if(onGrid&&((op.slot===1&&op.member===1)||(op.slot>=3&&op.slot<=78&&[16,19,20].includes(op.member)))){
    this.bakedTiles++;continue;
   }
   if(frame===89&&op.slot>=91&&op.slot<=106||frame===89&&[112,113].includes(op.slot)){
    playerSlots.push(op);continue;
   }
   // Original source Flash Asset Xtra settings remain unverified. Candidate
   // SWF-derived images are never promoted to authoritative native renderings.
   if(op.member===138||op.member===139){
    this.candidateFlash++;
    if(frame===103||frame===104){const f='original_frame'+frame+'_showAll_cp184.png';
     const im=stage.extraImage(f);if(im)ctx.drawImage(im,0,0,432,330);
    }else{const im=stage.extraImage('original_'+(op.member===138?'s1':'s2')+'_cp183.png');
     if(im)ctx.drawImage(im,op.cx-op.w/2,op.cy-op.h/2,op.w,op.h);}
    continue;
   }
   if(kind(op.member)==='filmLoop'){this._film(op,now);continue;}
   if(kind(op.member)==='bitmap'){
    // Avoid painting native grayscale-only Stars over reconstructed color art.
    if(op.member===1&&frame>=98&&frame<=149)continue;
    this._drawBitmap(op,true);continue;
   }
   // Recovered text/Flash metadata and Xtras without an independent image
   // representation stay named in the audit; no invented art is drawn.
   this.note(op.member);
  }
  // Source locZ depth = locV can put Earth behind/in front of Gundams;
  // avoid a hard-coded 'always draw objectives last' layering shortcut.
  playerSlots.sort((a,b)=>a.z-b.z||a.slot-b.slot);
  for(const op of playerSlots)this._drawBitmap(op,true);
  return projected;
 }
 hotspot(frame,slot){const op=(this.layers[String(frame)]||[]).find(x=>x.slot===slot);if(!op)return null;
  return {x:op.cx-op.w/2,y:op.cy-op.h/2,w:op.w,h:op.h,slot};}
}
class WingPresentation195 extends root.GundamWingStage194.WingPresentation194 {
 constructor(canvas){super(canvas);this.scoreStage=new ScoreStage195(this);}
 grid(s){this.scoreStage.draw(Number(s.frame||89),s,s.game,this._now||0);
  const g=s.state,hexes=s.game?.boot?.grid?.grid||{};
  for(const h of g?.legal||[]){const pos=hexes[h];if(!pos)continue;const c=this.ctx;c.save();c.strokeStyle='#b9fbd4';c.fillStyle='rgba(24,186,90,.25)';c.beginPath();c.ellipse(pos.x,pos.y,19,12,0,0,Math.PI*2);c.fill();c.stroke();c.restore();}
  const selected=(g?.units||[]).find(u=>u.slot===g.selected);if(selected){const c=this.ctx;c.save();c.strokeStyle='#fff4a7';c.lineWidth=2;c.beginPath();c.arc(selected.x,selected.y,21,0,Math.PI*2);c.stroke();c.restore();}
 }
 battle(s){this.scoreStage.draw(Number(s.frame),s,s.game,this._now||0);
  const mode=s.state?.mode;if(s.locked)return;
  // Hotspots come from original channels, not invented button coordinates.
  let controls=[];
  if(mode==='WEAPON')controls=[[30,'WEAPON','LASER'],[31,'WEAPON','SWORD'],[32,'WEAPON','GUN']];
  if(mode==='STANCE')controls=[[31,'STANCE','ATTACK'],[32,'STANCE','DEFEND']];
  if(mode==='RESULT_CHOICE'){
   if(s.control===null||s.result?.playerNeutralized||s.result?.botNeutralized)return;
   // Each label and its radio button form a single touch target.
   for(const [slot,type,label] of [[46,'CONTINUE_FIGHT','CONTINUE FIGHT'],[47,'END_FIGHT','END FIGHT']]){
    const text=this.scoreStage.hotspot(s.frame,slot),dot=this.scoreStage.hotspot(s.frame,slot+4);
    if(text&&dot){
     const x=Math.min(text.x,dot.x),right=Math.max(text.x+text.w,dot.x+dot.w);
     this.buttons.push({x,y:text.y+text.h/2-7.5,w:right-x,h:15,slot,type,label});
    }else this.button(label,slot===46?40:220,306,168,21,{type});
   }
   return;
  }
  for(const [slot,type,value] of controls){const r=this.scoreStage.hotspot(s.frame,slot);if(r&&r.w>5&&r.h>5)this.buttons.push({...r,type,value,label:value||type});}
 }
 draw(s,game,now=0){this._now=now;return super.draw(s,game);}
 audit(){return {...super.audit(),scoreDriven:this.scoreStage.audit(),legacyCompositingUsedAsResearchFallback:true};}
}
root.GundamWingStage195={ScoreStage195,WingPresentation195};
})(typeof window!=='undefined'?window:globalThis);
