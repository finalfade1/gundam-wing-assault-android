const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const A=path.resolve(__dirname,'../android_studio/app/src/main/assets');
const html=fs.readFileSync(path.join(A,'game_cp194.html'),'utf8');
const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]);
const ignore=new Set(['engine.js','source_color_cp193.js','source_audio_cp193.js','wing_stage194.js','wing_app194.js','wing_audio194.js','native_audio89_data.js','native_pcm90_data.js','audio90.js']);
const context=vm.createContext({window:{},Uint8Array,console,Math,Map,Set,Array,BigInt,atob:globalThis.atob});
for(const f of scripts.filter(f=>!ignore.has(f)))vm.runInContext(fs.readFileSync(path.join(A,f),'utf8'),context,{filename:f});
const root=context.window;let draw3=2;let game=new root.GundamWingUnified194.UnifiedWing194({random7:()=>1,random3:()=>draw3,guardDraw:()=>1,fallbackDraw:()=>1});
function ok(r,label){assert.notEqual(r?.status,'BLOCKED',label+': '+JSON.stringify(r));return r;}
assert.equal(game.snapshot().scene,'TITLE');
for(let i=0;i<3;i++)ok(game.dispatch('INTRO_NEXT'),'intro');
assert.equal(game.snapshot().scene,'BATTLE_KEY');ok(game.dispatch('PLAY'),'play');
assert.equal(game.snapshot().frame,89);assert.equal(game.snapshot().scene,'GRID');
for(const dest of [35,36,37,38]){
 ok(game.dispatch('SELECT',93),'select');ok(game.dispatch('MOVE',dest),'move');
 let n=0;while(game.game.boot.grid.motion&&n++<300)ok(game.step(),'movement tick');
 assert(n<300,'movement stuck');
}
let i=0;while(game.snapshot().frame!==114&&i++<400)ok(game.step(),'battle prep');
assert(i<400,'no weapon screen');assert.equal(game.snapshot().control,'WEAPON');
const first=ok(game.dispatch('WEAPON','LASER'),'first weapon');
assert.notEqual(game.snapshot().control,'WEAPON','stale clickable weapon panel');
assert.notEqual(game.game.runtime.frame,114,'weapon transition not applied');
const ignored=game.dispatch('WEAPON','LASER');
assert(ignored.status.startsWith('IGNORED'),'rapid repeat weapon input delivered');
let j=0;while(!['STANCE','RESULT_CHOICE','TERMINAL'].includes(game.snapshot().phase)&&j++<600)ok(game.step(),'advance to stance');
assert(j<600,'battle transition stuck: '+JSON.stringify(game.snapshot()));
if(game.snapshot().control==='STANCE'){
 ok(game.dispatch('STANCE','ATTACK'),'attack');let k=0;
 while(game.snapshot().phase!=='RESULT_CHOICE'&&k++<300)ok(game.step(),'results');
 assert(k<300,'no result screen');
 ok(game.dispatch('END_FIGHT'),'end fight');
 let n=0;while(game.snapshot().frame!==89&&n++<400)ok(game.step(),'return');
 assert(n<400,'failed grid re-entry');
}
let z=0;while(!(game.snapshot().phase==='GRID'&&game.game.completedBattles===1)&&z++<500)ok(game.step(),'retreat completion');
assert(z<500,'full battle return stuck: '+JSON.stringify(game.snapshot()));assert(game.game.completedBattles===1,'battle not committed');
assert.equal(game.snapshot().scene,'GRID');
for(let encounter=2;encounter<=3;encounter++){
 draw3=1;ok(game.dispatch('SELECT',93),'select later battle');ok(game.dispatch('MOVE',38),'move later battle');
 let k=0;while(game.snapshot().frame!==114&&k++<420)ok(game.step(),'next collision');assert(k<420,'next weapon not reached');
 ok(game.dispatch('WEAPON','LASER'),'tie weapon');k=0;while(game.snapshot().phase!=='RESULT_CHOICE'&&k++<420)ok(game.step(),'tie result');
 assert(k<420,'tie path failed');ok(game.dispatch('END_FIGHT'),'tie end');
 k=0;while(!(game.snapshot().phase==='GRID'&&game.game.completedBattles===encounter)&&k++<650)ok(game.step(),'next return');
 assert(k<650,'later return incomplete '+JSON.stringify(game.snapshot()));
}
assert.equal(game.game.completedBattles,3);
console.log('PASS CP194 live controller: original intro to source grid, player movement and AI, weapon click goes past frame114, duplicate rejected; current='+game.snapshot().phase+' frame='+game.snapshot().frame);
