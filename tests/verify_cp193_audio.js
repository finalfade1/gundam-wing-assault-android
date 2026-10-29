'use strict'; const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../android_studio/app/src/main/assets/source_audio_cp193.js'),'utf8');
const ctx=vm.createContext({window:{}});vm.runInContext(src,ctx);
class Bank{constructor(){this.playCalls=[];this.stops=[];this.enabled=false;this.allowLoop=false;}play(s,o){this.playCalls.push({s,o});return {status:'BUFFER_PLAY_REQUEST'};}stop(i){this.stops.push(i);}stopAll(){this.stops.push('ALL');}suspend(){this.stops.push('SUSPEND');}export(){return {sample_count:11};}}
const bank=new Bank(),audio=new ctx.window.GundamSourceAudioCP193.SourceAudio193(bank);
assert.equal(audio.update(89).status,'MUTED');
audio.unlockOnUserStart();assert.equal(bank.playCalls.length,1);assert.equal(bank.playCalls[0].s,'gundam_intro');assert.equal(bank.enabled,true);assert.equal(bank.allowLoop,true);
audio.update(114);assert.equal(bank.playCalls.length,2);assert.equal(bank.playCalls[1].s,'gundam_fight_loop');assert.equal(bank.playCalls[1].o.loop,true);
for(let i=115;i<147;i++)audio.update(i);assert.equal(bank.playCalls.length,2,'audio must not layer/duplicate loops');
audio.update(89);assert.equal(bank.playCalls.length,2);assert.equal(bank.stops.at(-1),2);
audio.update(130);assert.equal(bank.playCalls.length,3);audio.setMuted(true);assert.equal(bank.stops.at(-1),'ALL');
audio.setMuted(false);assert.equal(bank.playCalls.at(-1).s,'gundam_fight_loop');audio.stopForBackground();assert.equal(audio.unlocked,false);assert.equal(bank.stops.at(-1),'SUSPEND');
assert.equal(audio.audit().originalSchedulingCertified,false);
console.log('PASS CP193 audio: original PCM intro, battle loop once per transition, no stacked loops, resume, mute/background handling');
