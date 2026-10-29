/* CP193 single-channel original-PCM lifecycle on CP90 SoundBank90.
 * User-gesture unlock on Start; subsequent playback uses the unlocked bank.
 * Sound clips are original PCM; playback event timing is still provisional.
 */
(function(root){'use strict';
class SourceAudio193 {
 constructor(bank){if(!bank||!bank.play||!bank.stop)throw Error('CP193_REQUIRES_ORIGINAL_CP90_BANK');
  this.bank=bank;this.scene='UNSTARTED';this.unlocked=false;this.muted=false;
  this.trace=[];this.errors=[];this.history=[];this.lastFrame=89;}
 unlockOnUserStart(){this.unlocked=true;this.bank.enabled=true;this.bank.allowLoop=true;
  this.scene='UNSTARTED';return this.update(89,{startGesture:true});}
 update(frame,{startGesture=false}={}){
  this.lastFrame=Number(frame);
  if(!this.unlocked||this.muted)return {status:'MUTED'};
  const scene=Number(frame)>=90&&Number(frame)<=149?'BATTLE':'GRID';
  if(scene===this.scene)return {status:'UNCHANGED',scene};
  const old=this.scene;this.scene=scene;
  this.bank.stop(2);
  if(scene==='BATTLE'){
   // The recovered sample is 3.566s; CP90 uses a buffer loop to prevent
   // overlapping instances and gap at each HTMLAudio element restart.
   const r=this.bank.play('gundam_fight_loop',{channel:2,loop:true,userGesture:true});
   this.history.push({scene,frame,from:old,requested:'gundam_fight_loop',status:r.status});return r;
  }
  if(old==='UNSTARTED'&&startGesture){
   const r=this.bank.play('gundam_intro',{channel:2,loop:false,userGesture:true});
   this.history.push({scene,frame,from:old,requested:'gundam_intro',status:r.status});return r;
  }
  this.history.push({scene,frame,from:old,requested:'STOP',status:'STOPPED'});
  return {status:'STOPPED',scene};
 }
 setMuted(m){this.muted=!!m;if(this.muted)this.bank.stopAll();else if(this.unlocked){this.scene='UNSTARTED';this.update(this.lastFrame,{startGesture:false});}}
 stopForBackground(){this.bank.suspend();this.scene='UNSTARTED';this.unlocked=false;}
 audit(){return {originalPCM:true,originalSchedulingCertified:false,
  scene:this.scene,unlocked:this.unlocked,muted:this.muted,history:this.history.slice(-30),bank:this.bank.export?.()};}
}
root.GundamSourceAudioCP193={SourceAudio193};
})(typeof window!=='undefined'?window:globalThis);
