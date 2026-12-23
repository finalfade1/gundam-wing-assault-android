/* CP89: single-owner offline sound manager. Samples byte-identical to original Mac snd,
   but source runtime trigger timing/channel mixing has not been certified. */
(function(root){'use strict';
const norm=name=>String(name).trim().toLowerCase();
class SoundBank89 {
 constructor(data,AudioCtor){
  if(!data||!Array.isArray(data.sounds)||data.sounds.length!==11)throw Error('Source sound list missing');
  this.sounds=data.sounds;this.names=new Map(data.sounds.map(s=>[norm(s.name_exact),s]));
  if(this.names.size!==11)throw Error('Ambiguous source cast names');
  this.AudioCtor=AudioCtor||root.Audio;this.channels=new Map();this.trace=[];this.seq=0;
  this.enabled=false;this.allowLoop=false;
 }
 log(type,extra={}){const r={seq:++this.seq,type,evidence:'Mac native snd resource / source event audit',historical_trigger_timing_verified:false,...extra};this.trace.push(r);if(this.trace.length>180)this.trace.shift();return r;}
 stop(channel){const old=this.channels.get(channel);if(old){old.pause();old.loop=false;this.channels.delete(channel);this.log('STOP_CHANNEL',{channel});}return {status:'STOPPED',channel};}
 stopAll(){for(const c of [...this.channels.keys()])this.stop(c);return {status:'ALL_STOPPED'};}
 play(name,options={}){
  const channel=options.channel??1;
  if(!Number.isInteger(channel)||channel<1||channel>8)return {status:'BLOCKED',reason:'Invalid research playback channel'};
  if(!this.enabled)return this.log('MUTED',{status:'MUTED',name,channel});
  if(options.userGesture!==true)return this.log('BLOCKED',{status:'BLOCKED',reason:'Explicit user-gesture playback required',name,channel});
  const sound=this.names.get(norm(name));if(!sound)return this.log('BLOCKED',{status:'BLOCKED',reason:'No exact source cast match',name,channel});
  this.stop(channel);
  if(norm(name)==='silence')return this.log('SILENCE',{status:'SILENCE',channel,name_exact:sound.name_exact});
  const audio=new this.AudioCtor(sound.wav);audio.preload='auto';audio.loop=options.loop===true&&this.allowLoop;
  this.channels.set(channel,audio);
  const event=this.log('PLAY_REQUEST',{status:'PLAY_REQUEST',channel,member:sound.member,name_exact:sound.name_exact,loop:audio.loop,sample_count:sound.sample_count});
  try{const pending=audio.play();if(pending&&typeof pending.catch==='function')pending.catch(e=>this.log('PLAY_REJECTED',{status:'PLAY_REJECTED',channel,member:sound.member,reason:String(e?.message||e)}));}
  catch(e){this.log('PLAY_REJECTED',{status:'PLAY_REJECTED',channel,member:sound.member,reason:String(e?.message||e)});}
  return event;
 }
 sourceCandidate(script,event,dispatchResult,{userGesture=false}={}){
  // Name is source-evidenced. Exact scheduling within the original handler is not.
  const confirmed=new Set([13,15,17,19]);
  if(event!=='mouseDown'||!confirmed.has(script))return {status:'NO_VERIFIED_SOURCE_AUDIO_CALL'};
  const candidate=this.log('SOURCE_PUPPETSOUND_CANDIDATE',{script,event,dispatch_status:dispatchResult?.status,cast:'click.aif ',timing_certified:false});
  if(userGesture&&this.enabled)this.play('click.aif ',{userGesture:true,channel:1});
  return candidate;
 }
 export(){return {checkpoint:89,source_samples_exact:true,historical_audio_timing_verified:false,played_through_webview_verified:false,entries:this.sounds,trace:this.trace.slice()};}
}
root.SourceAudio89={SoundBank89};
})(typeof window!=='undefined'?window:globalThis);
