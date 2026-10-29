'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const A=path.join(__dirname,'../android_studio/app/src/main/assets');
const html=fs.readFileSync(path.join(A,'game_cp197.html'),'utf8');
const names=[...html.matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]);
const ignore=new Set(['engine.js','source_color_cp193.js','source_audio_cp193.js','native_pcm90_data.js','native_audio89_data.js','audio90.js','wing_audio194.js','wing_app197.js']);
const ctx=vm.createContext({window:{},console,Uint8Array,Map,Set,Math,Array,BigInt,atob:globalThis.atob});
for(const file of names.filter(x=>!ignore.has(x)))vm.runInContext(fs.readFileSync(path.join(A,file),'utf8'),ctx,{filename:file});
const Engine=ctx.window.GundamWingUnified197.UnifiedWing197;
let attempts=0;
for(const seed of [1,2,4,7])for(const choice of [1,2,3])for(const stance of ['ATTACK','DEFEND']){
 const c=new Engine({random7:()=>seed,random3:()=>choice,guardDraw:()=>1,fallbackDraw:()=>1});
 for(let i=0;i<3;i++)c.dispatch('INTRO_NEXT');c.dispatch('PLAY');
 let previouslySelected=false,barrierObserved=false;
 for(let ticks=0;ticks<1100;ticks++){
  const s=c.snapshot();
  assert.equal(s.error,null,`unexpected failure seed ${seed} choice ${choice}: ${s.error?.message}`);
  if(s.state?.completedBattles===1)break;
  if(s.returnHandoffPending){barrierObserved=true;
    assert.equal(s.control,null);assert.equal(s.locked,true);
    const before=c.game.boot.grid.selected;
    for(const t of ['SELECT','MOVE','WEAPON','STANCE','END_FIGHT'])assert.equal(c.dispatch(t,93).status,'IGNORED_SOURCE_RETURN_NOT_COMMITTED');
    assert.equal(c.game.boot.grid.selected,before,'premature input mutated grid');
  }
  if(s.control==='GRID'&&s.state?.frame===89){const u=c.game.boot.grid.units[93];const dest={34:35,35:36,36:37,37:38}[u.grid];
    if(dest){if(!s.state.selected)c.dispatch('SELECT',93);else if(s.state.legal.includes(dest))c.dispatch('MOVE',dest);}}
  else if(s.control==='WEAPON')c.dispatch('WEAPON','LASER');
  else if(s.control==='STANCE')c.dispatch('STANCE',stance);
  else if(s.control==='RESULT_CHOICE')c.dispatch('END_FIGHT');
  const r=c.step();assert.notEqual(r?.status,'BLOCKED',JSON.stringify(r));
 }
 assert.equal(c.game.completedBattles,1,'battle did not complete');
 assert.equal(c.game.bridge.committed,false,'post-return bridge not rearmed');
 assert.equal(c.snapshot().control,'GRID','player did not regain control after validated return');
 assert(barrierObserved,'source return handoff was never seen');attempts++;
}
console.log(`PASS CP197: ${attempts} source battles, no post-return input race; guarded genuine SourceGame191 rearm; live GRID control restored`);
