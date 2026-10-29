'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const A=path.resolve(__dirname,'../android_studio/app/src/main/assets');
const html=fs.readFileSync(path.join(A,'game_cp200.html'),'utf8');
const sources=[...html.matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]);
let queued=[],listeners={},drawn=0;
const dctx=new Proxy({measureText:s=>({width:String(s).length*6}),createImageData:()=>({data:new Uint8Array(432*330*4)})},
 {get(o,k){if(k in o)return o[k];return (...a)=>{if(k==='drawImage')drawn++;};}});
const ids={};for(const name of ['game','diagnostics','devError','phase','debugText','resumeHint','menu','export','pause','mute'])
 ids[name]={hidden:name!=='game',textContent:'',addEventListener:(name2,fn)=>{listeners[name+':'+name2]=fn;}};
ids.game.getContext=()=>dctx;ids.game.getBoundingClientRect=()=>({left:0,top:0,width:432,height:330});
const win={addEventListener:(name,fn)=>{listeners['window:'+name]=fn;},innerWidth:432,innerHeight:330,devicePixelRatio:1,atob:globalThis.atob};
const env={window:win,document:{getElementById:x=>ids[x],createElement:name=>({getContext:()=>dctx,width:0,height:0})},console,Map,Set,Uint8Array,Array,Math,BigInt,atob:globalThis.atob,
 Image:class{set src(p){assert(fs.existsSync(path.join(A,p)),'Browser image asset not packaged: '+p);this.width=100;this.height=100;this.onload?.();}},
 requestAnimationFrame:fn=>{queued.push(fn);return queued.length;},cancelAnimationFrame:()=>{},performance:{now:()=>0},
 Blob:class{},URL:{createObjectURL:()=>'',revokeObjectURL:()=>{}}};
vm.createContext(env);
for(const file of sources){vm.runInContext(fs.readFileSync(path.join(A,file),'utf8'),env,{filename:file});}
assert(win.GundamWingApp200,'Production page must instantiate CP200 app');
assert.equal(win.GundamWingApp200.state().scene,'TITLE');
assert(drawn>0,'Production title must render art');
for(const t of [0,85,170])queued.shift()(t);
assert.equal(win.GundamWingApp200.audit().checkpoint,197,'CP197 gameplay authority must survive CP200 page');
const advance=win.GundamWingApp200.dispatch('INTRO_NEXT');assert.equal(advance.scene,'BRIEFING');
listeners['pause:click']();
assert(ids.pause.textContent==='Resume','Production pause must update UI');
const at=drawn;queued.shift()(2000);assert.equal(drawn,at,'No drawing/animation during pause');
listeners['pause:click']();queued.shift()(2500);
assert(win.GundamWingApp200.state().scene==='BRIEFING','Pause must preserve scene');
console.log('PASS CP200: real production page script graph instantiates, title renders, intro input works, pause/resume freezes draw, source CP197 remains gameplay authority');
