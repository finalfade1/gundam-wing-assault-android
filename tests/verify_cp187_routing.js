'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.join(__dirname,'../android_studio/app/src/main/assets');
let checks=0;
function test(label,fn){try{fn();checks++;console.log('PASS',label);}catch(e){console.error('FAIL',label);throw e;}}
function fixture({draw=3,guardDraw=null,supplied=false}={}){
 const ctx=vm.createContext({window:{},console});
 for(const f of ['data.js','behavior85_data.js','compiled_source_cp167.js','strategy86_data.js',
  'grid86.js','ai87.js','battle85_data.js','battle85.js',
  'combat_rules_cp168.js','original_combat_cp168.js','original_event_binding_cp169.js',
  'source_encounter_bridge_cp170.js','source_handler_catalog_cp175.js','source_score_actions_cp175.js',
  'source_frame_evidence_cp175.js','director7_event_runtime_cp175.js','source_frame_handlers_cp175.js',
  'original_guard_binding_evidence_cp177.js','source_binding_correction_cp177.js',
  'director_movie_bootstrap_cp177.js','native_cast_evidence_cp178.js',
  'director_battlefield_cp178.js','director_battlefield_cp179.js','director_guard_reentrancy_cp180.js','director_navigation_cp181.js','source_transition_cp181.js','native_strobes_cast_cp182.js','original_stage_cast_cp182.js','source_transition_cp182.js','source_battleinit_cp182.js','source_stage_pixels_cp184.js','source_stage_compositor_cp184.js','source_transition_cp184.js','director_source_ports_cp176.js','source_weapon_init_cp185.js','source_battle_continue_cp186.js','source_event_routing_cp187.js'])
  vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
 const w=ctx.window,binding=w.GundamCP177GuardBindingFix.correctOriginalBindings177(w.SOURCE_BEHAVIORS85).bindings;
 const e=new w.GundamDirectorNavigationCP181.DirectorNavigation181({score:w.SOURCE_84,
  bindings:binding,catalog:w.GundamDirector7SourceCatalogCP175,startFrame:1,
  scoreActions:w.GundamCP175OriginalScoreActions,frameScriptEvidence:w.GundamCP175FrameEvidence});
 const boot=new w.GundamDirectorMovieBootstrapCP177.DirectorMovieBootstrap177(e,
  {runMode:'Standalone',random7:()=>draw}).register();
 const pixels=new Uint8Array(432*330*4);pixels.fill(71);
 // Reuses original CP182 named cast 4 and source transition: NO mock pixels.
 const transition=new w.GundamSourceTransitionCP184.SourceTransition184(e,{score:w.SOURCE_84,
  allowResearchCandidate:supplied,mode:'showAll'}).register();
 const battleInit=new w.GundamSourceBattleInitCP182.SourceBattleInit182(e,boot).register();
 const b=new w.GundamBattlefieldCP180.DirectorGuardReentrancy180(e,boot,
  {soundBusy2:()=>0,guardDraw:guardDraw===null?null:()=>guardDraw}).register();
 assert.equal(e.start().status,'STARTED');assert.equal(e.go('gridplay').status,'GO_QUEUED');
 assert.equal(e.step().status,'GO_APPLIED');b.setPointerFromVerifiedSlot(null,'EXPLICIT_POINTER_OUTSIDE');
 assert.equal(e.step().status,'GO_APPLIED');assert.equal(e.frame,89);
 return {e,boot,b,w,transition,battleInit};
}
function finishMovement(f,{max=250}={}){
 let n=0,last;while(f.boot.grid.motion&&n++<max){last=f.e.step();if(last.status==='BLOCKED')break;}
 assert(n<max,'Source sprite movement did not terminate');
 if(last?.status==='BLOCKED')throw Error('Source frame failed: '+JSON.stringify(last));
 return {n,last};
}
function displaceGuardWithSource(f,{guard=105,to=40}={}){
 const {e,boot,b}=f;
 assert.equal(boot.grid.units[guard].grid,({104:30,105:39,106:49})[guard]);
 boot.grid.turn=-1;boot.globals.gTurn=-1;
 const start=e.sendSprite(guard,'startmoving',{dest:to});
 assert.equal(start.status,'EXECUTED',JSON.stringify(start));
 assert.equal(boot.grid.motion?.slot,guard);
 const done=finishMovement(f);assert(done.n>0);
 assert.equal(boot.grid.units[guard].grid,to);
 assert.equal(boot.grid.motion,null);
 assert.equal(boot.grid.turn,1);
 assert.equal(boot.globals.gTurn,1);
 assert.equal(b.stage.get(guard).cx,b.stage.get(to).cx);
 return done;
}
function playerMove(f,{unit=91}={}){
 const {e,boot,b}=f;
 assert.equal(e.mouseDown(unit).status,'INPUT_DISPATCHED');
 const legal=boot.grid.possible(unit).filter(c=>b.stage.get(c).member===19 && c!==32);
 assert(legal.length,'No source-legal marked grid cells');
 const dest=legal[0];assert.equal(e.mouseDown(dest).status,'INPUT_DISPATCHED');
 let n=0,last;while(boot.grid.motion?.mode==='player'&&n++<100){last=e.step();if(last.status==='BLOCKED')break;}
 if(last?.status==='BLOCKED')throw Error('Player movement failed '+JSON.stringify(last));
 assert(n<100);return {n,dest,last};
}




function reachNativeWeaponScreen({random3=2}={}){
 const f=fixture({draw:1,guardDraw:1,supplied:true});
 const {boot,e,b,w}=f;
 const combat=new w.OriginalCombatCP168.OriginalCombat168(w.SOURCE_BATTLE85,w.WING_COMBAT_RULES_CP168,w.SourceBattle85);
 const bridge=new w.GundamSourceEncounterCP170.SourceEncounterBridge170(boot.grid,combat,w.SOURCE_84,w.SOURCE_BEHAVIORS85);
 b.armCombatBridge(bridge);
 let moves=0,last;
 while(moves++<18&&!e.halted&&!boot.grid.encounter){
  assert.equal(e.frame,89);assert.equal(boot.grid.turn,1);
  const options=boot.grid.possible(93).filter(c=>b.stage.get(c).member!==18);
  const dest=[35,36,37,38].find(c=>options.includes(c))??options[0];
  assert.equal(e.mouseDown(93).status,'INPUT_DISPATCHED');
  assert.equal(e.mouseDown(dest).status,'INPUT_DISPATCHED');
  let n=0;while(boot.grid.motion&&n++<180){last=e.step();if(last.status==='BLOCKED')break;}
  assert(n<180);assert.notEqual(last?.status,'BLOCKED',JSON.stringify(last));
 }
 assert(boot.grid.encounter,'No authentic CP86 collision');
 assert.equal(bridge.opened,true);assert.equal(bridge.committed,false);assert.equal(e.frame,90);
 const cp176=new w.GundamDirectorSourcePortsCP176.OriginalHandlerBridge176(e,bridge,{random3:()=>random3}).register();
 const cp185Weapon=new w.GundamSourceWeaponInitCP185.SourceWeaponInit185(e,boot,bridge).register();
 const cp185Continue=new w.GundamSourceWeaponInitCP185.SourceContinueInit185(e,bridge).register();
 w.GundamDirector7RecoveredFramePortsCP175.registerVerifiedSourceFrameHandlers175(e);
 let steps=0;while(e.frame!==114&&steps++<60){last=e.step();if(last.status==='BLOCKED')break;}
 assert(steps<60);assert.notEqual(last?.status,'BLOCKED',JSON.stringify(last));assert.equal(e.frame,114);
 return {...f,bridge,cp176,cp185Weapon,cp185Continue};
}


function extended({random3=2,researchTimeout=false,researchOrder=true}={}){
 const f=reachNativeWeaponScreen({random3});
 const adapter=new f.w.GundamSourceBattleContinueCP186.SourceBattleContinue186(f.e,f.bridge,{researchTimeout}).register();
 const routing=new f.w.GundamSourceEventRoutingCP187.SourceEventRouting187(f.e,f.bridge,f.cp176,
   {researchExitFrameOrder:researchOrder,bootstrap:f.boot}).install();
 return {...f,adapter,routing};
}
function to130(f){
 assert.equal(f.e.mouseDown(30,{random3:2}).status,'EXECUTED');
 for(let i=0;i<16;i++){const r=f.e.step();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}
 assert.equal(f.e.frame,130);return f;
}

function to149(f){to130(f);const r=f.e.mouseDown(31);assert.equal(r.status,'EXECUTED',JSON.stringify(r));
 assert.equal(f.e.step().status,'GO_APPLIED');for(let i=0;i<18;i++){
  const v=f.e.step();assert.notEqual(v.status,'BLOCKED',JSON.stringify(v));}
 assert.equal(f.e.frame,149);return f;}
function seedTacticalBotArmor(f,armor){
 // Explicit research scenario, not an assertion that the original campaign starts
 // at this HP. Keep all three original bookkeeping snapshots consistent.
 const {grid,combat,baseline}=f.bridge,bot=combat.session.gBattleBot,i=bot-91;
 assert.equal(f.e.frame,130);assert.equal(combat.phase,'ATTACK_SELECTION');
 assert(grid.units[bot].alive);assert(Number.isInteger(armor)&&armor>0);
 grid.armor[i]=armor;grid.units[bot].armor=armor;
 baseline.armor[i]=armor;combat.session.gArmorList[i]=armor;
}
test('CP187 sprite-first is opt-in and original CP175 default behavior remains intact',()=>{
 const f=to149(extended({researchOrder:false}));const s=f.e.active.get(51).state;
 f.e.sendSprite(51,'BattleOver');const r=f.e.step();assert.notEqual(r.status,'BLOCKED');
 assert.equal(s.Cycle,0);assert.equal(f.routing.order.length,0);
 assert.equal(f.bridge.committed,false);
});
test('CP187 sprite-first delivers live sprite exitFrame then frame149 LoopNOOop',()=>{
 const f=to149(extended()),{e,routing}=f,s=e.active.get(51).state;
 assert.equal(s.state,0);const r=e.step();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));
 assert.equal(s.Cycle,0);const out=routing.order.filter(x=>x.frame===149);
 const index=out.findIndex(x=>x.kind==='sprite'&&x.slot===51),score=out.findIndex(x=>x.kind==='score');
 assert(index>=0&&score>index,'Original sprite 51 did not precede the frame script');
 assert.equal(e.frame,149);assert.equal(r.status,'GO_APPLIED');
});
test('Nonlethal FindWinner emits no BattleOver; source result and uncommitted grid preserved',()=>{
 const f=to149(extended()),{bridge,routing,e}=f;
 assert.equal(bridge.combat.phase,'RESOLVED');assert.equal(bridge.combat.result.playerNeutralized,false);
 assert.equal(bridge.combat.result.botNeutralized,false);
 assert.equal(routing.messages.length,0);assert.equal(bridge.combat.trace.filter(x=>x.battle).length,1);
 assert.equal(bridge.committed,false);assert.equal(e.active.get(51).state.state,0);
});
test('Lethal source ATTACK dispatches exactly one BattleOver before original go',()=>{
 const f=extended(),{e,bridge,routing,adapter}=f;
 to130(f);seedTacticalBotArmor(f,2);
 const r=e.mouseDown(31);assert.equal(r.status,'EXECUTED',JSON.stringify(r));
 assert.equal(bridge.combat.phase,'RESOLVED');assert.equal(bridge.combat.result.botNeutralized,true);
 assert.equal(routing.messages.length,1);assert.equal(routing.messages[0].frame,130);
 assert.equal(e.active.get(51).state.state,1);assert.equal(e.active.get(51).state.Cycle,0);
 assert.equal(adapter.events.filter(x=>x.handler==='SOURCE_BATTLEOVER_SET_AUTO_CHOICE').length,1);
 assert.equal(e.pendingGo.to,131);assert.equal(bridge.committed,false);
 assert.equal(bridge.combat.trace.filter(x=>x.battle).length,1);
});
test('Auto end-fight timer advances through original score and chooses frame150 exactly once',()=>{
 const f=extended(),{e,bridge,routing,adapter}=f;
 to130(f);seedTacticalBotArmor(f,2);assert.equal(e.mouseDown(31).status,'EXECUTED');
 assert.equal(e.step().status,'GO_APPLIED');assert.equal(e.frame,131);
 let ticks=0;while(e.frame!==150){
  const r=e.step();if(r.status==='BLOCKED')throw Error(JSON.stringify(r));
  if(++ticks>70)throw Error('Source timer never fired');
 }
 assert.equal(e.frame,150);assert.equal(routing.order.filter(x=>x.frame===149&&x.kind==='sprite'&&x.slot===51).length>0,true);
 assert.equal(adapter.autoClicks,1);assert.equal(routing.messages.length,1);
 assert.equal(bridge.combat.trace.filter(x=>x.battle).length,1);
 assert.equal(bridge.committed,false);
 assert.equal(e.getState().frame,150);
 // Verify previous CP177 Showall port reused for the *second* score binding
 let n=0;while(e.frame!==165&&n++<20){const v=e.step();assert.notEqual(v.status,'BLOCKED',JSON.stringify(v));}
 assert.equal(e.frame,165);assert.equal(bridge.committed,false);
 const v=e.step();assert.equal(v.status,'BLOCKED');
 assert.equal(v.code,'ORIGINAL_SCORE_HANDLER_NOT_YET_PORTED');
 assert.equal(v.script_member,18);
 assert.equal(bridge.committed,false);
});
test('Injected CP168 BattleOver journal is never double delivered for repeated record',()=>{
 const f=extended(),{e,bridge,routing,cp176}=f;
 to130(f);seedTacticalBotArmor(f,2);assert.equal(e.mouseDown(31).status,'EXECUTED');
 const record=bridge.combat.trace.find(x=>x.battle);
 const before=routing.messages.length;assert.equal(before,1);
 assert.throws(()=>cp176.journalRecord(record,{frame:130,slot:31},'AttackButtonScript.mouseDown'),/CP187_SOURCE_ROUTING/);
 assert.equal(routing.messages.length,before);assert.equal(bridge.committed,false);
});
test('Source event integration rejects incompatible contexts and duplicate registration',()=>{
 const f=extended();assert.throws(()=>f.routing.install(),/DOUBLE_INSTALL/);
 assert.throws(()=>new f.w.GundamSourceEventRoutingCP187.SourceEventRouting187(f.e,f.bridge,{}),/MISSING_CP175/);
 assert.equal(f.routing.audit().originalDirector7ParityCertified,false);
});
console.log('PASS CP187 event routing and BattleOver integration:',checks,'test groups');
