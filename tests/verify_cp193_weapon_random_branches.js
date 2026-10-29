'use strict'; const fs=require('fs'),path=require('path'),vm=require('vm');
const base=path.join(__dirname,'../android_studio/app/src/main/assets');
const refs=[...fs.readFileSync(path.join(base,'game_cp192.html'),'utf8').matchAll(/<script src="([^"]+)/g)].map(x=>x[1]);
const names=refs.filter(s=>s!== 'engine.js' && s!=='source_game_cp192_ui.js'&&s!=='audio90.js'&&s!=='native_pcm90_data.js'&&s!=='native_audio89_data.js');
function run(a,b,c,d,weapon){const ctx=vm.createContext({window:{},console,Uint8Array});for(const x of names)vm.runInContext(fs.readFileSync(path.join(base,x),'utf8'),ctx,{filename:x});
 const w=ctx.window, ctrl=new w.GundamSourceGameCP191.SourceGame191({researchCompatibility:true,random7:()=>a,random3:()=>b,guardDraw:()=>c,fallbackDraw:()=>d});
 try{ctrl.start(); let tick=()=>{let r=ctrl.tick();if(r?.status==='BLOCKED')throw new Error('BLOCKED '+JSON.stringify(r));};
 let moves=0;for(const dest of [35,36,37,38]){ctrl.select(93);if(!ctrl.state().legal.includes(dest))throw Error('illegal '+dest);ctrl.move(dest);while(ctrl.boot.grid.motion&&moves++<450)tick();}
 let n=0;while(ctrl.state().frame!==114&&n++<250)tick();if(n>=250)throw Error('loop');
 const before=ctrl.runtime.halted;let r=ctrl.weapon(weapon);if(ctrl.runtime.halted)throw Error('weapon halted '+JSON.stringify(ctrl.runtime.halted));
 if(r.status==='BLOCKED')throw Error('weapon blocked '+JSON.stringify(r));
 return {a,b,c,d,weapon,ret:r.status,frame:ctrl.state().frame};
 }catch(e){return {a,b,c,d,weapon,error:String(e),halt:ctrl.runtime.halted}}}
let checked=0;let errors=[];for(const weapon of ['LASER','SWORD','GUN'])for(let a=1;a<=3;a++)for(let b=1;b<=3;b++)for(let c=1;c<=1;c++)for(let d=1;d<=1;d++){const r=run(a,b,c,d,weapon);checked++;if(r.error)errors.push(r);}
if(errors.length){console.error(errors);process.exit(1)}console.log('PASS CP193: '+checked+' deterministic original frame114 weapon branches; real Android failure still awaits exported stack');
