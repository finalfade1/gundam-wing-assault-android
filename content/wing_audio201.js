/* CP201: derive scheduled sound-member changes from the original Director 7 VWSC
 * Score, not from rough INTRO/GRID/BATTLE scene names. Original source Lingo
 * puppetSound operations still flow through the CP199 event journal.
 * Director's per-frame callback order and whether Score sounds should loop
 * are not established; they remain explicit uncertainties. */
(function(root){'use strict';
const Parent=root.GundamWingAudio200?.WingSound200;
const score=root.GundamNativeScore201;
if(!Parent||!score||score.nativeScoreFps!==20)throw Error('CP201_NEEDS_NATIVE_SCORE_AND_CP200_SOUND');
const nameByMember={};
(root.SOURCE_AUDIO89?.sounds||[]).forEach(e=>{nameByMember[e.member]=e.name_exact;});
class WingSound201 extends Parent{
 constructor(bank){super(bank);this.lastScoreFrame=null;this.lastScoreSounds=[null,null];this.scoreSoundEvents=[];
  this.unavailableScoreSounds=[];this.originalScoreMode=true;}
 // CP199 scene changes start speculative clips: replace those with the Score.
 change(scene){this.scene=scene;}
 compatPlay(name,channel,loop,scene){
  // Movement/event-source fallbacks still allowed, but no speculative music tracks.
  if(scene==='INTRO'||scene==='BATTLE'||scene==='GRID')return {status:'SCORE_CONTROLS_MUSIC'};
  return super.compatPlay(name,channel,loop,scene);
 }
 onScoreFrame(frame){
  if(!this.unlocked||this.muted)return {status:'AUDIO_LOCKED'};
  const row=score.frames[String(frame)];
  if(!row)return {status:'NOT_A_SCORE_FRAME',frame};
  if(this.lastScoreFrame===frame)return {status:'NO_FRAME_CHANGE'};
  for(let i=0;i<2;i++){
   const next=row['sound'+(i+1)],key=next.join(':'),previous=this.lastScoreSounds[i];
   if(key===previous)continue;
   this.lastScoreSounds[i]=key;
   const channel=i+1,castLib=next[0],member=next[1];
   if(!member){this.bank.stop(channel);this.scoreSoundEvents.push({frame,channel,action:'STOP',scoreId:key});continue;}
   // This project's original 11 native PCM files cover lib 3 members 1..11.
   // Some native Score cells name member 20, for which no recovered PCM exists.
   // Never substitute a similarly named sound from a different cast library.
   const name=castLib===3?nameByMember[member]:null;
   if(!name){
    const ev={frame,channel,castLib,member,status:'UNRESOLVED_CAST_SOUND'};
    this.unavailableScoreSounds.push(ev);this.bank.stop(channel);continue;
   }
   // Loop flags for these sound members were not recovered; play once.
   const result=this.play(name,channel,false);
   this.scoreSoundEvents.push({frame,channel,castLib,member,name,status:result.status});
  }
  this.lastScoreFrame=frame;
  if(this.scoreSoundEvents.length>250)this.scoreSoundEvents.splice(0,this.scoreSoundEvents.length-250);
  if(this.unavailableScoreSounds.length>100)this.unavailableScoreSounds.splice(0,this.unavailableScoreSounds.length-100);
  return {status:'SCORE_SOUND_CHANGE_PROCESSED',frame};
 }
 resumeGesture(){super.resumeGesture();this.lastScoreFrame=null;this.lastScoreSounds=[null,null];}
 audit(){return {...super.audit(),checkpoint:201,sourceScoreSoundEvents:this.scoreSoundEvents.slice(-80),
  unresolvedOriginalScoreSounds:this.unavailableScoreSounds.slice(-20),
  nativeScoreSoundCellsDecoded:true,scoreSoundLoopSemanticsNativeVerified:false,
  sceneTriggeredMusicDisabled:true,exactNativeAudioCallbacksCertified:false};}
}
root.GundamWingAudio201={WingSound201};
})(typeof window!=='undefined'?window:globalThis);
