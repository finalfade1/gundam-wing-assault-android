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
  'director_battlefield_cp178.js','director_battlefield_cp179.js','director_guard_reentrancy_cp180.js','director_navigation_cp181.js','source_transition_cp181.js','native_strobes_cast_cp182.js','original_stage_cast_cp182.js','source_transition_cp182.js','source_battleinit_cp182.js','source_stage_pixels_cp184.js','source_stage_compositor_cp184.js','source_transition_cp184.js','director_source_ports_cp176.js','source_weapon_init_cp185.js','source_battle_continue_cp186.js','source_event_routing_cp187.js','source_grid_return_cp188.js','source_post_battle_tail_cp189.js'])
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

function reach165(){
 const f=extended(),{e}=f;to130(f);seedTacticalBotArmor(f,2);
 assert.equal(e.mouseDown(31).status,'EXECUTED');
 let ticks=0;while(e.frame!==165){const r=e.step();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));assert(++ticks<110);}
 return f;
}

function reachPlayerNativeWeaponScreen(){
 const f=fixture({draw:3,guardDraw:1,supplied:true});const {boot,e,b,w}=f;
 const combat=new w.OriginalCombatCP168.OriginalCombat168(w.SOURCE_BATTLE85,w.WING_COMBAT_RULES_CP168,w.SourceBattle85);
 const bridge=new w.GundamSourceEncounterCP170.SourceEncounterBridge170(boot.grid,combat,w.SOURCE_84,w.SOURCE_BEHAVIORS85);
 b.armCombatBridge(bridge);
 const originalPath=[35,36,37,38];
 for(const dest of originalPath){
  assert.equal(e.frame,89);assert.equal(boot.grid.turn,1);
  assert(boot.grid.possible(93).includes(dest),'Original step is not legal '+dest);
  assert.equal(e.mouseDown(93).status,'INPUT_DISPATCHED');
  assert.equal(e.mouseDown(dest).status,'INPUT_DISPATCHED');
  let ticks=0,last;while(boot.grid.motion&&ticks++<130){last=e.step();if(last.status==='BLOCKED')break;}
  assert(ticks<130);assert.notEqual(last?.status,'BLOCKED',JSON.stringify(last));
 }
 assert.equal(boot.grid.encounter?.initiator,93);
 assert.equal(boot.grid.encounter?.defender,99);
 assert.equal(boot.grid.encounter?.entryFrom,37);
 assert.equal(boot.grid.encounter?.target,38);
 assert.equal(bridge.opened,true);assert.equal(e.frame,90);
 const cp176=new w.GundamDirectorSourcePortsCP176.OriginalHandlerBridge176(e,bridge,{random3:()=>2}).register();
 const cp185Weapon=new w.GundamSourceWeaponInitCP185.SourceWeaponInit185(e,boot,bridge).register();
 const cp185Continue=new w.GundamSourceWeaponInitCP185.SourceContinueInit185(e,bridge).register();
 w.GundamDirector7RecoveredFramePortsCP175.registerVerifiedSourceFrameHandlers175(e);
 let steps=0,last;while(e.frame!==114&&steps++<60){last=e.step();if(last.status==='BLOCKED')break;}
 assert(steps<60);assert.notEqual(last?.status,'BLOCKED',JSON.stringify(last));assert.equal(e.frame,114);
 const adapter=new w.GundamSourceBattleContinueCP186.SourceBattleContinue186(e,bridge).register();
 const routing=new w.GundamSourceEventRoutingCP187.SourceEventRouting187(e,bridge,cp176,
   {researchExitFrameOrder:true,bootstrap:boot}).install();
 return {...f,bridge,cp176,cp185Weapon,cp185Continue,adapter,routing};
}
function playerResult(){
 const f=reachPlayerNativeWeaponScreen();to149(f);
 assert(f.bridge.combat.result.botAfter>0);
 assert.equal(f.e.mouseDown(47).status,'EXECUTED');
 let ticks=0;while(f.e.frame!==165){const r=f.e.step();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));assert(++ticks<45);}
 assert.equal(f.bridge.combat.session.gTurn,1);
 return f;
}
test('source legal four step player initiator path survives original CP87 AI',()=>{
 const f=reachPlayerNativeWeaponScreen();assert.equal(f.boot.grid.encounter.initiator,93);
 assert.equal(f.b.aiDispatches.length,3);assert.equal(f.boot.grid.units[99].grid,38);
});
test('source frame165 player return invokes original 93 startmoving and CP86 path',()=>{
 const f=playerResult(),{w,e,b,boot,bridge}=f;
 const a=new w.GundamSourcePostBattleTailCP189.SourcePostBattleTail189(e,boot,b,bridge,{researchReturn:true}).register();
 const nav=e.step();assert.notEqual(nav.status,'BLOCKED',JSON.stringify(nav));assert.equal(e.frame,89);
 assert.equal(a.sourceReturn.encounter.initiator,93);
 assert.equal(a.reentry.length,90);assert.equal(bridge.committed,true);
 const move=a.researchResumePlayerRetreat();assert.equal(move.status,'CP189_ORIGINAL_PLAYER_RETREAT_MOVING');
 assert.equal(boot.grid.motion.slot,93);assert.equal(boot.grid.motion.dest,37);
 let ticks=0,last;while(boot.grid.motion&&ticks++<160){last=e.step();assert.notEqual(last.status,'BLOCKED',JSON.stringify(last));}
 assert(ticks<160);assert.equal(boot.grid.units[93].grid,37);
 // May already have bot motion after the source Ozmove callback.
 const done=a.auditCompletedPlayerRetreat();assert.equal(done.status,'CP189_SOURCE_PLAYER_RETREAT_COMPLETED');
 assert.equal(boot.grid.grid[38].occupant,99);assert.equal(boot.grid.grid[37].occupant,93);
 assert.equal(bridge.commit().status,'BLOCKED');
 assert.equal(a.automaticAITriggered,true,'Retreat should call original Ozmove in CP179');
 assert.equal(bridge.grid.armor.join(','),a.sourceReturn.armor.join(','));
});
test('CP189 strict unknown Director go tail prevents any original damage commit',()=>{
 const f=playerResult(); const a=new f.w.GundamSourcePostBattleTailCP189.SourcePostBattleTail189(f.e,f.boot,f.b,f.bridge).register();
 const prev=f.bridge.grid.armor.slice(),r=f.e.step();assert.equal(r.status,'BLOCKED');
 assert.equal(f.bridge.committed,false);assert.deepEqual(f.bridge.grid.armor,prev);
 assert.equal(a.playerRetreatStarted,false);
});
test('CP189 preflight refuses altered original retreat destination and does not start motion',()=>{
 const f=playerResult();const a=new f.w.GundamSourcePostBattleTailCP189.SourcePostBattleTail189(f.e,f.boot,f.b,f.bridge,{researchReturn:true}).register();
 assert.notEqual(f.e.step().status,'BLOCKED');
 const armor=f.boot.grid.armor.slice(),old=f.boot.globals.PreBattlePos;
 a.sourceReturn.plan[1].args[0]=39;assert.throws(()=>a.researchResumePlayerRetreat(),/CP189_SOURCE_TAIL/);
 assert.equal(f.boot.grid.motion,null);assert.deepEqual(f.boot.grid.armor,armor);
 assert.equal(f.boot.globals.PreBattlePos,old);
});
test('CP189 refusal of illegal or duplicated original tail leaves damage and state unchanged',()=>{
 const f=playerResult();const a=new f.w.GundamSourcePostBattleTailCP189.SourcePostBattleTail189(f.e,f.boot,f.b,f.bridge,{researchReturn:true}).register();
 assert.notEqual(f.e.step().status,'BLOCKED');
 assert.equal(a.researchResumePlayerRetreat().status,'CP189_ORIGINAL_PLAYER_RETREAT_MOVING');
 const m=f.boot.grid.motion;
 assert.throws(()=>a.researchResumePlayerRetreat(),/CP189_SOURCE_TAIL/);
 assert.strictEqual(f.boot.grid.motion,m);assert.equal(f.bridge.committed,true);
});
test('CP189 preserves normal GundamScript selection/startmoving after return',()=>{
 const f=playerResult();const a=new f.w.GundamSourcePostBattleTailCP189.SourcePostBattleTail189(f.e,f.boot,f.b,f.bridge,{researchReturn:true}).register();
 assert.notEqual(f.e.step().status,'BLOCKED');assert.equal(a.researchResumePlayerRetreat().status,'CP189_ORIGINAL_PLAYER_RETREAT_MOVING');
 let n=0,r;while(f.boot.grid.motion&&n++<140){r=f.e.step();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}
 assert.equal(a.auditCompletedPlayerRetreat().status,'CP189_SOURCE_PLAYER_RETREAT_COMPLETED');
 assert.equal(f.boot.grid.turn,1);assert.equal(f.boot.globals.gTurn,1);
 const selected=[91,92,94,95].find(id=>f.boot.grid.units[id].alive&&f.boot.grid.possible(id).length);
 assert(selected);assert.notEqual(f.e.mouseDown(selected).status,'BLOCKED');
 const dest=f.boot.grid.possible(selected).find(c=>f.b.stage.get(c).member===19&&!f.boot.grid.grid[c].occupant);
 assert(dest);assert.equal(f.e.mouseDown(dest).status,'INPUT_DISPATCHED');
 assert.equal(f.boot.grid.motion?.slot,selected);
 const previousAI=f.b.aiDispatches.length;let n2=0,last;
 while(f.boot.grid.motion&&n2++<160){last=f.e.step();assert.notEqual(last.status,'BLOCKED',JSON.stringify(last));}
 assert(n2<160);assert(f.b.aiDispatches.length>previousAI,'Next player move must trigger original AI again');
 assert.equal(f.boot.grid.turn,1);assert.equal(f.bridge.committed,true);
});
test('CP189 retains dead-initator hard stop and bot retreat unchanged',()=>{
 const f=reach165(),{e,boot,bridge,b}=f;
 const a=new f.w.GundamSourcePostBattleTailCP189.SourcePostBattleTail189(e,boot,b,bridge,{researchReturn:true}).register();
 assert.notEqual(e.step().status,'BLOCKED');assert.equal(a.sourceReturn.authoredRetreatTargetsDeadActor,true);
 assert.throws(()=>a.researchResumePlayerRetreat(),/CP189_SOURCE_TAIL/);
 assert.throws(()=>a.researchResumeBotRetreat(),/CP188_SOURCE_RETURN/);
 assert.equal(a.tailStarted,false);assert.equal(bridge.committed,true);
});
console.log('PASS CP189 source tail integration:',checks,'test groups');
