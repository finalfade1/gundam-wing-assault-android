/* CP199: route authored puppetSound effects to their ORIGINAL numbered channels.
 * Do not redirect channel 2 click to 1. Score/Director music start remains a
 * compatibility cue when no source audio-channel event has been recovered.
 * No unsupported assertion of native SoundOut fade durations or soundBusy.
 */
(function(root){'use strict';
const Parent=root.GundamWingAudio194?.WingSound194;if(!Parent)throw Error('CP199_SOUND_PARENT_MISSING');
class WingSound199 extends Parent {
 constructor(bank){super(bank);this.nativeRequests=[];this.compatibilityCues=[];
  this.uiClicksDeferred=0;this.soundsByOriginalChannel=true;}
 change(scene){if(!this.unlocked||this.muted)return;
  if(scene===this.scene)return;const old=this.scene;this.scene=scene;
  // Original Lingo: SoundOut (frame 70) fades sound channel 1; click/motion
  // authored to 2/3/4. CP194 erroneously occupied channel 2 with music.
  this.bank.stop(1);
  if(scene==='INTRO')this.compatPlay('gundam_intro',1,false,'INTRO');
  else if(scene==='BATTLE')this.compatPlay('gundam_fight_loop',1,true,'BATTLE');
  // Original score doesn't establish a looping GRID intro track. Silence it.
  this.compatibilityCues.push({old,scene,sourceScoreCueVerified:false});
 }
 compatPlay(name,channel,loop,scene){
  this.compatibilityCues.push({name,channel,loop,scene,originalSoundBytes:true,originalTimingCertified:false});
  return this.play(name,channel,loop);
 }
 action(type){if(!this.unlocked||this.muted)return;
  const clicked=['INTRO_NEXT','PLAY','WEAPON','STANCE','END_FIGHT','SELECT','MOVE','RESTART'].includes(type);
  if(clicked)this.uiClicksDeferred++;
  if(!this.stageHasGame)this.flushClick();
 }
 flushClick(){if(!this.uiClicksDeferred)return;
  // This is an audibly faithful sample, but a fallback UI action, not a
  // claimed native Lingo event. Do not duplicate an authored journal click.
  this.play('click.aif ',2,false);this.uiClicksDeferred=0;
 }
 consume(member,channel,source){const name=String(member||'');if(!name)return false;
  if(!Number.isInteger(Number(channel))||Number(channel)<1||Number(channel)>8)return false;
  this.nativeRequests.push({name,channel:Number(channel),source});
  if(this.nativeRequests.length>240)this.nativeRequests.shift();
  if(name.trim().toLowerCase()==='silence')this.bank.stop(Number(channel));
  else this.play(name,Number(channel),false);
  return name.trim().toLowerCase()==='click.aif';
 }
 update(snapshot,game){if(!game||!this.unlocked)return;
  this.stageHasGame=true;
  const scene=['WIN','LOSE'].includes(snapshot.scene)?'END':snapshot.scene==='BATTLE'?'BATTLE':'GRID';
  this.change(scene);
  let sourceClick=false;
  const field=game.field?.stage?.requestedSound||[];
  while(this.gridSoundIndex<field.length){const e=field[this.gridSoundIndex++];
   sourceClick=this.consume(e.member,e.channel,'Original Grid Script / field')||sourceClick;}
  for(const [array,indexKey,origin] of [
   [game.ports176?.effects||[],'soundIndex176','Original CP176 Lingo'],
   [game.continue186?.effects||[],'soundIndex186','Original CP186 Lingo']]){
   while(this[indexKey]<array.length){const e=array[this[indexKey]++];
    if(e.op==='puppetSound')sourceClick=this.consume(e.name||e.member,e.channel??1,origin)||sourceClick;
   }
  }
  // Source motion sound callbacks may already be recorded in field.effects.
  // Preserve CP194 fallback only where authored channel events are not seen.
  const m=snapshot.state?.motion;
  if(m){const id=[m.slot,m.dest,m.mode].join(':');
   if(this.lastMovement!==id){this.lastMovement=id;
    const isBot=Number(m.slot)>=96,channel=isBot?4:2;
    const wanted=isBot?'BotMove':'gundam_move';
    if(!this.nativeRequests.slice(-6).some(r=>r.name.trim().toLowerCase()===wanted.toLowerCase()))
     this.compatPlay(wanted,channel,false,'MOVEMENT_FALLBACK');
   }
  }else this.lastMovement=null;
  if(sourceClick)this.uiClicksDeferred=0;else this.flushClick();
 }
 suspend(){super.suspend();this.uiClicksDeferred=0;}
 audit(){return {...super.audit(),checkpoint:199,soundsByOriginalDirectorChannels:true,
  deferredUiClickFallback:true,sourceEvents:this.nativeRequests.slice(-60),compatibilityCues:this.compatibilityCues.slice(-50),
  nativeDirectorScoreSoundChannelTimingVerified:false,soundFadeOut100SemanticsCertified:false};}
}
root.GundamWingAudio199={WingSound199};
})(typeof window!=='undefined'?window:globalThis);
