const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const base=path.join(__dirname,'android_v821_explosion_timeline/assets');
let now=5000,calls=[],audioContexts=0,bufferSources=[];
const ctx=new Proxy({measureText(s){return{width:String(s).length*6}},fillText(s){calls.push(['text',String(s)])},drawImage(im,...args){calls.push(['image',im.path||'(unknown)',args])}}, {get(t,k){return k in t?t[k]:()=>{}},set(t,k,v){t[k]=v;return true}});
class FakeImage{set src(v){this.path=v;this.width=220;this.height=210;this.onload?.()}}
class FakeAudio{play(){return Promise.resolve()}set currentTime(x){}set preload(x){}}
class FakeCtx{constructor(){audioContexts++;this.state='running';this.destination={}}createBuffer(n,len,rate){return{duration:len/rate,length:len,getChannelData(){return new Float32Array(len)}}}createGain(){return{gain:{value:0},connect(){},disconnect(){}}}createBufferSource(){const x={buffer:null,loop:false,connect(){},disconnect(){},start(){},stop(){}};bufferSources.push(x);return x}resume(){return Promise.resolve()}suspend(){return Promise.resolve()}close(){return Promise.resolve()}}
const elem={style:{},textContent:'',addEventListener(){},getBoundingClientRect(){return{width:990,height:780,left:0,top:0}}};
const canvas={...elem,width:1984,height:1560,getContext(){return ctx}};
const win={addEventListener(){},AudioContext:FakeCtx,webkitAudioContext:FakeCtx,ResizeObserver:null};
const sb={console,Promise,Image:FakeImage,Audio:FakeAudio,performance:{now:()=>now},setTimeout(){},requestAnimationFrame(){},Math:Object.create(Math),ResizeObserver:undefined,document:{hidden:false,addEventListener(){},getElementById(id){return id==='game'?canvas:elem}},window:win,atob(b64){return Buffer.from(b64,'base64').toString('latin1')}};
vm.createContext(sb);
for(const f of ['config.js','music_pcm.js','intro_pcm.js','game.js'])vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),sb,{filename:f});
const ev=s=>vm.runInContext(s,sb), imageCount=id=>calls.filter(c=>c[0]==='image'&&c[1]===`assets/m${String(id).padStart(3,'0')}.png`).length;
const b={player:94,bot:105,mover:94,preBattle:34,phase:'stance',pWeapon:'LASER',bWeapon:'SWORD',gundamAttack:'NONE',enteredAt:now-1000,stanceStarted:now,fx:null,result:'',autoDone:false};
function load(c){ev(`S.mode='battle';S.battle=${JSON.stringify({...b,...c})}`);calls=[];ev('drawBattle()')}
(async()=>{
 await new Promise(r=>setImmediate(r));
 ev("S.mode='title';nextIntro()");assert(ev('introSource'),'intro cue failed');
 assert(ev('introBuffer.length') > 40000,'repaired music PCM source not loaded');
 ev('start()');assert(!ev('introSource'),'intro music did not stop');assert(ev('activeMusic'),'main music did not start');assert(audioContexts===1,'duplicate audio context');
 assert.notStrictEqual(ev("weaponCast('LASER',94)"),ev("weaponCast('GUN',94)"),'laser fell back to gun');
 assert.equal(ev("weaponCast('SWORD',94)"),76);assert.equal(ev("weaponCast('SWORD',95)"),75);
 for(const [weapon,id] of [['LASER',66],['SWORD',76],['GUN',68]]){
   load({pWeapon:weapon,bWeapon:'SWORD',phase:'stance',gundamAttack:'NONE'});
   assert.equal(imageCount(id),1,weapon+' should appear ONCE on player');
   if(weapon!=='GUN')assert.equal(imageCount(68),0,weapon+' must not appear as generic GUN');
   assert(calls.some(c=>c[0]==='text'&&c[1]===weapon));
   now+=8;
   load({pWeapon:weapon,bWeapon:'SWORD',phase:'result',gundamAttack:'ATTACK',fx:{started:now-150,victor:'gundam',attackWeapon:weapon}});
   assert.equal(imageCount(id),1,weapon+' attack drew weapon twice');
   assert.equal(imageCount(52),0,'defend shield must not appear during ATTACK');
   now+=1800;
   load({pWeapon:weapon,bWeapon:'SWORD',phase:'result',gundamAttack:'DEFEND',fx:{started:now-150,victor:'bot',attackWeapon:'SWORD'}});
   assert.equal(imageCount(id),0,weapon+' left underneath shield');
   assert.equal(imageCount(52),1,'shield should replace selected weapon once');
   assert(calls.some(c=>c[0]==='text'&&c[1]==='SHIELD'));
   console.log(weapon,'stance/attack/defend drawings checked');
   now+=1800;
 }
 // Exercise real touch hitboxes and selection -> reveal transition, not just synthetic equipment states.
 for(const [choice,x,sourceId] of [['LASER',71,66],['SWORD',154,76],['GUN',235,68]]){
  ev(`S.mode='battle';S.battle={player:94,bot:105,enteredAt:${now-1000},phase:'weapon',pWeapon:'',bWeapon:'',gundamAttack:'NONE',stanceStarted:0,fx:null,result:'',autoDone:false}`);
  ev(`handle({x:${x},y:315})`);
  assert.equal(ev('S.battle.pWeapon'),choice,'touch failed for '+choice);
  assert.equal(ev('S.battle.phase'),'reveal');
  // Enemy randomization can choose the same generic asset; isolate the player draw by forcing a different class for this drawing test.
  ev(`S.battle.bWeapon='${choice==='SWORD'?'LASER':'SWORD'}'`);
  calls=[];ev('drawBattle()');assert.equal(imageCount(sourceId),1,'chosen player weapon not drawn immediately after touch: '+choice);
 }
 // Check player sword special art per cast.
 for(const [sprite,weaponId,shieldId] of [[91,67,50],[92,77,53],[93,67,54],[94,76,52],[95,75,51]]){
  load({player:sprite,pWeapon:'SWORD',bWeapon:'LASER',phase:'stance',gundamAttack:'NONE'});assert.equal(imageCount(weaponId),1,'sword missing for player '+sprite);
  load({player:sprite,pWeapon:'SWORD',bWeapon:'LASER',phase:'result',gundamAttack:'DEFEND',fx:null});assert.equal(imageCount(weaponId),0);assert.equal(imageCount(shieldId),1,'shield missing for player '+sprite);
 }
 // Original FindWinner: when defending and winning the weapon match, no damage or attack FX.
 now+=5000;
 ev(`S.mode='battle';S.battle={player:94,bot:105,phase:'stance',pWeapon:'SWORD',bWeapon:'GUN',gundamAttack:'NONE',stanceStarted:0,autoDone:false}`);
 ev("unit(94).armor=4;unit(105).armor=5;resolveBattle('DEFEND')");
 assert.equal(ev('S.battle.fx'),null,'defend winner must not fire an attack');
 assert.equal(ev('unit(105).armor'),5,'defending should not damage bot');
 assert.equal(ev('S.battle.phase'),'result');
 assert.equal(audioContexts,1);
 // Source script damage matrix: 3x3 weapons with ATTACK, DEFEND, and NONE.
 const wins={LASER:'SWORD',SWORD:'GUN',GUN:'LASER'};
 let total=0;
 for(const pw of Object.keys(wins))for(const bw of Object.keys(wins))for(const stance of ['ATTACK','DEFEND','NONE']){
   now+=2100;
   ev(`unit(94).armor=5;unit(105).armor=5;S.mode='battle';S.battle={player:94,bot:105,phase:'stance',pWeapon:'${pw}',bWeapon:'${bw}',gundamAttack:'NONE',stanceStarted:0,autoDone:false};resolveBattle('${stance}')`);
   const got=[ev('unit(94).armor'),ev('unit(105).armor')];
   let expect=[5,5];
   if(stance==='NONE')expect=[2,5];
   else if(pw===bw){} 
   else if(wins[pw]===bw){if(stance==='ATTACK')expect=[5,3];}
   else {expect=[stance==='DEFEND'?4:3,5];}
   assert.deepStrictEqual(got,expect,`damage mismatch ${pw}/${bw}/${stance} expected ${expect} got ${got}`);
   total++;
 }
 console.log('PASS damage matrix',total,'cases');
 for(const actor of [91,92,93,94,95,105]) for(const weapon of ['LASER','SWORD','GUN']){
   const side=actor===105?'bot':'player';
   const anchor=ev(`equippedWeaponDrawInfo('${weapon}',${actor},'${side}')`);
   assert(anchor && Number.isFinite(anchor.x) && Number.isFinite(anchor.y),`missing hand anchor ${actor}/${weapon}`);
   assert(anchor.grip[0]>=0&&anchor.grip[1]>=0,`unresolved cast registration ${actor}/${weapon}`);
   assert(anchor.scale>0&&anchor.scale<=1,`invalid scale ${actor}/${weapon}`);
 }
 // Stage frames recovered from video and sequenced using native SCVW-3148 change points.
 const indexCheck=[1,2,4,7,10,13,16];
 assert.deepStrictEqual(Array.from(ev('EXPLOSIONS2_VISUAL_KEYS')).map(Number).length,18);
 for(let k=1;k<=6;k++){
  calls=[];
  const q=.42+((k-.5)/6)*.56;
  ev(`drawExplosionVideoReference({fx:{victor:'gundam'}},${q})`);
  const target=`assets/explosion_key_${String(k).padStart(2,'0')}.png`;
  assert(calls.some(c=>c[0]==='image'&&c[1]===target),`missing film-loop visual ${k}`);
 }
 console.log('PASS six transparent effect keys selected at 18-frame cadence');
 console.log('PASS hand anchors',18,'cases');
 console.log('PASS: 3 weapons x 3 stances, 5 pilot swords and shields, independent opponent equipment, intro audio loop and transition');
})().catch(e=>{console.error('FAILED',e);process.exitCode=1});
