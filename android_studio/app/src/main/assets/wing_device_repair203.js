/* CP206 battle film loops, impact cues and colored return to grid.
 * Evidence: Razr Fold recordings 70836.mp4, 78941.mp4, 78970.mp4 and 78984.mp4. No changes to CP191 combat,
 * AI, sprite cast, original Director bytes or callback ordering. These are
 * explicitly NOT native Director 7 certified render/audio substitutions.
 */
(function(root){'use strict';
const OldAudio=root.GundamWingAudio201?.WingSound201;
const OldPresentation=root.GundamWingStage200?.WingPresentation200;
if(!OldAudio||!OldPresentation)throw Error('CP203_REQUIRES_UNMODIFIED_CP202_DEPENDENCIES');
// The original clips are recovered. Mapping them to damage and knockout
// is a playback policy, independent of the combat arithmetic.
function impact(result){
 if(result?.playerNeutralized||result?.botNeutralized)return 'explosion_02';
 return result?.botDelta<0||result?.playerDelta<0?'explosion_01':null;
}
class WingSound203 extends OldAudio {
 update(snapshot,game){
  super.update(snapshot,game);
  // The result survives all the way through the retreat. Consume the
  // original object once, even when muted, without replaying on resume.
  const r=snapshot.scene==='BATTLE'&&snapshot.frame<=149?snapshot.result:null;
  if(r===this.lastImpactResult)return;
  this.lastImpactResult=r;
  const cue=impact(r);
  if(cue)this.play(cue,5,false);
  else if(this.bank.isChannelBusy(5))this.bank.stop(5);
 }
 constructor(bank){super(bank);this.compatTitleCueRequests=0;this.compatIntroLoops=0;}
 onScoreFrame(frame){
  // The preserved title page is held at Score frame 2, with no audio cell;
  // original frame 3 activates member 1. Preview it while awaiting START.
  if(frame===2){this.compatTitleCueRequests++;return super.onScoreFrame(3);}
  return super.onScoreFrame(frame);
 }
 play(name,channel,loop){
  // This ~1.78s original PCM has unverified looping flags. Repetition is a
  // disclosed compatibility policy, not native Director sound certification.
  const candidateLoop=name==='gundam_intro'&&channel===1;
  if(candidateLoop)this.compatIntroLoops++;
  // Score channel 1 holds member 4 on frames 98..149. Loop the PCM in
  // the existing voice. The empty cell at 150 stops it, even on a skip.
  return super.play(name,channel,candidateLoop||loop||(name==='gundam_fight_loop'&&channel===1));
 }
 mute(value){
  const wasMuted=this.muted;
  super.mute(value);
  // stopAll discards the voice. Re-evaluate the held music cell on unmute
  // without replaying channel 2 effects or waiting for a new battle.
  if(wasMuted&&!this.muted){
   this.lastScoreFrame=null;this.lastScoreSounds[0]=null;
  }
 }
 audit(){return {...super.audit(),checkpoint:206,impactChannel:5,impactTimingCertified:false,battleLoopOnScoreChannelOne:true,titleCueFromOriginalFrame3Candidate:true,
  titlePreviewRequests:this.compatTitleCueRequests,introLoopCandidateRequests:this.compatIntroLoops,
  nativeDirectorTitleAudioCertified:false};}
}
// Mobile presentation repair. The Score has Laser (66) in BOTH slots.
// The combat script writes names. A case-insensitive global lookup would
// pick the later button bitmaps (94..96) instead of held items (66..68).
const held={LASER:66,SWORD:67,GUN:68};
const normalize=name=>String(name||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const equipment=new Map(Object.entries(root.GUNDAM_CONFIG.assets)
 .filter(([id])=>id>=50&&id<=54||id>=74&&id<=81)
 .map(([id,asset])=>[normalize(asset.name),Number(id)]));
function equipmentId(unit,weapon){
 const special=root.WING_COMBAT_RULES_CP168.special_weapon_art.find(a=>a.unit===unit&&a.weapon===weapon);
 return equipment.get(normalize(special?.cast_member))||held[weapon];
}
class BattleStage extends root.GundamWingStage200.ScoreStage200{
 _film(op,now){
  if(op.member!==140&&op.member!==141)return super._film(op,now);
  // Strobe1 holds each picture for five score ticks. Strobe2 alternates.
  // Use the film children themselves, including the final repeated frame.
  // The movie can wait for input at frames 114, 130 and 149.
  const film=root.SOURCE_84.films[op.member];
  if(this.strobe?.id!==op.member)this.strobe={id:op.member,start:now};
  const tick=Math.floor(Math.max(0,now-this.strobe.start)*root.GundamNativeScore201.nativeScoreFps/1000);
  const child=film.frames[tick%film.frames.length][0];
  const pic=this.stage.transitions.get(102+child.member);
  if(!pic)return super._film(op,now);
  this.stage.ctx.putImageData(pic,0,0);
  this.filmSamples++;
  return true;
 }
 resolve(frame,s,game,now){
  const layers=super.resolve(frame,s,game,now);
  if(frame>=105&&frame<=113){
   // The portrait is a separate slot. Attach it to the sliding panel.
   const panel=layers.find(o=>o.slot===23),face=layers.find(o=>o.slot===26);
   if(panel&&face)face.renderRect.x+=panel.cx-120;
  }
  if(frame<114||frame>149||!s.combat)return layers;
  const fight=s.combat;
  for(const op of layers){
   // The touch panel replaces the entire lower strip, including the
   // unrendered text fields and inactive buttons from the previous phase.
   if((op.slot>=27&&op.slot<=32)||(op.slot>=46&&op.slot<=51)){op.visible=false;continue;}
   if(op.slot!==5&&op.slot!==6)continue;
   const player=op.slot===5;
   const weapon=player?fight.gGundamWeapon:fight.gBotWeapon;
   const unit=player?fight.playerName:fight.botName;
   const down=player?s.result?.playerNeutralized:s.result?.botNeutralized;
   // Continue Fight clears both globals but can leave the old sprite live.
   const shield=player&&fight.GundamAttack==='DEFEND'&&fight.gGundamWeapon!==fight.gBotWeapon;
   const id=shield?equipment.get(normalize(unit+' shield')):equipmentId(unit,weapon);
   op.visible=!!(weapon&&id&&!down);
   if(!op.visible)continue;
   op.member=id;op.blend=100;op.kind='bitmap';
   op.renderRect=root.GundamWingStage198.projectedRect(op);
  }
  this.lastProjection=layers.map(({slot,member,z,kind,visible,ink})=>({slot,member,z,kind,visible,ink}));
  return layers;
 }
 _drawBitmap(op,legacy=true){
  const f=this.activeFrame;
  // Keep the same member 4 colors when the returning banner settles on the grid.
  const gridBanner=f>=81&&f<=89&&op.slot===2&&op.member===4;
  if((f<90&&!gridBanner)||f>165||op.filmChild)return super._drawBitmap(op,legacy);
  // During the grid fold/unfold, use the recovered transparent green
  // hexes instead of the uncolored index view of member 16.
  if((f>=159||f<=97)&&op.member===16){
   const r=op.renderRect;
   return this.stage.drawImage('m016.png',r.x,r.y,r.w,r.h);
  }
  const id=Number(op.member),src=root.GundamBattle205.rects.get(id);
  const atlas=src&&this.stage.extraImage('battle205.png');
  const hand=f>=114&&f<=149&&(op.slot===5||op.slot===6);
  if(!atlas&&!hand)return super._drawBitmap(op,legacy);
  const c=this.stage.ctx,r=op.renderRect||root.GundamWingStage198.projectedRect(op);
  c.save();
  try{
   c.globalAlpha=Math.max(0,Math.min(1,(op.blend??100)/100));
   if(hand&&op.slot===6&&id!==81){
    c.translate(2*op.cx,0);c.scale(-1,1);this.stage.mirroredEnemyWeaponDraws++;
   }
   if(!atlas)return this.stage.drawImage('m'+String(id).padStart(3,'0')+'.png',r.x,r.y,r.w,r.h);
   c.drawImage(atlas,...src,r.x,r.y,r.w,r.h);
  }finally{c.restore();}
  if(op.slot===22&&id===23&&this.activeBot>=96&&this.activeBot<=106&&this.activeBot!==105){
   this.drawDoll(atlas,this.activeBot,r.x-208);this.mobileDollHudRestorations++;
  }
  return true;
 }
 drawDoll(atlas,bot,dx){
  // Cover the fixed Treize name/face on member 23 only for a Mobile Doll.
  const c=this.stage.ctx,id=[98,99,100,104,106].includes(bot)?39:40;
  const [x,y,w,h]=root.GundamBattle205.rects.get(id);
  c.save();
  c.translate(dx,0);
  c.fillStyle='#000';c.fillRect(230,34,111,16);
  this.stage.text('MOBILE DOLL',285,42,{size:12,color:'#46ff45'});
  c.fillStyle='#002f31';c.fillRect(351,9,72,77);
  c.fillStyle='#161b20';c.fillRect(353,11,68,73);
  c.drawImage(atlas,x+w*.29,y+h*.045,w*.42,h*.31,354,12,66,71);
  c.restore();
 }
}
const blast=root.GundamWingFlash199.SWFS.kaboom,blastStarts=new Map();
root.SOURCE_84.films[120].frames.forEach((children,tick)=>{
 for(const child of children)if(!blastStarts.has(child.slot))blastStarts.set(child.slot,tick);
});
class WingPresentation203 extends OldPresentation {
 constructor(canvas){
  super(canvas);this.extraImage('battle205.png');this.scoreStage=new BattleStage(this);this.transitions=new Map();
  this.calibratedCombatFrames=0;this.mirroredEnemyWeaponDraws=0;
 }
 load(name){
  if(name!=='title.png')return super.load(name);
  const image=new Image(),rec={image,ready:false};
  this.images.set(name,rec);image.onload=()=>{rec.ready=true;};
  image.onerror=()=>{rec.error=true;};image.src='title204.png';return image;
 }
 intro(s){
  if(s.scene!=='TITLE')return super.intro(s);
  this.drawImage('title.png',0,0,432,330);
  this.button('START',154,283,273,44,{type:'INTRO_NEXT'});
 }
 // Each painted control owns its complete input rectangle. Preserve old
 // tap centers and their order, including the two frame-149 radio buttons.
 action(label,x,y,w,h,type,value,slot){
  this.buttons.push({label,x,y,w,h,type,value,slot});
  const c=this.ctx;
  c.fillStyle='#10223c';c.fillRect(x+2,y+2,w-4,h-4);
  c.strokeStyle='#f4e76a';c.lineWidth=1;c.strokeRect(x+2.5,y+2.5,w-5,h-5);
  this.text(label,x+w/2,y+h/2+0.5,{size:h>30?15:12,color:'#fffa78'});
 }
 drawImage(name,x,y,w,h){
  // The backplate is a 6x restoration. Rasterize it to stage resolution
  // once instead of downsampling millions of pixels on each Score tick.
  if(name!=='battle_blue_original.png'||!root.document||!this.images.get(name)?.ready)
   return super.drawImage(name,x,y,w,h);
  if(!this.backplate){
   const surface=root.document.createElement('canvas');
   surface.width=432;surface.height=330;
   surface.getContext('2d').drawImage(this.images.get(name).image,0,0,432,330);
   this.backplate=surface;
  }
  this.ctx.drawImage(this.backplate,x,y,w,h);return true;
 }
 prepareFrame(frame,game){
  const cache=game.transition.cp184Compositor.cache;
  if(!cache.has(frame))cache.set(frame,root.GundamDirectorStageCP184.decode(frame));
  if(!this.transitions.has(frame)){
   const data=this.ctx.createImageData(432,330);
   data.data.set(cache.get(frame));this.transitions.set(frame,data);
  }
  return this.transitions.get(frame);
 }
 prepareBattle(game){
  // Do this off the transition path. Share the checked pixels with
  // ConvertToPict rather than decompressing both pictures during a fight.
  const idle=fn=>root.requestIdleCallback?root.requestIdleCallback(fn,{timeout:500}):root.setTimeout?.(fn,16);
  idle(()=>{this.prepareFrame(103,game);idle(()=>this.prepareFrame(104,game));});
  for(let n=1;n<=25;n++)this.extraImage('assets/kaboom_'+String(n).padStart(2,'0')+'.png');
 }
 battle(s){
  const f=s.frame;
  if(f<105||f>149)this.scoreStage.strobe=null;
  if(f>=105&&f<=149&&this.transitions.size<2){
   this.prepareFrame(103,s.game);this.prepareFrame(104,s.game);
  }
  if(f>=98&&f<=104){
   // Member 138 is held on 98..103. Member 139 replaces it at 104.
   this.ctx.putImageData(this.prepareFrame(f===104?104:103,s.game),0,0);return;
  }
  if(f<114||f>149||!s.combat)return super.battle(s);
  this.scoreStage.draw(f,s,s.game,this._now||0);
  const c=this.ctx,g=s.combat,r=s.result,control=s.locked?null:s.control;
  const down=r?.botNeutralized||r?.playerNeutralized;
  if(down){
   this.impactStart??=this._now;
   const elapsed=Math.max(0,this._now-this.impactStart);
   const film=root.SOURCE_84.films[120],fps=root.GundamNativeScore201.nativeScoreFps;
   const tick=Math.floor(elapsed*fps/1000);
   const [top,left,bottom,right]=film.rect;
   const cx=r.botNeutralized?340:91,cy=188;
   // Explosions2 inserts its three children on ticks 0, 4 and 10.
   // Each Flash instance has an independent 12 fps playback clock.
   for(const sprite of film.frames[tick]||[]){
    const age=elapsed-blastStarts.get(sprite.slot)*1000/fps;
    const index=1+Math.floor(age*blast.fps/1000);
    if(index<1||index>blast.showFrames)continue;
    const img=this.extraImage('assets/kaboom_'+String(index).padStart(2,'0')+'.png');
    if(img)c.drawImage(img,cx+sprite.cx-(left+right+sprite.w)/2,
     cy+sprite.cy-(top+bottom+sprite.h)/2,sprite.w,sprite.h);
   }
  }
  c.fillStyle='#000';c.fillRect(89,10,119,16);
  this.text(g.pilotName,149,18,{size:13,color:'#46ff45'});
  if(g.gGundamWeapon&&g.gBotWeapon){
   for(const [x,name] of [[153,g.gGundamWeapon],[278,g.gBotWeapon]]){
    c.fillStyle='#10b77a';c.fillRect(x-46,59,92,24);
    this.text(name,x,71,{size:15,color:'#001710'});
   }
  }
  c.fillStyle='#040811';c.fillRect(0,277,432,53);
  c.fillStyle='#90a2d2';c.fillRect(0,277,432,2);
  if(control==='WEAPON'){
   this.action('LASER',7,282,104,46,'WEAPON','LASER',30);
   this.action('SWORD',111,282,85,46,'WEAPON','SWORD',31);
   this.action('GUN',196,282,90,46,'WEAPON','GUN',32);
   ['LASER > SWORD','SWORD > GUN','GUN > LASER'].forEach((line,i)=>
    this.text(line,359,290+15*i,{size:12,color:'#e3eaff'}));
  }else if(control==='STANCE'){
   this.action('DEFEND',7,282,140,46,'STANCE','DEFEND',32);
   this.action('ATTACK',147,282,140,46,'STANCE','ATTACK',31);
   this.text('CHOOSE NOW',360,296,{size:13,color:'#fffa78'});
   c.fillStyle='#3f4965';c.fillRect(301,310,117,6);
   c.fillStyle='#7affa4';c.fillRect(301,310,117*Math.max(0,21-g.pTimer)/21,6);
  }else if(control==='RESULT_CHOICE'||down){
   const [first,...rest]=String(r.winnerText).split('. ');
   this.text(first,134,rest.length?295:305,{size:15,color:'#fffa78'});
   if(rest.length)this.text(rest.join('. '),134,314,{size:13});
   if(control==='RESULT_CHOICE'){
    this.action('CONTINUE FIGHT',268,279,162,25,'CONTINUE_FIGHT',undefined,46);
    this.action('END FIGHT',268,304,162,26,'END_FIGHT',undefined,47);
   }else this.text('RETURNING TO GRID',348,305,{size:12,color:'#89fbff'});
  }else{
   const resolving=s.phase==='RESULT_TRANSITION';
   const message=resolving?(g.gGundamWeapon===g.gBotWeapon?'DRAW':
    g.GundamAttack==='NONE'?'TIME UP':g.GundamAttack+'   vs   ATTACK'):
    g.gGundamWeapon+'   vs   '+g.gBotWeapon;
   this.text(message,216,300,{size:17,color:'#fffa78'});
   const progress=resolving?(f-130)/19:(f-114)/16;
   c.fillStyle='#293a5f';c.fillRect(48,318,336,3);
   c.fillStyle='#78f4cb';c.fillRect(48,318,336*progress,3);
  }
 }
 draw(snapshot,game,now){
  const inCombat=snapshot?.scene==='BATTLE'||snapshot?.scene==='TIMELINE';
  this.scoreStage.ink199.useIndexedPaletteCandidate=!inCombat;
  if(inCombat)this.calibratedCombatFrames++;
  if(!snapshot?.result)this.impactStart=null;
  return super.draw(snapshot,game,now);
 }
 audit(){return {...super.audit(),checkpoint:206,strobeFilm:this.scoreStage.strobe?.id,calibratedCombatFrames:this.calibratedCombatFrames,
  mirroredEnemyWeaponDraws:this.mirroredEnemyWeaponDraws,originalEnemyWeaponTransformCertified:false,
  combatPaletteSource:'Web216 battle atlas with estimated system colors',
  titlePalette:'119 observed indices, Director 7 Win98 frame 3',gridCandidatePaletteRetained:true};}
}
root.GundamWingAudio201.WingSound201=WingSound203;
root.GundamWingStage200.WingPresentation200=WingPresentation203;
root.GundamCP203Compat={audio:'original-score-cue-preview-candidate',combatPalette:'CP205-battle-atlas'};
})(typeof window!=='undefined'?window:globalThis);
