/* CP203 device-specific presentation and audio compatibility experiments.
 * Evidence: CP202 Razr Fold recording 70836.mp4. No changes to CP191 combat,
 * AI, sprite cast, original Director bytes or callback ordering. These are
 * explicitly NOT native Director 7 certified render/audio substitutions.
 */
(function(root){'use strict';
const OldAudio=root.GundamWingAudio201?.WingSound201;
const OldPresentation=root.GundamWingStage200?.WingPresentation200;
if(!OldAudio||!OldPresentation)throw Error('CP203_REQUIRES_UNMODIFIED_CP202_DEPENDENCIES');
class WingSound203 extends OldAudio {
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
  return super.play(name,channel,candidateLoop||loop);
 }
 audit(){return {...super.audit(),checkpoint:203,titleCueFromOriginalFrame3Candidate:true,
  titlePreviewRequests:this.compatTitleCueRequests,introLoopCandidateRequests:this.compatIntroLoops,
  nativeDirectorTitleAudioCertified:false};}
}
class WingPresentation203 extends OldPresentation {
 constructor(canvas){super(canvas);this.calibratedCombatFrames=0;this.mirroredEnemyWeaponDraws=0;
  const prior=this.scoreStage._drawBitmap.bind(this.scoreStage);
  this.scoreStage._drawBitmap=(op,preferLegacy=true)=>{
   // The original Score uses the same cast 66 for weapons on both sides.
   // CP202 drew them identically, pointing the enemy weapon outwards.
   // Mirror only when both visible weapon slots use the same recovered cast;
   // do not alter distinct enemy weapon artwork.
   const peer=this.scoreStage.lastProjection.find(x=>x.slot===5&&x.visible);
   if(this.scoreStage.activeFrame>=114&&this.scoreStage.activeFrame<=149&&
      op.slot===6&&!op.filmChild&&peer&&peer.member===op.member){
    const rect=op.renderRect||{x:op.cx-op.w/2,w:op.w};
    const c=this.ctx;c.save();c.translate(2*rect.x+rect.w,0);c.scale(-1,1);
    try{return prior(op,preferLegacy);}finally{c.restore();this.mirroredEnemyWeaponDraws++;}
   }
   return prior(op,preferLegacy);
  };
 }
 draw(snapshot,game,now){
  // CP199's experimental 8-bit index->RGB candidate is not verified.
  // Keep that on the user's approved GRID, but reuse preexisting CP194
  // calibrated sprites during BATTLE instead of unverified RGB choices.
  const inCombat=snapshot?.scene==='BATTLE'||snapshot?.scene==='TIMELINE';
  this.scoreStage.ink199.useIndexedPaletteCandidate=!inCombat;
  if(inCombat)this.calibratedCombatFrames++;
  return super.draw(snapshot,game,now);
 }
 audit(){return {...super.audit(),checkpoint:203,calibratedCombatFrames:this.calibratedCombatFrames,mirroredEnemyWeaponDraws:this.mirroredEnemyWeaponDraws,
  originalEnemyWeaponTransformCertified:false,
  combatPaletteSource:'CP194 calibrated assets, NOT native Director7 certified',
  gridCandidatePaletteRetained:true};}
}
root.GundamWingAudio201.WingSound201=WingSound203;
root.GundamWingStage200.WingPresentation200=WingPresentation203;
root.GundamCP203Compat={audio:'original-score-cue-preview-candidate',combatPalette:'CP194-calibrated-not-native'};
})(typeof window!=='undefined'?window:globalThis);
