'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const R=path.resolve(__dirname,'..'),A=path.join(R,'android_studio/app/src/main/assets');
const root={atob:globalThis.atob},env={window:root,console,Map,Set,Uint8Array,Array,Math,BigInt,atob:globalThis.atob};vm.createContext(env);
for(const name of ['source_score_actions_cp175.js','audio90.js','wing_audio_bank200.js','wing_audio194.js',
 'wing_audio199.js','wing_audio200.js','wing_event_clock195.js','wing_event_clock198.js',
 'wing_event_clock199.js','wing_event_clock200.js','wing_flash_timeline199.js','wing_flash200.js'])
 vm.runInContext(fs.readFileSync(path.join(A,name),'utf8'),env,{filename:name});
assert.equal(root.GundamCP175OriginalScoreActions.score_frame_actions['70'].script_member,21);
assert(fs.readFileSync(path.join(R,'original_lingo/Scripts/BehaviorScript 21 - SoundOut.ls'),'utf8')
 .includes('sound fadeOut 1, 100'));
// Test the actual WebAudio channel graph, not only a mock play call.
const events=[];
class GainParam {
 constructor(){this.value=1;}
 setValueAtTime(v,t){this.value=v;events.push(['set',v,t]);}
 cancelScheduledValues(t){events.push(['cancel',t]);}
 linearRampToValueAtTime(v,t){this.value=v;events.push(['ramp',v,t]);}
}
class MockContext {
 constructor(){this.currentTime=10;this.destination={};}
 createBuffer(channels,samples){return {getChannelData:()=>new Float32Array(samples)};}
 createBufferSource(){const o={loop:false,connect:x=>{o.connected=x;},start:t=>events.push(['start',t]),
  stop:t=>events.push(['stop',t]),disconnect:()=>{},onended:null};return o;}
 createGain(){const o={gain:new GainParam(),connect:t=>events.push(['gainconnect',!!t]),disconnect:()=>{}};return o;}
 resume(){} suspend(){}
}
const soundNames=['gundam_intro','gundam_fight_loop','click.aif ','HexRoll','BotMove','gundam_move',
 'explosion_01','explosion_02','screenslide','screenslide_02','Silence'];
const data={sounds:soundNames.map((name_exact,i)=>({name_exact,member:i+1,sample_count:2,sample_rate:22050}))};
const pcm={sounds:data.sounds.map(x=>({...x,pcm_b64:'gIA='}))};
const bank=new root.GundamWingAudioBank200.SoundBank200(data,pcm,{ContextCtor:MockContext});bank.enabled=true;bank.allowLoop=true;
const sound=new root.GundamWingAudio200.WingSound200(bank);sound.startOnGesture();
assert.equal(sound.soundBusy(1),true);
const fade=sound.onDirectorExitFrame(70);
assert.equal(fade.status,'FADING');assert.equal(fade.ticks,100);
assert(Math.abs(fade.seconds-100/60)<1e-12);
assert(events.some(e=>e[0]==='ramp'&&e[1]===0&&Math.abs(e[2]-(10+100/60))<1e-12));
assert(events.some(e=>e[0]==='stop'&&Math.abs(e[1]-(10+100/60))<1e-12));
assert.equal(sound.onDirectorExitFrame(71).status,'NO_AUTHORED_SOUND_FADE');
assert.equal(bank.fadeLog.length,1);
bank.stop(1);assert.equal(sound.soundBusy(1),false);
// Every new play replaces its previous channel but does not cut another.
bank.play('HexRoll',{channel:3,userGesture:true});bank.play('BotMove',{channel:4,userGesture:true});
assert.equal(sound.soundBusy(3),true);assert.equal(sound.soundBusy(4),true);
bank.stop(3);assert.equal(sound.soundBusy(3),false);assert.equal(sound.soundBusy(4),true);
// A frozen or late render must never discard committed original source ticks.
let frame=70,callback=()=>{},n=0,exits=[];
const clock=new root.GundamWingEventClock200.WingEventClock200({step:()=>{n++;frame++;return {status:'STEP'};},
 draw:()=>{},readFrame:()=>frame,onDirectorFrameExit:f=>exits.push(f),
 requestFrame:f=>(callback=f,1),cancelFrame:()=>{},now:()=>0,ticksPerSecond:12,maxCatchup:3});
clock.start();callback(0);callback(1000);
assert.equal(n,3,'The first frame may process no more than bounded catch-up');
assert(clock.audit().retainedBacklogMilliseconds>700,'Unprocessed lag is retained');
for(let i=0;i<8;i++)callback(1000);
assert.equal(n,12,'All twelve owed source events must run with no drops');
assert.equal(clock.audit().droppedEventTicks,0);
assert.equal(exits.length,1);assert.equal(exits[0],70);
let oldN=n;clock.pause();callback(2000);assert.equal(n,oldN);clock.resume();callback(2500);assert.equal(n,oldN);
clock.stop();
// Native physical ShowFrame counts, no invented looping or fabricated frames.
const flash=new root.GundamWingFlash200.FlashTimeline200();
flash.beginDraw();assert.equal(flash.sample(5,126,0,'kaboom').index,0);
assert.equal(flash.sample(5,126,2000,'kaboom').index,24);
assert.equal(flash.sample(5,126,6000,'kaboom').index,24);
assert.equal(flash.sample(5,126,6000,'kaboom',{nativeLoopCertified:true}).index,22);
assert.equal(flash.sample(8,138,0,'s1').index,0);
assert.equal(flash.sample(8,138,3000,'s1').index,0);
assert.equal(flash.sample(9,127,1000,'LaserBeam').index,0);
assert.equal(flash.audit().nativeXtraScaleModeConfirmed,false);
flash.endDraw();flash.beginDraw();flash.endDraw();flash.beginDraw();
assert.equal(flash.sample(5,126,9000,'kaboom').index,0);
console.log('PASS CP200: exact legacy 100/60-second original-Lingo fade and WebAudio GainNode, channel-busy/isolation, frame-70 source binding, lossless overdue game ticks, pause, original Flash ShowFrames/loop-gating.');
