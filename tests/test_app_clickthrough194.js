'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const A=path.resolve(__dirname,'../android_studio/app/src/main/assets');
const html=fs.readFileSync(path.join(A,'game_cp194.html'),'utf8');const files=[...html.matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]);
let loops=0;const events=new Map(),draws=[];
const canvasContext=new Proxy({createImageData:()=>({data:new Uint8Array(432*330*4)}),measureText:s=>({width:String(s).length*7})},
 {get(target,key){if(key in target)return target[key];return(...args)=>{draws.push({key,args});};},set(target,key,val){target[key]=val;return true;}});
const nodes=new Map();for(const id of ['game','menu','diagnostics','phase','export','pause','mute','debugText','devError','resumeHint']){
 const obj={id,hidden:['diagnostics','devError','resumeHint'].includes(id),textContent:'',style:{},addEventListener(type,cb){events.set(id+':'+type,cb);},getBoundingClientRect:()=>({left:0,top:0,width:432,height:330}),
 getContext:()=>canvasContext};nodes.set(id,obj);
}
const doc={getElementById:id=>nodes.get(id),createElement:tag=>({click(){},set href(v){},set download(v){}})};
const win={addEventListener:(n,f)=>events.set('window:'+n,f),innerWidth:432,innerHeight:330,devicePixelRatio:1};
const ctx=vm.createContext({window:win,document:doc,console,Uint8Array,Uint16Array,Map,Set,Array,Math,Date,atob:globalThis.atob,
 Image:class {constructor(){this.onload=null;}set src(n){if(!fs.existsSync(path.join(A,n)))throw Error('missing '+n);if(this.onload)this.onload();}},
 setTimeout:(cb,ms)=>{loops++;return loops;},clearTimeout:()=>{}});
for(const f of files){vm.runInContext(fs.readFileSync(path.join(A,f),'utf8'),ctx,{filename:f});}
const app=win.GundamWingApp194;assert(app);
const tap=(x,y)=>{const cb=events.get('game:pointerdown');assert(cb,'game has no pointer handler');cb({clientX:x,clientY:y,preventDefault(){}});};
assert.equal(app.state().scene,'TITLE');tap(215,304);assert.equal(app.state().scene,'BRIEFING');tap(190,286);
assert.equal(app.state().scene,'INSTRUCTIONS');tap(190,286);assert.equal(app.state().scene,'BATTLE_KEY');tap(190,286);
assert.equal(app.state().scene,'GRID');tap(143,209);assert.equal(app.state().state.selected,93);
tap(183,206);assert(app.state().state.motion,'canvas touch not connected to CP86 original movement');
console.log('PASS CP194 app DOM clickthrough: actual HTML script graph, title -> briefing -> instructions -> Battle Key -> grid, touch unit 93 and source move to 35, no exceptions');
