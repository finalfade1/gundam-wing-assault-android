'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const A=path.resolve(__dirname,'../android_studio/app/src/main/assets');
const html=fs.readFileSync(path.join(A,'game_cp202.html'),'utf8');
const sources=[...html.matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]);
// Exercise production input, clock, renderer and file names with a recording
// canvas. This checks draw commands rather than claiming Android pixel parity.
function run(trowa){
let background,images=[],labels=[],draw=0.001;
let queued=[],listeners={},drawn=0;
const dctx=new Proxy({measureText:s=>({width:String(s).length*6}),createImageData:()=>({data:new Uint8Array(432*330*4)})},
 {get(o,k){if(k in o)return o[k];return (...a)=>{if(k==='putImageData')background=a[0].data;
  if(k==='drawImage'){drawn++;images.push(a[0].path);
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
function resetDraw(){background=null;images=[];labels=[];}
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
function move(id,slot=94){
 reach('GRID');const u=snap().state.units.find(u=>u.slot===slot);
 tap(u.x,u.y);assert.equal(snap().state.selected,slot);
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
// Exercise the real page through scaled taps and the 20 Hz application clock.
if(typeof trowa==='string'){
 const strategy=trowa==='station'?1:trowa==='guard'||trowa==='earth'?7:4;
 draw=(strategy-.5)/7;
 tick();tap(207,303);for(let i=0;i<3;i++)tap(205,288);
 draw=.001;
 function attack(winning=true){
  reach('WEAPON');tap(winning?260:156,305);reach('STANCE');tap(215,304);
 }
 function finish(winning=true){
  for(let i=0;i<4;i++){
   attack(winning);
   if(snap().result.botNeutralized||snap().result.playerNeutralized)return;
   result();tap(297,297);
  }
  assert.fail('expected knockout');
 }
 function ending(scene){
  for(let i=0;i<60&&snap().scene!==scene;i++)tick();
  assert.equal(snap().scene,scene);
  const suit=scene==='WIN'?'assets/m148_mtw.png':'assets/m149_mtw.png';
  const cue=name=>starts.filter(v=>v.buffer.length===win.SOURCE_AUDIO89.sounds.find(s=>s.name_exact===name).sample_count).length;
  const boom=cue('explosion_02');
  let blasts=0;
  for(let i=0;i<90;i++){
   assert.equal(snap().scene,scene);
   assert(!images.includes('title204.png'));
   assert(images.includes(suit)&&images.includes('ending209.png'),'missing ending cast at '+i);
   if(images.some(p=>p.startsWith('assets/kaboom_')))blasts++;
   if(i===25)tap(216,306); // ignore accidental touch during the sequence
   tick();
  }
  assert(blasts>10);assert.equal(cue('explosion_02'),boom+1);
  assert(labels.some(t=>t.includes(scene==='WIN'?'Libra':'Treize')));
  listeners['mute:click']();
  const voices=starts.length;
  tap(216,306);
  assert.equal(starts.length,voices);
  listeners['mute:click']();
  assert.equal(snap().scene,'TITLE');
  tap(207,303);for(let i=0;i<3;i++)tap(205,288);
  reach('GRID');assert.equal(snap().state.units.filter(u=>u.alive).length,16);
  assert.equal(snap().state.completedBattles,0);
  for(const h of [35,36,37,38])move(h,93);
  attack();result();tap(331,312);reach('GRID');
  assert.equal(snap().state.completedBattles,1);
 }
 if(trowa==='earth'){
  move(15,91);for(let i=0;i<8;i++)move(i%2?42:43,93);
  ending('LOSE');
 }else if(trowa==='station'){
  for(const h of [35,36,37,38])move(h,93);
  finish();move(39,93);finish();move(40,93);ending('WIN');
 }else if(trowa==='guard'){
  for(const h of [35,36,37,28,19,20])move(h,93);
  finish();reach('GRID');
  // Only one guard can attack cell 21. A hard-coded random(3) selects
  // nonexistent guard #3 with this draw and halts the grid handler.
  draw=.999;move(21,93);reach('WEAPON');draw=.001;
  assert.equal(snap().state.encounter.initiator,104);
  attack();result();tap(331,312);reach('GRID');
  assert.equal(snap().state.units.find(u=>u.slot===104).grid,30);
 }else{
  // Heavy Arms kills Delta, then loses to Treize. Sandrock approaches
  // Treize while Alpha advances to 5. Its next step attacks Wing at 14.
  for(const h of [35,36,37,38])move(h,93);
  finish();move(39,93);finish(false);
  for(const h of [53,54,55,56,47,38])move(h,94);
  reach('GRID');
  const unit=n=>snap().state.units.find(u=>u.slot===n);
  assert.equal(unit(96).grid,5);assert.equal(unit(97).grid,19);
  assert(!unit(93).alive&&!unit(99).alive);
  move(39,94);
  if(trowa==='retreat'){attack();result();tap(331,312);}
  else finish(false);
  reach('WEAPON');
  const s=snap().state;
  assert.equal(s.encounter.initiator,96);assert.equal(s.encounter.player,91);
  assert.equal(s.completedBattles,3);assert.equal(s.battlesOpened,4);
  assert.equal(unit(94).alive,trowa==='retreat');
  if(trowa==='retreat'){assert.equal(unit(94).grid,38);assert.equal(unit(105).armor,3);}
  attack();result();tap(331,312);reach('GRID');
  assert.equal(unit(91).grid,14);assert.equal(unit(96).grid,5);
  assert.equal(unit(96).armor,1);assert.equal(snap().state.completedBattles,4);
  move(4,92);reach('GRID');assert.equal(unit(92).grid,4);
 }
 assert.deepEqual([...missing],[]);
 console.log('PASS grid scenario',trowa);
 return;
}
tick();tap(207,303);for(let i=0;i<3;i++)tap(205,288);
const fight=win.SOURCE_AUDIO89.sounds.find(s=>s.name_exact==='gundam_fight_loop');
const music=()=>starts.filter(s=>s.buffer.length===fight.sample_count&&!s.stopped);
function loopVoice(){
 const live=music();assert.equal(live.length,1);
 const voice=live[0];assert.equal(voice.loop,true);assert.equal(voice.loopStart,0);
 assert.equal(voice.loopEnd,fight.sample_count/fight.sample_rate);return voice;
}
const cueStarts=name=>starts.filter(v=>v.buffer.length===win.SOURCE_AUDIO89.sounds.find(x=>x.name_exact===name).sample_count);
const impacts=()=>[cueStarts('explosion_01').length,cueStarts('explosion_02').length];
if(!trowa){
for(const hex of [53,54,55,56,47])move(hex);
reach('WEAPON');const n=drawn;
const first=loopVoice();
for(let i=0;i<5;i++)tick(8);
assert.equal(drawn,n,'redrew unchanged combat at 125Hz');tick(10);
// A held Score frame still advances the original two-image film.
const backgrounds=new Set();
for(let i=0;i<12;i++){
 tick();assert.equal(snap().frame,114);assert.equal(background?.length,432*330*4);
 backgrounds.add(background);
}
assert.equal(backgrounds.size,2,'expected two cached S1/S2 frames');
const [a,b]=[...backgrounds];
assert(!Buffer.from(a).equals(Buffer.from(b)),'both backgrounds show identical pixels');
for(const args of [[73,'LASER',66,'LASER',66,0.001],[156,'SWORD',76,'SWORD',67,0.5],[260,'GUN',68,'GUN',68,0.9]]){
 pick(...args);result();assert.equal(snap().result.winner,'tie');assert.deepEqual(impacts(),[0,0]);assert.equal(loopVoice(),first);tap(297,297);
}
pick(234,'GUN',68,'LASER',66,0.001);reach('STANCE');
assert(labels.includes('ATTACK')&&labels.includes('DEFEND'));tap(215,304);
assert.equal(snap().combat.GundamAttack,'ATTACK');
result();assert.equal(snap().result.botAfter,2);
for(let i=0;i<10;i++)tick();
assert.deepEqual(impacts(),[0,0],'surviving enemy must not explode');
assert.equal(loopVoice(),first);tap(331,312);
reach('GRID');assert(first.stopped);assert.equal(music().length,0);
move(47);reach('WEAPON');const second=loopVoice();assert.notEqual(second,first);
listeners['mute:click']();tick();assert.equal(music().length,0);
listeners['mute:click']();tick();loopVoice();
listeners['pause:click']();assert.equal(music().length,0);
listeners['pause:click']();tick();tick();loopVoice();
pick(234,'GUN',68,'LASER',66,0.001);reach('STANCE');
result();assert.equal(snap().result.playerAfter,1);assert.deepEqual(impacts(),[0,0]);tap(296,312);reach('GRID');
assert.equal(snap().state.units[3].armor,1);
assert.deepEqual([...missing],[]);
assert.equal(music().length,0);
console.log('PASS full PCM fight loop across rounds, silence on exit, rematch, mute and pause');
console.log('PASS scaled taps, all weapons and displayed casts, tie, repeat, attack, timeout, exit and rematch');

return;
}
// Replay Trowa vs Mobile Doll from the phone recording with deterministic AI.
for(const hex of [35,36,37,38])move(hex,93);
assert.deepEqual(impacts(),[0,0]);
pick(156,'SWORD',67,'SWORD',67,0.5);result();
assert.deepEqual(impacts(),[0,0]);
tap(313,296);pick(260,'GUN',78,'LASER',66,0.001);
reach('STANCE');tap(215,304);result();
assert.equal(snap().result.botAfter,2);assert.deepEqual(impacts(),[0,0]);
tap(297,297);pick(73,'LASER',66,'SWORD',67,0.5);
reach('STANCE');tap(215,304);
assert(snap().result.botNeutralized);
function knockoutReturn(){
 let blasts=0,slide=false,unfold=false;
for(let i=0;i<180&&snap().control!=='GRID';i++){
 tick();const f=snap().frame;
 if(f<=149&&f>=131)blasts=Math.max(blasts,images.filter(x=>x?.includes('kaboom_')).length);
 if(f>=150&&f<=164){
  assert(images.includes('atlas/m001.png'),'missing color starfield on '+f);
  assert(images.includes('atlas/m004.png'),'missing color banner on '+f);
  if(f<159){slide=true;assert(images.includes('atlas/m023.png'));}
  else{unfold=true;assert(images.includes('legacy_presentation_194/m016.png'));}
 }
}
assert.equal(blasts,3);assert(slide&&unfold);assert.equal(snap().frame,89);
assert(images.includes('atlas/m004.png'),'grid banner changed palette on landing');
}
knockoutReturn();
assert.deepEqual(impacts(),[0,1]);
assert.equal(snap().state.units.find(u=>u.slot===99).alive,false);
// Continue on the same board. Lose to Treize and check the opposite side.
move(39,93);
for(let round=0;round<2;round++){
 pick(156,'SWORD',67,'LASER',66,0.001);reach('STANCE');tap(215,304);
 assert.equal(snap().result.displayName,'TREIZE');
 if(!round){result();assert.equal(snap().result.playerAfter,2);assert.deepEqual(impacts(),[0,1]);tap(297,297);}
}
assert(snap().result.playerNeutralized);knockoutReturn();
assert.equal(snap().state.units.find(u=>u.slot===93).alive,false);
assert.deepEqual(impacts(),[0,2]);
assert(cueStarts('explosion_02').every(v=>!v.loop&&v.stopped));
assert.equal(music().length,0);assert.deepEqual([...missing],[]);
// An unchanged result or a muted knockout must not fire on the next update.
const bank=new win.GundamWingAudioBank200.SoundBank200(win.SOURCE_AUDIO89,win.SOURCE_PCM90);
const router=new win.GundamWingAudio201.WingSound201(bank);router.startOnGesture();
const emit=result=>router.update({scene:'BATTLE',frame:149,result},{});
emit({botDelta:0,playerDelta:0});
const muted={playerDelta:-2,playerNeutralized:true};router.mute(true);emit(muted);router.mute(false);emit(muted);
assert.deepEqual(impacts(),[0,2]);
console.log('PASS animated S1/S2, no explosions on armor loss, one sound per knockout, three blasts, colored slide and grid return');
}
run(false);
run(true);
for(const scenario of ['retreat','knockout','guard','station','earth'])run(scenario);
