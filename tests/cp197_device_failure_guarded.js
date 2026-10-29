'use strict'; const fs=require('fs'),vm=require('vm'),path=require('path');const A='/mnt/data/wing197/android_studio/app/src/main/assets';
const html=fs.readFileSync(A+'/game_cp197.html','utf8'),files=[...html.matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]);
const ignores=new Set(['engine.js','source_color_cp193.js','source_audio_cp193.js','native_pcm90_data.js','native_audio89_data.js','audio90.js','wing_audio194.js','wing_app197.js']);
const cases=[];function run(v){const ctx=vm.createContext({window:{},console,Uint8Array,Map,Set,Math,Array,BigInt,atob:globalThis.atob});for(const f of files.filter(f=>!ignores.has(f)))vm.runInContext(fs.readFileSync(path.join(A,f),'utf8'),ctx,{filename:f});const W=ctx.window;
const C=new W.GundamWingUnified197.UnifiedWing197({random7:()=>v.r7,random3:()=>v.r3,guardDraw:()=>v.g,fallbackDraw:()=>v.f});for(let i=0;i<3;i++)C.dispatch('INTRO_NEXT');C.dispatch('PLAY');let stage='GRID',steps=0;const tally=[];let pressed=false;while(steps++<1200){let s=C.snapshot(),c=s.control;if(s.error){return {...v,out:'ERROR',where:stage,at:steps,frame:s.frame,phase:s.phase,error:s.error.message,grid:{turn:C.game.boot.grid.turn,motion:C.game.boot.grid.motion,selected:C.game.boot.grid.selected,encounter:C.game.boot.grid.encounter}};}
if(s.phase==='GRID'&&s.frame===89){if(C.game.completedBattles>0)return {...v,out:'OK',at:steps};let sel=s.state.selected;
if(!sel){const u=C.game.boot.grid.units[93];const to={34:35,35:36,36:37,37:38}[u.grid];if(!to)return {...v,out:'NO_LEGAL_ROUTE',where:u.grid,at:steps};C.dispatch('SELECT',93);}
else {const u=C.game.boot.grid.units[93];const to={34:35,35:36,36:37,37:38}[u.grid];if(to&&s.state.legal.includes(to))C.dispatch('MOVE',to);}
}
else if(c==='WEAPON')C.dispatch('WEAPON',v.weapon);else if(c==='STANCE')C.dispatch('STANCE',v.stance);else if(c==='RESULT_CHOICE')C.dispatch('END_FIGHT');
const ret=C.step();if(ret.status==='BLOCKED')return {...v,out:'BLOCKED_STEP',at:steps,phase:s.phase,frame:s.frame,error:C.snapshot().error?.message,grid:{turn:C.game.boot.grid.turn,motion:C.game.boot.grid.motion,selected:C.game.boot.grid.selected,encounter:C.game.boot.grid.encounter}};
}
return {...v,out:'TIMEOUT',phase:C.snapshot().phase,frame:C.snapshot().frame,at:steps};}
for(const r7 of [1,2,4,7])for(const r3 of [1,2,3])for(const stance of ['ATTACK','DEFEND']){const v={r7,r3,g:1,f:1,weapon:'LASER',stance};const r=run(v);cases.push(r);console.log(JSON.stringify(r));}
fs.writeFileSync('/mnt/data/cp197_audit/variation_probe197.json',JSON.stringify(cases,null,2));
