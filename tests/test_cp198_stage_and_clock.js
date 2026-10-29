'use strict';
// Integration acceptance for CP198 only. Native Director 7 and Razr Fold are
// NOT represented by these mocks: this validates original metadata projection.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const A=path.resolve(__dirname,'../android_studio/app/src/main/assets');
const shell=fs.readFileSync(path.join(A,'game_cp198.html'),'utf8');
const files=[...shell.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
assert(files.indexOf('wing_score_stage198.js')>files.indexOf('wing_source_fidelity196.js'));
assert(files.indexOf('wing_app198.js')>files.indexOf('wing_event_guard197.js'));
for(const f of files)assert(fs.existsSync(path.join(A,f)),'Referenced asset missing '+f);
const skip=new Set(['engine.js','source_color_cp193.js','source_audio_cp193.js','native_pcm90_data.js','native_audio89_data.js','audio90.js','wing_audio194.js','wing_app198.js']);
const ctx=vm.createContext({window:{},console,Uint8Array,Map,Set,Math,Array,BigInt,atob:globalThis.atob});
ctx.Image=class{set src(url){assert(fs.existsSync(path.join(A,url)),'Missing asset '+url);this.onload?.();}};
for(const file of files.filter(f=>!skip.has(f)))vm.runInContext(fs.readFileSync(path.join(A,file),'utf8'),ctx,{filename:file});
const root=ctx.window,S=root.SOURCE_84;
assert.equal(Object.keys(S.frames).length,363);assert.equal(S.saved_sprite_count,4439);
const paints=[];
const gfx=new Proxy({measureText:s=>({width:String(s).length*7}),createImageData:()=>({data:new Uint8Array(432*330*4)})},{get(o,k){if(k in o)return o[k];return (...args)=>{paints.push({method:k,args});};}});
const stage=new root.GundamWingStage198.WingPresentation198({getContext:()=>gfx,width:432,height:330});
const Engine=root.GundamWingUnified197.UnifiedWing197;
const c=new Engine({random7:()=>1,random3:()=>2,guardDraw:()=>1,fallbackDraw:()=>1});
for(let i=0;i<3;i++)c.dispatch('INTRO_NEXT');c.dispatch('PLAY');
const ok=r=>assert.notEqual(r?.status,'BLOCKED',JSON.stringify(r));
for(const dest of [35,36,37,38]){
 ok(c.dispatch('SELECT',93));ok(c.dispatch('MOVE',dest));let spins=0;
 while(c.game.boot.grid.motion&&spins++<350){ok(c.step());stage.draw(c.snapshot(),c.game,spins*83);}
 assert(spins<350,'Movement must finish');
}
let step=0;while(c.snapshot().frame!==114&&step++<550){ok(c.step());stage.draw(c.snapshot(),c.game,step*83);}
assert(step<550,'Original first-battle score did not reach frame 114');
paints.length=0;stage.draw(c.snapshot(),c.game,step*83);
const projection=stage.scoreStage.resolve(114,c.snapshot(),c.game,step*83);
const player=projection.find(x=>x.slot===3),bot=projection.find(x=>x.slot===4),pilot=projection.find(x=>x.slot===26);
assert.equal(player.member,38);assert.equal(bot.member,39);assert.equal(pilot.member,62);
assert.equal(player.renderRect.geometry,'SUBSTITUTED_CAST_NATIVE_REG');
assert.deepEqual([player.renderRect.x,player.renderRect.y,player.renderRect.w,player.renderRect.h],
 [player.cx-S.members[38].regx,player.cy-S.members[38].regy,234,330]);
assert.equal(bot.renderRect.x,bot.cx-S.members[39].regx);
assert.equal(bot.renderRect.y,bot.cy-S.members[39].regy);
assert(paints.some(p=>p.method==='drawImage'&&p.args.length===5&&p.args[1]===player.renderRect.x&&p.args[2]===player.renderRect.y&&p.args[3]===234&&p.args[4]===330),'Actual image must use native substituted cast register + size');
assert.equal(projection.find(x=>x.slot===5).visible,false,'CP196 weapon hide preserved');
assert.equal(projection.find(x=>x.slot===6).visible,false,'CP196 enemy weapon hide preserved');
assert(stage.scoreStage.audit().sourceDynamicMemberDraws>0);
const rec=projection.find(x=>x.member===84),f=S.films[84],child=f.frames[0][0];
const adjusted=root.GundamWingStage198.filmChildRect(rec,f,child);
assert(Math.abs(adjusted.cx-(rec.cx+child.cx-(f.rect[1]+f.rect[3])/2))<0.1,'Film child must follow parent coordinate transform (when unscaled)');
// Original TriezLoop has authored changing child centres; don't paint all
// eighty-four frames at the same global coordinate as CP195 did.
const film=S.films[150],base={slot:41,member:150,cx:230,cy:120,w:film.rect[3]-film.rect[1],h:film.rect[2]-film.rect[0],blend:100};
const a=root.GundamWingStage198.filmChildRect(base,film,film.frames[0][0]);
const b=root.GundamWingStage198.filmChildRect(base,film,film.frames[8][0]);
assert.notEqual(a.cx,b.cx,'Original film movement must survive projection');
assert.notEqual(a.cx,film.frames[0][0].cx,'Original film coordinates require parent translation');
const scoreStage=stage.scoreStage;
scoreStage._filmKnown=new Set();scoreStage._filmVisited=new Set();
scoreStage._film198(base,0);scoreStage._filmKnown=scoreStage._filmVisited;
scoreStage._filmVisited=new Set();scoreStage._film198(base,800);
assert(scoreStage.audit().filmSampleTransitions.some(e=>e.member===150&&e.index===8));
assert(scoreStage.audit().sourceFilmChildDraws>0,'Native bitmap film child must actually render');
const Clock=root.GundamWingEventClock198.WingEventClock198;
let todo=null,ticks=0,frames=0;
const clock=new Clock({step:()=>{ticks++;return {status:'OK'};},draw:()=>{frames++;},requestFrame:cb=>(todo=cb,1),cancelFrame:()=>{},now:()=>0,ticksPerSecond:12,maxCatchup:3});
clock.start();for(const t of [0,84,168,252]){const cb=todo;cb(t);}
const elapsed=clock.visualTime,steps=ticks;assert(elapsed>0&&steps>0);
clock.pause();for(const t of [2000,4000,10000]){const cb=todo;cb(t);}
assert.equal(clock.visualTime,elapsed,'Film-loop visual time must be frozen on pause');
assert.equal(ticks,steps,'Game simulation must be frozen on pause');
clock.resume();for(const t of [12000,12084]){const cb=todo;cb(t);}
assert(clock.visualTime<=elapsed+85,'Resume must not replay elapsed background time');
assert(ticks<=steps+2,'Resume must not catch up paused game events');
clock.stop();
console.log('PASS CP198: dynamic native-reg geometry, source film child translation/animation, CP196 journal/CP197 controller authority, pause-safe event/film clocks, source graph');
