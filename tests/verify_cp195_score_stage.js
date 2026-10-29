'use strict';const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const A=path.join(__dirname,'../android_studio/app/src/main/assets');
const ctx=vm.createContext({window:{},console,Map,Set,Math,Array,Uint8Array,Image:null});
for(const name of ['data.js','legacy_visual_config_cp194.js','wing_stage194.js','wing_score_stage195.js']){
 ctx.Image=class {constructor(){this.onload=null;} set src(v){assert(fs.existsSync(path.join(A,v)),`Missing score draw asset ${v}`);if(this.onload)this.onload();}};
 vm.runInContext(fs.readFileSync(path.join(A,name),'utf8'),ctx,{filename:name});}
const calls=[];const surfaceCtx=new Proxy({createImageData:()=>({data:new Uint8Array(432*330*4)}),measureText:s=>({width:String(s).length*7})},{get(o,k){if(k in o)return o[k];return (...args)=>{calls.push({method:k,args});};}});
const Stage=ctx.window.GundamWingStage195.WingPresentation195;
const inst=new Stage({getContext:()=>surfaceCtx,width:432,height:330});
const G=ctx.window.GUNDAM_CONFIG;
const units=G.units.map(u=>({slot:u.sprite,grid:u.startGrid,x:u.startLoc[0],y:u.startLoc[1],side:u.side==='gundam'?'player':'bot',alive:true,armor:u.armor}));
const game={totalOpened:0,boot:{grid:{grid:Object.fromEntries(Object.entries(G.grid.cells).map(([i,v])=>[i,{...v,slot:Number(i)}]))}},ports176:{effects:[]},continue186:{effects:[]},combat:{trace:[]}};
const grid={scene:'GRID',frame:89,state:{mode:'GRID',units,legal:[35],selected:93},locked:false};
let source=inst.scoreStage.resolve(89,grid,game,0);
assert.equal(source.length,95,'score must project all 95 grid records');
assert.equal(source.find(l=>l.slot===112).member,26);assert.equal(source.find(l=>l.slot===113).member,27);
assert.equal(source.find(l=>l.slot===112).cx,51);assert.equal(source.find(l=>l.slot===113).cx,400);
assert.equal(source.find(l=>l.slot===112).z,205);assert.equal(source.find(l=>l.slot===113).z,208);
assert(source.find(l=>l.slot===93).z===units.find(u=>u.slot===93).y);
inst.draw(grid,game,0);
assert(inst.scoreStage.audit().lastProjection.some(x=>x.slot===112&&x.member===26));
assert(inst.scoreStage.audit().lastProjection.some(x=>x.slot===113&&x.member===27));
assert(calls.some(x=>x.method==='drawImage'),'render must issue actual image draws');
for(let f=1;f<=363;f++)inst.scoreStage.resolve(f,{state:{units}},game,f*83);
assert.equal(inst.scoreStage.framesSeen.size,363,'every source score frame must be addressable');
let early=inst.scoreStage.resolve(97,{state:{units}},game,0),fl=inst.scoreStage.resolve(98,{state:{units}},game,0);
assert(early.length===74&&fl.length===2,'do not map grid frames directly to generic battle layout');
assert(fl.some(x=>x.member===138),'original s1 Flash asset must appear');
for(let f of [98,99,100,101,102,103,104,105,108,113,114,115,119,130,135,146,149,150]){
 calls.length=0;let mode=f===114?'WEAPON':f===130?'STANCE':f===149?'RESULT_CHOICE':'BATTLE_TRANSITION';
 const buttons=inst.draw({scene:'BATTLE',frame:f,locked:mode==='BATTLE_TRANSITION',state:{mode,units,encounter:{player:93,bot:99}},combat:{gBattleGun:93,gBattleBot:99}},game,f*90);
 assert(inst.scoreStage.audit().lastProjection.length===ctx.window.SOURCE_84.frames[f].length,`frame ${f} layers weren't projected`);
 if(f===114)assert.equal(buttons.filter(b=>b.type==='WEAPON').length,3,'original weapon score hotspots');
 if(f===130){assert.equal(buttons.filter(b=>b.type==='STANCE').length,2,'original stance hotspots');
   assert(buttons.some(b=>b.slot===31&&b.value==='ATTACK'),'original score ATTACK channel 31');
   assert(buttons.some(b=>b.slot===32&&b.value==='DEFEND'),'original score DEFEND channel 32');}
 if(f===149)assert(buttons.some(b=>b.slot===47&&b.type==='END_FIGHT'),'original End Fight hot spot is channel 47, not 46');
}
const p=inst.scoreStage.resolve(105,{state:{units}},game,0),last=inst.scoreStage.resolve(114,{state:{units}},game,0);
assert.equal(p.find(x=>x.slot===3).cx,-102);assert.equal(last.find(x=>x.slot===3).cx,41,'battle movement authored by score');
assert.equal(inst.scoreStage.audit().flashCandidates,7,'only 98-104 use original Flash candidates');
assert.equal(inst.scoreStage.audit().framesSeen.length,363);
console.log('PASS CP195 score projection: 363 frames/4439 authored records, Earth/Libra, depth, flash frames 98-104, authored 105-114 motion, weapon/stance hotspots, scene draw');
