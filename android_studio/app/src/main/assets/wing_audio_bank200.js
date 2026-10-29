/* CP200 — event-addressable original PCM sound channels with actual WebAudio
 * gain fades. Legacy `sound fadeOut 1, 100` is 100 Mac ticks = 100/60 s;
 * modern sound(1).fadeOut(100) would mean 100 milliseconds instead.
 * This module implements the legacy tick form; it does not invent a cue. */
(function(root){'use strict';
const Parent=root.SourceAudio90?.SoundBank90;
if(!Parent)throw Error('CP200_NEEDS_ORIGINAL_PCM_BANK');
const norm=v=>String(v).trim().toLowerCase();
class SoundBank200 extends Parent {
 constructor(...args){super(...args);this.gainChannels=new Map();this.fadeLog=[];this.pendingChannels=new Map();}
 stop(channel){this.epoch(channel);const voice=this.gainChannels.get(channel);this.pendingChannels.delete(channel);
  if(voice){this.gainChannels.delete(channel);this.channels.delete(channel);
   try{voice.source.onended=null;voice.source.stop(0);voice.source.disconnect();voice.gain.disconnect();}catch(e){this.log('STOP_ERROR',{channel,reason:String(e)});}
   this.log('STOP_CHANNEL',{channel});}
  return {status:'STOPPED',channel};}
 play(name,options={}){
  const channel=options.channel??1;
  if(!Number.isInteger(channel)||channel<1||channel>8)return this.log('BLOCKED',{status:'BLOCKED',reason:'Invalid channel'});
  if(!this.enabled)return this.log('MUTED',{status:'MUTED',name,channel});
  if(options.userGesture!==true)return this.log('BLOCKED',{status:'BLOCKED',reason:'Explicit user gesture required'});
  const sound=this.lookup.get(norm(name));if(!sound)return this.log('BLOCKED',{status:'BLOCKED',reason:'No exact original sound',name});
  this.stop(channel);const epoch=this.epochs.get(channel),pauseEpoch=this.pauseEpoch;
  if(norm(name)==='silence')return this.log('SILENCE',{status:'SILENCE',channel});
  if(!this.ContextCtor)return this.log('BLOCKED',{status:'BLOCKED',reason:'WebAudio unavailable'});
  try{if(!this.context)this.context=new this.ContextCtor();}catch(e){return this.log('BLOCKED',{status:'BLOCKED',reason:String(e)});}
  const loop=options.loop===true&&this.allowLoop===true;
  this.pendingChannels.set(channel,{epoch,name});
  const request=this.log('BUFFER_PLAY_REQUEST',{status:'BUFFER_PLAY_REQUEST',name_exact:sound.name_exact,member:sound.member,loop,channel});
  const begin=()=>{
   if(epoch!==this.epochs.get(channel)||pauseEpoch!==this.pauseEpoch||!this.enabled)
    return this.log('STALE_PLAY_CANCELLED',{channel,name});
   this.pendingChannels.delete(channel);
   try{
    const source=this.context.createBufferSource(),gain=this.context.createGain();source.buffer=this.buffer(sound);source.loop=loop;
    if(loop){source.loopStart=0;source.loopEnd=sound.sample_count/sound.sample_rate;}
    gain.gain.setValueAtTime(1,this.context.currentTime);
    source.connect(gain);gain.connect(this.context.destination);
    const voice={source,gain,epoch,sound,started:this.context.currentTime,loop};
    this.gainChannels.set(channel,voice);this.channels.set(channel,source);
    source.onended=()=>{if(this.gainChannels.get(channel)===voice){this.gainChannels.delete(channel);this.channels.delete(channel);gain.disconnect();}};
    source.start(0);this.log('BUFFER_STARTED',{channel,member:sound.member,loop});
   }catch(e){this.log('PLAY_FAILED',{channel,member:sound.member,reason:String(e)});}
  };
  try{const pending=this.context.resume();if(pending&&typeof pending.then==='function')pending.then(begin,e=>this.log('RESUME_FAILED',{channel,reason:String(e)}));else begin();}
  catch(e){this.log('RESUME_FAILED',{channel,reason:String(e)});}
  return request;
 }
 isChannelBusy(channel){return this.gainChannels.has(channel)||this.pendingChannels.has(channel);}
 fadeOutTicks(channel,ticks,origin='UNSPECIFIED'){
  if(!Number.isInteger(channel)||channel<1||channel>8||!Number.isFinite(ticks)||ticks<0)return {status:'INVALID_FADE'};
  const seconds=ticks/60,voice=this.gainChannels.get(channel),entry={channel,ticks,seconds,origin,legacyLingoTicks:true,applied:!!voice};
  this.fadeLog.push(entry);if(this.fadeLog.length>120)this.fadeLog.shift();
  if(!voice||!this.context)return {status:'NO_ACTIVE_CHANNEL',...entry};
  const t=this.context.currentTime,g=voice.gain.gain;
  if(typeof g.cancelAndHoldAtTime==='function')g.cancelAndHoldAtTime(t);
  else {g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);}
  g.linearRampToValueAtTime(0,t+seconds);
  try{voice.source.stop(t+seconds);}catch(e){this.log('FADE_STOP_ERROR',{channel,reason:String(e)});}
  this.log('NATIVE_LINGO_FADE_OUT',{channel,legacyTicks:ticks,durationSeconds:seconds,origin});
  return {status:'FADING',...entry};
 }
 export(){return {...super.export(),checkpoint:200,channelBusy:[...this.gainChannels.keys()],
  pendingChannels:[...this.pendingChannels.keys()],legacyTickFades:this.fadeLog.slice(-25),
  exactDirectorMixerCertified:false};}
}
root.GundamWingAudioBank200={SoundBank200};
})(typeof window!=='undefined'?window:globalThis);
