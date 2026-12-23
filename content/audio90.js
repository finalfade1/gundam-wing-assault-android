/* CP90: gapless-buffer API loop candidate over original PCM samples; historical timing unverified. */
(function(root){'use strict';
const norm=n=>String(n).trim().toLowerCase();
class SoundBank90{
 constructor(data,pcm,{ContextCtor,decode}={}){
  if(data?.sounds?.length!==11||pcm?.sounds?.length!==11)throw Error('CP90 original 11 sounds missing');
  this.sounds=data.sounds;this.lookup=new Map(data.sounds.map(s=>[norm(s.name_exact),s]));
  this.bytes=new Map(pcm.sounds.map(s=>[norm(s.name_exact),s]));
  if(this.lookup.size!==11||this.bytes.size!==11)throw Error('CP90 ambiguous source sounds');
  for(const s of this.sounds){let r=this.bytes.get(norm(s.name_exact));if(!r||r.sample_count!==s.sample_count||r.sample_rate!==22050||r.member!==s.member)throw Error('CP90 PCM metadata mismatch: '+s.name_exact);}
  this.ContextCtor=ContextCtor||root.AudioContext||root.webkitAudioContext;
  this.decode=decode||((v)=>{const bin=root.atob(v);const out=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);return out;});
  this.context=null;this.cache=new Map();this.channels=new Map();this.epochs=new Map();
  this.trace=[];this.seq=0;this.enabled=false;this.allowLoop=false;this.pauseEpoch=0;
 }
 log(type,extra={}){const x={seq:++this.seq,type,source_pcm_exact:true,original_event_timing_verified:false,webview_device_tested:false,...extra};this.trace.push(x);if(this.trace.length>180)this.trace.shift();return x;}
 epoch(ch){const v=(this.epochs.get(ch)||0)+1;this.epochs.set(ch,v);return v;}
 buffer(sound){const id=norm(sound.name_exact);if(this.cache.has(id))return this.cache.get(id);
  const data=this.bytes.get(id),bytes=this.decode(data.pcm_b64);
  if(bytes.length!==data.sample_count)throw Error('CP90 PCM length mismatch');
  const b=this.context.createBuffer(1,bytes.length,data.sample_rate),out=b.getChannelData(0);
  for(let i=0;i<bytes.length;i++)out[i]=(bytes[i]-128)/128;
  this.cache.set(id,b);return b;
 }
 stop(channel){this.epoch(channel);const old=this.channels.get(channel);if(old){this.channels.delete(channel);try{old.onended=null;old.stop(0);old.disconnect();}catch(e){this.log('STOP_ERROR',{channel,reason:String(e)});}this.log('STOP_CHANNEL',{channel});}return {status:'STOPPED',channel};}
 stopAll(){for(const channel of [...this.channels.keys(),...this.epochs.keys()])this.stop(channel);return {status:'ALL_STOPPED'};}
 async suspend(){this.pauseEpoch++;this.stopAll();if(this.context&&this.context.state==='running')await this.context.suspend();return {status:'AUDIO_SUSPENDED_NO_AUTO_RESUME'};}
 play(name,options={}){
  const channel=options.channel??1;
  if(!Number.isInteger(channel)||channel<1||channel>8)return this.log('BLOCKED',{status:'BLOCKED',reason:'Invalid channel'});
  if(!this.enabled)return this.log('MUTED',{status:'MUTED',name,channel});
  if(options.userGesture!==true)return this.log('BLOCKED',{status:'BLOCKED',reason:'Explicit user gesture required',name});
  const sound=this.lookup.get(norm(name));if(!sound)return this.log('BLOCKED',{status:'BLOCKED',reason:'No exact original sound',name});
  this.stop(channel);const id=this.epochs.get(channel),p=this.pauseEpoch;
  if(norm(name)==='silence')return this.log('SILENCE',{status:'SILENCE',channel});
  if(!this.ContextCtor)return this.log('BLOCKED',{status:'BLOCKED',reason:'Web Audio unavailable; no timing-inaccurate HTML loop fallback'});
  try{if(!this.context)this.context=new this.ContextCtor();}catch(e){return this.log('BLOCKED',{status:'BLOCKED',reason:'AudioContext creation failed',details:String(e)});}
  const wantsLoop=options.loop===true&&this.allowLoop===true;
  const event=this.log('BUFFER_PLAY_REQUEST',{status:'BUFFER_PLAY_REQUEST',name_exact:sound.name_exact,member:sound.member,sample_count:sound.sample_count,loop:wantsLoop,channel});
  const begin=()=>{if(id!==this.epochs.get(channel)||p!==this.pauseEpoch||!this.enabled)return this.log('STALE_PLAY_CANCELLED',{channel,name});
   try{const source=this.context.createBufferSource();source.buffer=this.buffer(sound);source.loop=wantsLoop;
    if(wantsLoop){source.loopStart=0;source.loopEnd=sound.sample_count/sound.sample_rate;}
    source.connect(this.context.destination);source.onended=()=>{if(this.channels.get(channel)===source)this.channels.delete(channel);};
    this.channels.set(channel,source);source.start(0);this.log('BUFFER_STARTED',{channel,member:sound.member,loop:wantsLoop});
   }catch(e){this.log('PLAY_FAILED',{channel,member:sound.member,reason:String(e)});} };
  try{const pending=this.context.resume();if(pending&&typeof pending.then==='function')pending.then(begin,e=>this.log('RESUME_FAILED',{channel,reason:String(e)}));else begin();}
  catch(e){this.log('RESUME_FAILED',{channel,reason:String(e)});}
  return event;
 }
 sourceCandidate(script,event,result,{userGesture=false}={}){
  if(event!=='mouseDown'||![13,15,17,19].includes(script))return {status:'NO_VERIFIED_SOURCE_AUDIO_CALL'};
  const e=this.log('SOURCE_PUPPETSOUND_CANDIDATE',{script,event,dispatch_status:result?.status,cast:'click.aif ',timing_certified:false});
  if(userGesture&&this.enabled)this.play('click.aif ',{userGesture:true,channel:1});return e;
 }
 export(){return {checkpoint:90,source_pcm_exact:true,device_playback_certified:false,sample_buffer_loop_api:true,historical_loop_boundary_certified:false,trace:this.trace.slice()};}
}
root.SourceAudio90={SoundBank90};
})(typeof window!=='undefined'?window:globalThis);
