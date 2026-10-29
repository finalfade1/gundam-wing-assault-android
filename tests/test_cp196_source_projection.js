'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const A=path.resolve(__dirname,'../android_studio/app/src/main/assets');
const html=fs.readFileSync(path.join(A,'game_cp196.html'),'utf8');
const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
const ctx=vm.createContext({window:{},console,Uint8Array,Map,Set,Math,Array,BigInt,atob:globalThis.atob});
const skip=new Set(['wing_app196.js','engine.js','source_color_cp193.js','source_audio_cp193.js','native_pcm90_data.js','native_audio89_data.js','audio90.js','wing_audio194.js']);
ctx.Image=class {set src(url){assert(fs.existsSync(path.join(A,url)),'Asset missing '+url);this.onload?.();}};
for(const file of scripts.filter(f=>!skip.has(f)))vm.runInContext(fs.readFileSync(path.join(A,file),'utf8'),ctx,{filename:file});
const root=ctx.window;
const controller=new root.GundamWingUnified194.UnifiedWing194({random7:()=>1,random3:()=>2,guardDraw:()=>1,fallbackDraw:()=>1});
const ok=r=>{assert(r?.status!=='BLOCKED',JSON.stringify(r));return r;};
for(let i=0;i<3;i++)ok(controller.dispatch('INTRO_NEXT'));
ok(controller.dispatch('PLAY'));
const G=root.GUNDAM_CONFIG;
const drawOps=[];
const dc=new Proxy({measureText:s=>({width:String(s).length*7}),createImageData:()=>({data:new Uint8Array(432*330*4)})},{get(o,k){if(k in o)return o[k];return (...a)=>{drawOps.push({method:k,args:a});};}});
const stage=new root.GundamWingStage196.WingPresentation196({getContext:()=>dc});
const game=controller.game;
function view(){return stage.draw(controller.snapshot(),game,0);}
view();
assert.equal(stage.scoreStage.activeFrame,89);
let units=controller.snapshot().state.units;
assert.equal(units.length,16);
for(const u of units){const item=G.assets[String(G.units.find(r=>r.sprite===u.slot).castMember)];
 const calls=drawOps.filter(c=>c.method==='drawImage'&&c.args.length===5&&c.args[1]===u.x-item.regX&&c.args[2]===u.y-item.regY);
 assert(calls.length>0,`unit ${u.slot} not registered to its own cast origin`);
}
assert(stage.scoreStage.registrationDraws>=16);
for(const dest of [35,36,37,38]){
 ok(controller.dispatch('SELECT',93));ok(controller.dispatch('MOVE',dest));let n=0;
 while(game.boot.grid.motion&&n++<300){ok(controller.step());view();}
 assert(n<300,'Movement blocked');
}
let n=0;while(controller.snapshot().frame!==114&&n++<450){ok(controller.step());view();}
assert(n<450,'Battle never reached frame114');view();
const effects=game.boot.effects.filter(e=>e.source==='BATTLEINIT.new'||e.source==='WeaponInit.new');
assert(effects.some(e=>e.source==='BATTLEINIT.new'&&e.slot===4&&e.member==='BATTLEDOLL 2 BIG'),'Native doll binding missing');
const stageState=stage.scoreStage.resolve(114,controller.snapshot(),game,0);
assert.equal(stageState.find(op=>op.slot===3).member,38,'Trowa big cast from BATTLEINIT must override score default Heero');
assert.equal(stageState.find(op=>op.slot===4).member,39,'Mobile Doll 2 big cast must override score default Tallgeese');
assert.equal(stageState.find(op=>op.slot===26).member,62,'Trowa cast portrait must override score default Heero');
assert.equal(stageState.find(op=>op.slot===5).visible,false,'Weapon must be hidden until equipped');
assert.equal(stageState.find(op=>op.slot===6).visible,false,'Enemy weapon must be hidden until equipped');
assert(stage.scoreStage.mobileDollHudRestorations>0,'Treize fixed header was not replaced during doll encounter');
assert.equal(root.GundamWingStage196.mapMember('TALLGEESE BIG'),41);
assert.equal(root.GundamWingStage196.mapMember('BATTLEDOLL BIG'),40);
assert.equal(root.GundamWingStage196.mapMember('BATTLEDOLL 2 BIG'),39);
const p=stage.projector.audit();assert(p.bootSourceEffectsApplied>=5,'Original stage journal not replayed');
// Regression: per-encounter projector must not resurrect previous Mobile Doll
// art or stale WeaponInit visibility during a subsequent encounter.
const P=root.GundamWingStage196.JournalProjection196;
const replay=new P();
const mock={totalOpened:1,runtime:{frame:114},boot:{effects:[
 {source:'BATTLEINIT.new',op:'set_sprite_member',slot:26,member:'TROWA'},
 {source:'BATTLEINIT.new',op:'set_sprite_member',slot:3,member:'HEAVY ARMS big'},
 {source:'BATTLEINIT.new',op:'set_sprite_member',slot:4,member:'BATTLEDOLL 2 BIG'},
 {source:'WeaponInit.new',op:'sprite.visible',slot:5,value:0}
]},ports176:{effects:[]},continue186:{effects:[]},combat:{trace:[]}};
replay.sync(mock);
assert.equal(replay.slot(4).member,39);
assert.equal(replay.slot(5).visible,false);
mock.totalOpened=2;mock.runtime.frame=90;replay.sync(mock);
assert.equal(replay.slot(4).member,null,'previous battle source cast survived new encounter');
assert.equal(replay.slot(5).visible,true,'previous WeaponInit visibility leaked into new encounter');
mock.boot.effects.push({source:'BATTLEINIT.new',op:'set_sprite_member',slot:26,member:'HEERO'},
 {source:'BATTLEINIT.new',op:'set_sprite_member',slot:3,member:'WING GUNDAM BIG'},
 {source:'BATTLEINIT.new',op:'set_sprite_member',slot:4,member:'TALLGEESE BIG'});
mock.runtime.frame=105;replay.sync(mock);
assert.equal(replay.slot(4).member,41,'Tallgeese source cast not chosen');
assert.equal(replay.slot(3).member,34,'Wing Gundam cast not chosen');
assert.equal(replay.slot(26).member,58,'Heero cast not chosen');
for(const [name,member] of [['WING GUNDAM BIG',34],['DEATH SCYTHE BIG',37],['HEAVY ARMS big',38],['SANDROCK BIG',36],['SHENLONG BIG',35],['BATTLEDOLL BIG',40],['BATTLEDOLL 2 BIG',39],['TALLGEESE BIG',41],['HEERO',58],['CHANG',59],['QUATRE',60],['DUO',61],['TROWA',62]])
 assert.equal(root.GundamWingStage196.mapMember(name),member,'missing recovered cast '+name);
console.log('PASS CP196: 16 unit registered origins, source Trowa/doll2 BATTLEINIT, original WeaponInit visibility, context-specific Mobile Doll HUD');
