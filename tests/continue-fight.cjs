const fs=require('node:fs'), path=require('node:path'),assert=require('node:assert/strict');
global.window=globalThis;
const root=path.resolve('android_studio/app/src/main/assets');
for (const [,file] of fs.readFileSync(path.join(root,'game_cp202.html'),'utf8').matchAll(/script src="([^"]+)"/g)){
 if (/^(engine|native_pcm|audio|wing_audio|wing_flash|native_audio|source_audio|legacy_visual|wing_palette|source_color|wing_source_fidelity|wing_score_stage19[89]|wing_score_stage200|wing_device|wing_finale|wing_app)/.test(file))continue;
 require(path.join(root,file));
}
const one=()=>1;
// Exercise the production scripts with fixed draws. Rendering and audio are
// omitted. Hit testing uses the real score, labels and checkboxes.
function run(mode){
 const draws=[2,2,1,2];
 const c=new GundamWingUnified197.UnifiedWing197({random7:one,random3:()=>draws.shift(),guardDraw:one,fallbackDraw:one});
 const stage=Object.create(GundamWingStage195.WingPresentation195.prototype);
 stage.scoreStage=new GundamWingStage195.ScoreStage195(stage);
 stage.scoreStage.draw=()=>{};
 function act(...args){
  const r=c.dispatch(...args);
  if(c.error)throw Error(c.error.stack);
  return r.status;
 }
 function reach(target){
  for(let i=0;i<300;i++){
   const s=c.snapshot();
   if(s.control&&!s.locked){assert.equal(s.frame,target);return;}
   c.step();
   if(c.error)throw Error(c.error.stack);
  }
  throw Error('No control before limit, frame '+c.snapshot().frame);
 }
 function checkButtons(){
  stage.buttons=[];
  stage.battle(c.snapshot());
  for (const [slot,action] of [[46,'CONTINUE_FIGHT'],[47,'END_FIGHT'],[50,'CONTINUE_FIGHT'],[51,'END_FIGHT']]){
   const {cx,cy}=SOURCE_84.frames[149].find(op=>op.slot===slot);
   assert.equal(stage.hit(cx,cy)?.type,action);
  }
 }
 for(let i=0;i<3;i++)act('INTRO_NEXT');
 act('PLAY');
 for(const dest of [53,54,55,56,47]){
  reach(89);
  act('SELECT',94);
  assert.ok(c.snapshot().state.legal.includes(dest));
  act('MOVE',dest);
 }
 reach(114);
 const grid=c.game.boot.grid,initial=grid.armor.slice(),game=c.game,session=game.combat.session;
 const turn=session.gTurn,cycle=session.gStratCycle;
 function round(weapon,stance,p,b){
  act('WEAPON',weapon);
  if(stance){reach(130);act('STANCE',stance);}
  reach(149);
  assert.deepEqual(grid.armor,initial);
  assert.equal(session.gArmorList[3],p);
  assert.equal(session.gArmorList[9],b);
  checkButtons();
 }
 function more(){
  assert.equal(act('CONTINUE_FIGHT'),'EXECUTED');
  reach(114);
  assert.equal(c.snapshot().control,'WEAPON');
  assert.equal(game.combat.session,session);
  assert.equal(session.gTurn,turn);
  assert.equal(session.gStratCycle,cycle);
  assert.equal(game.combat.result,null);
  assert.ok(act('CONTINUE_FIGHT').startsWith('IGNORED'));
 }
 if(mode.startsWith('timer-')){
  const {WingEventClock201}=GundamWingEventClock201;
  let now=0,callback;
  const clock=new WingEventClock201({
   step:()=>c.step(),draw:()=>{},readFrame:()=>c.snapshot().frame,
   requestFrame:cb=>{callback=cb;return 1;},cancelFrame:()=>{},now:()=>now,maxCatchup:3});
  function advance(ms){
   callback(now+=ms);
   assert.deepEqual(clock.errors,[]);
   assert.equal(c.error,null);
  }
  function waitFor(frame){
   for(let i=0;i<200;i++){
    const s=c.snapshot();
    if(s.control&&!s.locked){assert.equal(s.frame,frame);return;}
    advance(50);
   }
   throw Error('No input at frame '+frame);
  }
  function enter(){
   act('WEAPON','GUN');
   waitFor(130);
   assert.equal(session.pTimer,0);
   assert.equal(session.GundamAttack,'NONE');
  }
  clock.start();advance(0);
  assert.equal(clock.tickDuration,50);
  enter();
  for(let i=1;i<=10;i++)advance(50);
  assert.equal(session.pTimer,10);
  clock.pause();advance(5000);
  clock.resume();advance(1000);
  assert.equal(session.pTimer,10);
  advance(200);
  assert.equal(session.pTimer,13);
  advance(0);
  assert.equal(session.pTimer,14);
  for(let i=15;i<=20;i++)advance(50);
  assert.equal(session.pTimer,20);
  assert.equal(c.snapshot().control,'STANCE');
  assert.equal(game.combat.result,null);
  if(mode==='timer-last-input'){
   act('STANCE','DEFEND');
   waitFor(149);
   assert.equal(game.combat.result.playerAfter,3);
   assert.equal(game.combat.trace.filter(r=>r.handler==='AttackScript.timeit').length,0);
  }else{
   advance(50);
   assert.equal(session.pTimer,21);
   assert.equal(c.snapshot().frame,131);
   assert.ok(act('STANCE','ATTACK').startsWith('IGNORED'));
   waitFor(149);
   assert.equal(game.combat.result.playerAfter,1);
   assert.equal(game.combat.result.attack,'NONE');
   assert.equal(game.combat.trace.filter(r=>r.handler==='AttackScript.timeit').length,1);
  }
  assert.deepEqual(grid.armor,initial);
  if(mode==='timer-defeat'){
   more();enter();
   for(let i=0;i<21;i++)advance(50);
   assert.equal(game.combat.result.playerNeutralized,true);
   assert.equal(game.routing187.messages.length,1);
   assert.equal(game.combat.trace.filter(r=>r.handler==='AttackScript.timeit').length,2);
   waitFor(89);
   assert.equal(grid.units[94].alive,false);
   assert.equal(grid.units[100].alive,true);
   assert.equal(grid.grid[47].occupant,100);
   assert.ok(!Object.values(grid.grid).some(x=>x.occupant===94));
   assert.ok(game.lifecycle.completed[0].sourceReturnEvents.some(x=>x.event==='COMPAT_SKIP_DEFEATED_RETREAT'));
   act('SELECT',91);assert.equal(grid.selected,91);
  }else{
   act('END_FIGHT');waitFor(89);
   assert.equal(grid.armor[3],mode==='timer-last-input'?3:1);
   assert.equal(grid.units[94].alive,true);
  }
  assert.equal(grid.turn,1);
  assert.equal(game.completedBattles,1);
  clock.stop();
  return;
 }
 round('SWORD',null,4,4);
 if(mode!=='single'){
  more();
  round('GUN','DEFEND',3,4);
  if(mode==='drift'){
   grid.armor[3]--;
   assert.equal(game.bridge.continueRound().code,'GRID_ARMOR_CHANGED_DURING_SOURCE_COMBAT');
   assert.equal(game.bridge.committed,false);
   return;
  }
  more();
  round('GUN','ATTACK',3,2);
 }
 if(mode==='defeat'){
  more();
  act('WEAPON','LASER');reach(130);act('STANCE','ATTACK');
  for(let i=0;i<80&&c.snapshot().frame!==149;i++)c.step();
  assert.equal(c.snapshot().frame,149);
  assert.ok(c.snapshot().result.botNeutralized);
  stage.buttons=[];stage.battle(c.snapshot());assert.equal(stage.buttons.length,0);
  assert.ok(act('CONTINUE_FIGHT').startsWith('IGNORED'));
  assert.ok(act('END_FIGHT').startsWith('IGNORED'));
 }else assert.equal(act('END_FIGHT'),'EXECUTED');
 reach(89);
 const expected=initial.slice();
 if(mode!=='single'){expected[3]=3;expected[9]=mode==='defeat'?0:2;}
 assert.deepEqual(grid.armor,expected);
 assert.equal(grid.units[100].alive,mode!=='defeat');
 assert.equal(game.completedBattles,1);
 assert.equal(grid.turn,1);
 act('SELECT',94);
 assert.equal(c.snapshot().state.selected,94);
 if(mode==='rematch'){
  assert.ok(c.snapshot().state.legal.includes(47));
  act('MOVE',47);reach(114);
  assert.deepEqual(game.combat.session.gArmorList,expected);
  act('WEAPON','LASER');reach(130);
  act('STANCE','ATTACK');reach(89);
  assert.equal(grid.units[100].alive,false);
  assert.equal(grid.units[94].armor,3);
  assert.equal(game.completedBattles,2);
  assert.equal(grid.turn,1);
 }
}
for(const scenario of ['single','multi','rematch','drift','defeat','timer-expiry','timer-last-input','timer-defeat']){
 run(scenario);
 console.log('PASS',scenario);
}
