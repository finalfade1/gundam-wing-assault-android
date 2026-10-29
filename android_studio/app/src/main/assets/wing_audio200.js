/* CP200 bridges recovered legacy Lingo sound handler to sample-accurate fades.
 * Score-script registration is source-authenticated; actual `exitFrame` firing
 * requires a real controller event, not a guessed scene change. */
(function(root){'use strict';
const Parent=root.GundamWingAudio199?.WingSound199;
if(!Parent)throw Error('CP200_NEEDS_CP199_SOUND');
class WingSound200 extends Parent{
 constructor(bank){super(bank);this.originalExitEvents=[];this.soundFadeEvidence='BehaviorScript 21 - SoundOut.ls: sound fadeOut 1, 100';}
 onDirectorExitFrame(frame){
  if(Number(frame)!==70)return {status:'NO_AUTHORED_SOUND_FADE'};
  const originalBinding=root.GundamCP175OriginalScoreActions?.score_frame_actions?.['70'];
  if(originalBinding?.script_member!==21||!originalBinding.available_handlers.includes('exitFrame'))
   return {status:'SOURCE_BINDING_MISSING'};
  const result=this.bank.fadeOutTicks(1,100,'ORIGINAL_SCORE_FRAME70_SoundOut_exitFrame');
  this.originalExitEvents.push({frame:70,sourceMember:21,channel:1,legacyTicks:100,result:result.status});
  return result;
 }
 soundBusy(channel){return !!this.bank.isChannelBusy(channel);}
 audit(){return {...super.audit(),checkpoint:200,sourceFrame70FadeBinding:this.soundFadeEvidence,
  sourceExitEvents:this.originalExitEvents.slice(-30),busyFromWebAudioVoices:true,
  originalEventOrderRuntimeValidated:false};}
}
root.GundamWingAudio200={WingSound200};
})(typeof window!=='undefined'?window:globalThis);
