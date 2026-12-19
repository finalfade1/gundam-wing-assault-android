'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const A=path.resolve(__dirname,'../android_studio/app/src/main/assets');
const html=fs.readFileSync(path.join(A,'game_cp202.html'),'utf8');
const sources=[...html.matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]);
// Exercise production input, clock, renderer and file names with a recording
// canvas. This checks draw commands rather than claiming Android pixel parity.
let images=[],labels=[],draw=0.001;
let queued=[],listeners={},drawn=0;
const dctx=new Proxy({measureText:s=>({width:String(s).length*6}),createImageData:()=>({data:new Uint8Array(432*330*4)})},
 {get(o,k){if(k in o)return o[k];return (...a)=>{if(k==='drawImage'){drawn++;images.push(a[0].path);
  if(a[0].path==='battle205.png'){
   const crop=[...win.GundamBattle205.rects].find(([,r])=>r.every((n,i)=>n===a[i+1]));
   if(crop)images.push('atlas/m'+String(crop[0]).padStart(3,'0')+'.png');
  }}if(k==='fillText')labels.push(a[0]);};}});
const ids={};for(const name of ['game','diagnostics','devError','phase','debugText','resumeHint','menu','export','pause','mute'])
 ids[name]={hidden:name!=='game',textContent:'',addEventListener:(name2,fn)=>{listeners[name+':'+name2]=fn;}};
ids.game.getContext=()=>dctx;ids.game.getBoundingClientRect=()=>({left:0,top:879,width:1080,height:825});
const win={addEventListener:(name,fn)=>{listeners['window:'+name]=fn;},innerWidth:432,innerHeight:330,devicePixelRatio:1,atob:globalThis.atob};
// Run the production mixer against a synchronous recording WebAudio sink.
// Check voice identity and loop points across real pointer-driven rounds.
const starts=[];
win.AudioContext=class{
 currentTime=0;
 resume(){}
 createBuffer(channels,length,rate){return {length,duration:length/rate,getChannelData:()=>new Float32Array(length)};}
 createGain(){return {connect(){},disconnect(){},gain:{setValueAtTime(){},cancelScheduledValues(){},linearRampToValueAtTime(){}}};}
 createBufferSource(){return {
  connect(){},disconnect(){},start(){starts.push(this);},stop(){this.stopped=true;}
 };}
};
const env={window:win,document:{getElementById:x=>ids[x],createElement:name=>({getContext:()=>dctx,width:0,height:0})},console,Map,Set,Uint8Array,Array,Math,BigInt,atob:globalThis.atob,
 Image:class{set src(p){this.path=p;if(!fs.existsSync(path.join(A,p))){missing.add(p);this.onerror?.();return;}this.width=100;this.height=100;this.onload?.();}},
 requestAnimationFrame:fn=>{queued.push(fn);return queued.length;},cancelAnimationFrame:()=>{},performance:{now:()=>0},
 Blob:class{},URL:{createObjectURL:()=>'',revokeObjectURL:()=>{}}};
const missing=new Set();env.Math=Object.assign(Object.create(Math),{random:()=>draw});vm.createContext(env);
for(const file of sources){vm.runInContext(fs.readFileSync(path.join(A,file),'utf8'),env,{filename:file});}
assert(win.GundamWingApp202,'Production page must instantiate CP202 app');
assert.equal(win.GundamWingApp202.state().scene,'TITLE');
assert(images.includes('title204.png'));

let now=0;
const snap=win.GundamWingApp202.state;
function resetDraw(){images=[];labels=[];}
function tick(ms=50){
 assert(queued.length,'stopped clock');resetDraw();queued.shift()(now+=ms);
 assert(ids.devError.hidden,ids.devError.textContent);
}
function tap(x,y){
 resetDraw();
 listeners['game:pointerdown']({clientX:x*2.5,clientY:879+y*2.5,preventDefault(){}});
 assert(ids.devError.hidden,ids.devError.textContent);
}
function reach(ctl){
 for(let i=0;i<180;i++){
  const s=snap();if(!s.locked&&s.control===ctl)return;
  tick();
 }
 throw Error('Unable to reach '+ctl+' at '+snap().frame);
}
function move(id){
 reach('GRID');const u=snap().state.units.find(u=>u.slot===94);
 tap(u.x,u.y);assert.equal(snap().state.selected,94);
 const dest=win.SOURCE_84.frames[89].find(e=>e.slot===id);tap(dest.cx,dest.cy);
}
function pick(x,weapon,id,enemy,enemyId,random){
 reach('WEAPON');
 assert(labels.includes('LASER')&&labels.includes('SWORD')&&labels.includes('GUN'));
 for(const n of [22,23,112,113])assert(images.includes('atlas/m'+String(n).padStart(3,'0')+'.png'));
 assert(images.some(f=>/^atlas\/m0(58|59|6[0-2])\.png/.test(f)));
 assert(!images.some(f=>/m0(66|67|68|7[4-8]|81)\.png/.test(f)),'leftover equipment');
 draw=random;tap(x,305);draw=0.001;
 assert.equal(snap().combat.gGundamWeapon,weapon);
 assert.equal(snap().combat.gBotWeapon,enemy);
 assert.deepEqual(images.filter(f=>/m0(66|67|68|7[4-8]|81)\.png/.test(f)),
  [id,enemyId].map(n=>'atlas/m0'+n+'.png'));
 assert(labels.includes(weapon)&&labels.includes(enemy));
 // Duplicate presses during the reveal cannot change the choice.
 tap(156,311);assert.equal(snap().combat.gGundamWeapon,weapon);
}
function result(){
 reach('RESULT_CHOICE');
 assert(labels.includes(snap().result.winnerText.split('. ')[0]));
 assert(labels.includes('CONTINUE FIGHT')&&labels.includes('END FIGHT'));
}
tick();tap(207,303);for(let i=0;i<3;i++)tap(205,288);
for(const hex of [53,54,55,56,47])move(hex);
const fight=win.SOURCE_AUDIO89.sounds.find(s=>s.name_exact==='gundam_fight_loop');
const music=()=>starts.filter(s=>s.buffer.length===fight.sample_count&&!s.stopped);
function loopVoice(){
 const live=music();assert.equal(live.length,1);
 const voice=live[0];assert.equal(voice.loop,true);assert.equal(voice.loopStart,0);
 assert.equal(voice.loopEnd,fight.sample_count/fight.sample_rate);return voice;
}
reach('WEAPON');const n=drawn;
const first=loopVoice();
for(let i=0;i<5;i++)tick(8);
assert.equal(drawn,n,'redrew unchanged combat at 125Hz');tick(10);
for(const args of [[73,'LASER',66,'LASER',66,0.001],[156,'SWORD',76,'SWORD',67,0.5],[260,'GUN',68,'GUN',68,0.9]]){
 pick(...args);result();assert.equal(snap().result.winner,'tie');assert.equal(loopVoice(),first);tap(297,297);
}
pick(234,'GUN',68,'LASER',66,0.001);reach('STANCE');
assert(labels.includes('ATTACK')&&labels.includes('DEFEND'));tap(215,304);
assert.equal(snap().combat.GundamAttack,'ATTACK');
result();assert.equal(snap().result.botAfter,2);tap(331,312);
reach('GRID');assert(first.stopped);assert.equal(music().length,0);
move(47);reach('WEAPON');const second=loopVoice();assert.notEqual(second,first);
listeners['mute:click']();tick();assert.equal(music().length,0);
listeners['mute:click']();tick();loopVoice();
listeners['pause:click']();assert.equal(music().length,0);
listeners['pause:click']();tick();tick();loopVoice();
pick(234,'GUN',68,'LASER',66,0.001);reach('STANCE');
result();assert.equal(snap().result.playerAfter,1);tap(296,312);reach('GRID');
assert.equal(snap().state.units[3].armor,1);
assert.deepEqual([...missing],[]);
assert.equal(music().length,0);
console.log('PASS full PCM fight loop across rounds, silence on exit, rematch, mute and pause');
console.log('PASS scaled taps, all weapons and displayed casts, tie, repeat, attack, timeout, exit and rematch');
