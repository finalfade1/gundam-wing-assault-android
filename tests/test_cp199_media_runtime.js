'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const A=path.resolve(__dirname,'../android_studio/app/src/main/assets'),html=fs.readFileSync(path.join(A,'game_cp199.html'),'utf8');
const sources=[...html.matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]);
for(const f of sources)assert(fs.existsSync(path.join(A,f)),f+' not packaged');
const paints=[],ui=[],fakeCtx=()=>new Proxy({measureText:s=>({width:s.length*7}),createImageData:()=>({data:new Uint8Array(432*330*4)})},
 {get(o,k){if(k in o)return o[k];return(...a)=>{paints.push({method:k,args:a});};},set(o,k,v){o[k]=v;paints.push({method:'SET_'+k,args:[v]});return true;}});
const root={};root.document={createElement:name=>({width:0,height:0,getContext:fakeCtx})};
const env={window:root,console,Map,Set,Uint8Array,Array,Math,BigInt,atob:globalThis.atob,document:root.document,
 Image:class{constructor(){this.width=100;this.height=100;}set src(p){assert(fs.existsSync(path.join(A,p)),p);this.onload?.();}}};
vm.createContext(env);
const skip=new Set(['engine.js','source_color_cp193.js','source_audio_cp193.js','native_pcm90_data.js','native_audio89_data.js','audio90.js','wing_app199.js']);
for(const f of sources.filter(f=>!skip.has(f)))vm.runInContext(fs.readFileSync(path.join(A,f),'utf8'),env,{filename:f});
const S=root.SOURCE_84,P=root.GundamWingPaletteInk199,F=root.GundamWingFlash199;
assert.equal(Object.keys(S.frames).length,363);assert.equal(S.saved_sprite_count,4439);
assert.equal(P.paletteState(1).command,-8);assert.equal(P.paletteState(348).command,-1);
assert.equal(P.paletteState(316).command,0);
const l=S.frames['114'];assert.equal(P.inkBase(l.find(x=>x.slot===5)),8);
assert.equal(P.inkBase(l.find(x=>x.slot===6)),36);
assert(P.maskPath(66,8,'255').endsWith('m066_mt255.png'));
assert(P.maskPath(66,36,'255').endsWith('m066_bt255.png'));
assert.notEqual(P.maskPath(66,8,'255'),P.maskPath(66,36,'255'));
const film=new F.FlashTimeline199();film.beginDraw();
assert.equal(film.sample(5,126,0).index,0);assert.equal(film.sample(5,126,84).index,1);
assert.equal(film.sample(5,126,1000).index,12);
assert.equal(film.sample(5,126,9000).index,24);
film.endDraw();film.beginDraw();film.endDraw();film.beginDraw();
assert.equal(film.sample(5,126,10000).index,0,'Reappearing Flash Xtra starts own timeline');
assert.equal(F.SWFS.s1.showFrames,1);assert.equal(F.SWFS.s2.showFrames,1);
// Exercise real CP199 score compositor on recovered original frame 114.
const stage=new root.GundamWingStage199.WingPresentation199({getContext:fakeCtx,width:432,height:330});
assert.equal(stage.scoreStage.constructor.name,'ScoreStage199');
const player=root.SOURCE_84.frames['114'].find(x=>x.slot===5);
stage.scoreStage.activeFrame=114;
const selected=stage.scoreStage.ink199.choose(player);
assert.equal(selected.status,'SOURCE_INK_MASK_APPLIED');
assert(paints.some(x=>x.method==='SET_globalCompositeOperation'&&x.args[0]==='destination-in'),
 'Original mask alpha must be used for real palette/ink-aware composition');
const bot={...root.SOURCE_84.frames['114'].find(x=>x.slot===6)};
assert.equal(stage.scoreStage.ink199.choose(bot).status,'SOURCE_INK_MASK_APPLIED');
assert.equal(stage.scoreStage.ink199.cache.size,2,'Matte and BG-transparent must not share same cached mask');
// Ensure original numbered channel remains intact, rather than CP194 remapping.
const requests=[];
const bank={enabled:false,allowLoop:false,play:(name,opts)=>{requests.push({name,...opts});return {status:'MOCK_PLAYED'};},
 stop:c=>{requests.push({stop:c});},stopAll:()=>{},suspend:()=>{},export:()=>({})};
const audio=new root.GundamWingAudio199.WingSound199(bank);
audio.startOnGesture();assert(requests.some(x=>x.name==='gundam_intro'&&x.channel===1));
audio.stageHasGame=true;audio.action('WEAPON');
let game={field:{stage:{requestedSound:[{member:'click.aif ',channel:2},{member:'HexRoll',channel:3}]}},
 ports176:{effects:[{op:'puppetSound',member:'BotMove',channel:4}]},continue186:{effects:[]}};
audio.update({scene:'GRID',state:{motion:null}},game);
assert(requests.some(x=>x.name==='click.aif '&&x.channel===2));
assert(requests.some(x=>x.name==='HexRoll'&&x.channel===3));
assert(requests.some(x=>x.name==='BotMove'&&x.channel===4));
assert(!requests.some(x=>x.name==='click.aif '&&x.channel===1),'Channel 2 must not be redirected');
assert.equal(audio.uiClicksDeferred,0,'Authored click suppresses duplicate UI click');
assert.equal(requests.filter(x=>x.name==='click.aif ').length,1,'One native click, not two');
audio.update({scene:'BATTLE',state:{motion:null}},game);
assert(requests.some(x=>x.name==='gundam_fight_loop'&&x.channel===1));
const next=[];let cb,ticks=0;
const clock=new root.GundamWingEventClock199.WingEventClock199({step:()=>{ticks++;return {status:'OK'};},
 draw:()=>{},readFrame:()=>ticks,requestFrame:f=>(cb=f,1),cancelFrame:()=>{},now:()=>0,ticksPerSecond:12});
clock.start();for(const t of [0,84,168,251])cb(t);
assert(clock.audit().sourceJournal.some(r=>r.from===0&&r.to===1));
const count=ticks;clock.pause();cb(100000);assert.equal(ticks,count);clock.resume();cb(120000);cb(120100);assert(ticks<=count+2);
clock.stop();
console.log('CP199 PASS: original Score palette command provenance; native ink mask composition; independent SWF 12fps/25-frame timeline; true Lingo sound channels; de-duplicated click; source-event journal and pause barrier');
