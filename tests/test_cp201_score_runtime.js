'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.resolve(__dirname,'..');const A=path.join(R,'android_studio/app/src/main/assets');
const context={window:null};context.window=context;vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(A,'wing_native_score201.js'),'utf8'),context);
const score=context.GundamNativeScore201;
assert.equal(score.nativeScoreFps,20);assert.equal(Object.keys(score.frames).length,363);
for(let i=1;i<=259;i++){assert.equal(score.frames[i].tempo,246);assert.equal(score.frames[i].cue,20);}
for(let i=260;i<=363;i++)assert.equal(score.frames[i].tempo,0);
for(let i=1;i<=363;i++)assert(![255,254,248,247].includes(score.frames[i].tempo));
assert.equal(score.frames[3].sound1.join(':'),'3:1');
assert.equal(score.frames[81].sound2.join(':'),'3:2');
assert.equal(score.frames[98].sound1.join(':'),'3:4');
assert.equal(score.frames[176].sound1.join(':'),'3:20');
assert.equal(score.frames[349].sound2.join(':'),'3:1');
const effects=[];
class Fake200{
 constructor(bank){this.bank=bank;this.unlocked=true;this.muted=false;this.scene='SILENT';this.compatibilityCues=[];}
 play(name,channel,loop){effects.push(['PLAY',name,channel,loop]);return {status:'BUFFER_PLAY_REQUEST'};}
 compatPlay(name,channel,loop,scene){effects.push(['COMPAT',name,channel,scene]);return {status:'COMPAT'};}
 resumeGesture(){this.unlocked=true;} audit(){return {source:'fake-parent'};}
}
context.GundamWingAudio200={WingSound200:Fake200};
context.SOURCE_AUDIO89={sounds:Array.from({length:11},(_,i)=>({member:i+1,name_exact:['gundam_intro','screenslide','screenslide_02','gundam_fight_loop'][i]||'sound'+(i+1)}))};
vm.runInContext(fs.readFileSync(path.join(A,'wing_audio201.js'),'utf8'),context);
const bank={stop:ch=>effects.push(['STOP',ch])},sound=new context.GundamWingAudio201.WingSound201(bank);
assert.equal(sound.change('BATTLE'),undefined);
assert.equal(sound.compatPlay('gundam_fight_loop',1,true,'BATTLE').status,'SCORE_CONTROLS_MUSIC');
assert.equal(effects.length,0,'Scene must no longer start original soundtrack');
sound.onScoreFrame(3);assert.equal(effects.filter(e=>e[0]==='PLAY').length,1);
sound.onScoreFrame(50);assert.equal(effects.filter(e=>e[0]==='PLAY').length,1,'Revisiting sound member across unchanged frames cannot restart');
sound.onScoreFrame(81);assert.deepEqual(Array.from(effects.at(-1)),['PLAY','screenslide',2,false]);
sound.onScoreFrame(89);assert.deepEqual(Array.from(effects.at(-1)),['STOP',2]);
sound.onScoreFrame(98);assert.deepEqual(Array.from(effects.at(-1)),['PLAY','gundam_fight_loop',1,false]);
sound.onScoreFrame(176);assert.equal(sound.unavailableScoreSounds.at(-1).member,20);
assert(!effects.some(e=>e[0]==='PLAY'&&e[1]==='sound20'));
// Direct jump must compare actual entered frame, not simulate skipped Score sounds.
const before=effects.length;sound.onScoreFrame(3);assert.equal(effects.filter(e=>e[0]==='PLAY'&&e[1]==='gundam_intro').length,2);
assert(effects.length>before);
// Clock constructor must derive 50ms from source, not SWF metadata.
class FakeClock200 {constructor(opts){this.tickDuration=1000/opts.ticksPerSecond;}audit(){return {parent:200};}}
context.GundamWingEventClock200={WingEventClock200:FakeClock200};
vm.runInContext(fs.readFileSync(path.join(A,'wing_event_clock201.js'),'utf8'),context);
let clock=new context.GundamWingEventClock201.WingEventClock201({ticksPerSecond:12});
assert.equal(clock.tickDuration,50);assert.equal(clock.audit().originalNativeScoreFrameRate,20);
console.log('PASS CP201 363 native score tempos, 20fps, sound transitions, unknown member20 safely blocked, nonduplicated music, 50ms clock');
