'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const A=path.join(__dirname,'../android_studio/app/src/main/assets');
const ctx=vm.createContext({window:{},console,Map,Set,Math,Array});
vm.runInContext(fs.readFileSync(path.join(A,'legacy_visual_config_cp194.js'),'utf8'),ctx);
vm.runInContext(fs.readFileSync(path.join(A,'wing_stage194.js'),'utf8'),ctx);
let calls=[];
const canvasCtx=new Proxy({createImageData:()=>({data:new Uint8Array(432*330*4)}),measureText:s=>({width:s.length*7}),set fillStyle(v){},get fillStyle(){return '#000'}},{get(t,p){if(p in t)return t[p];return (...args)=>{calls.push([p,...args]);};}});
const Canvas={width:432,height:330,getContext:()=>canvasCtx};
ctx.Image=class {constructor(){this.onload=null;} set src(p){if(!p.startsWith('legacy_presentation_194/')&&!p.startsWith('assets/'))throw Error('Bad assets '+p);const found=fs.existsSync(path.join(A,p));if(found){}else throw Error('Missing visual '+p);if(this.onload)this.onload();} };
const app=vm.runInContext('window.GundamWingStage194',ctx);
const stage=new app.WingPresentation194(Canvas);
function draw(s,engine){calls=[];const b=stage.draw(s,engine);assert(b.length>0||s.locked||s.scene==='GRID',s.scene+' missing interface');return b;}
for(const scene of ['TITLE','BRIEFING','INSTRUCTIONS','BATTLE_KEY']){
 const b=draw({scene,frame:2,error:null,state:null,locked:false},null);
 assert(b.some(x=>x.type==='INTRO_NEXT'||x.type==='PLAY'),scene+' not connected');
}
const G=ctx.window.GUNDAM_CONFIG;
const units=G.units.map(u=>({slot:u.sprite,grid:u.startGrid,x:u.startLoc[0],y:u.startLoc[1],side:u.side==='gundam'?'player':'bot',alive:true,armor:u.armor}));
const fakeGame={boot:{grid:{grid:Object.fromEntries(Object.entries(G.grid.cells).map(([k,v])=>[k,{...v,slot:Number(k)}]))}},totalOpened:0,ports176:{effects:[]},continue186:{effects:[]},combat:{trace:[]}};
draw({scene:'GRID',frame:89,state:{units,legal:[35,36],selected:93}},fakeGame);
assert(stage.hit(10,10)===null,'ghost click on grid');
const base={scene:'BATTLE',frame:114,locked:false,state:{units,mode:'WEAPON',encounter:{player:93,bot:99}},
 combat:{gBattleGun:93,gBattleBot:99,gArmorList:units.map(u=>u.armor),gGundamWeapon:null,gBotWeapon:null},result:null};
assert.equal(draw(base,fakeGame).filter(b=>b.type==='WEAPON').length,3,'weapon hot spots missing');
assert.equal(draw({...base,frame:130,state:{...base.state,mode:'STANCE'}},fakeGame).filter(b=>b.type==='STANCE').length,2,'stance hot spots missing');
assert.equal(draw({...base,frame:149,state:{...base.state,mode:'RESULT_CHOICE'},result:{winnerText:'Mobile Doll loses 2 points.'}},fakeGame).filter(b=>b.type==='END_FIGHT').length,1);
const ops=[{op:'set_sprite_member',sprite:5,member:'LASER'},{op:'set_sprite_visible',sprite:5,value:1},{op:'set_sprite_blend',slot:5,blend:60}];
fakeGame.ports176.effects=ops;stage.draw(base,fakeGame);
assert.equal(stage.projector.slot(5).member,'LASER');assert.equal(stage.projector.slot(5).blend,60);
// Across source-verified CP191 encounter rearm, old effects must not leak.
fakeGame.totalOpened=1;fakeGame.ports176.effects=[...ops,{op:'set_sprite_member',sprite:5,member:'GUN'}];
stage.draw(base,fakeGame);assert.equal(stage.projector.slot(5).member,'GUN');
fakeGame.totalOpened=2;stage.draw(base,fakeGame);assert.equal(stage.projector.slot(5).member,null,'previous battle sprite leaked');
fakeGame.ports176.effects.push({op:'set_sprite_member',sprite:5,member:'SWORD'});stage.draw(base,fakeGame);
assert.equal(stage.projector.slot(5).member,'SWORD');
assert.equal(draw({scene:'WIN',locked:false,frame:266},fakeGame)[0].type,'RESTART');
assert.equal(draw({scene:'LOSE',locked:false,frame:176},fakeGame)[0].type,'RESTART');
console.log('PASS CP194 presentation: title/briefing/instructions/battlekey, correct sprite asset IDs, live grid, weapon/stance/results hotspots, journal mutations, ending/retry');
