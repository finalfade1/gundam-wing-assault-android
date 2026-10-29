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
  'source_frame_evidence_cp175.js','director7_event_runtime_cp175.js',
  'original_guard_binding_evidence_cp177.js','source_binding_correction_cp177.js',
  'director_movie_bootstrap_cp177.js','native_cast_evidence_cp178.js',
  'director_battlefield_cp178.js','director_battlefield_cp179.js','director_guard_reentrancy_cp180.js','director_navigation_cp181.js','source_transition_cp181.js','native_strobes_cast_cp182.js','original_stage_cast_cp182.js','source_transition_cp182.js','source_battleinit_cp182.js','source_stage_pixels_cp184.js','source_stage_compositor_cp184.js','source_transition_cp184.js','director_source_ports_cp176.js'])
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



const f=fixture({draw:1,guardDraw:1,supplied:true});const {boot,e,b,w,transition,battleInit}=f;
const combat=new w.OriginalCombatCP168.OriginalCombat168(w.SOURCE_BATTLE85,w.WING_COMBAT_RULES_CP168,w.SourceBattle85);
const bridge=new w.GundamSourceEncounterCP170.SourceEncounterBridge170(boot.grid,combat,w.SOURCE_84,w.SOURCE_BEHAVIORS85);
b.armCombatBridge(bridge);
let moves=0,latest=null;
for(;moves<18&&!e.halted&&!boot.grid.encounter;moves++){
 assert.equal(e.frame,89);assert.equal(boot.grid.turn,1);
 const choices=boot.grid.possible(93).filter(c=>b.stage.get(c).member!==18);
 const dest=[35,36,37,38].find(c=>choices.includes(c))??choices[0];
 assert.equal(e.mouseDown(93).status,'INPUT_DISPATCHED');
 assert.equal(e.mouseDown(dest).status,'INPUT_DISPATCHED');
 let t=0;while(boot.grid.motion&&t++<160){latest=e.step();if(latest.status==='BLOCKED')break;}
 assert(t<160);if(latest?.status==='BLOCKED')throw Error(JSON.stringify(latest));
}
assert(moves<18);assert.equal(bridge.opened,true);
const adapter176=new w.GundamDirectorSourcePortsCP176.OriginalHandlerBridge176(e,bridge,{random3:()=>2}).register();assert.equal(bridge.committed,false);
assert.equal(e.frame,90);let states=[90],result;
for(let k=0;k<50;k++){
 result=e.step();if(result.status==='BLOCKED')break;
 states.push(e.frame);
 if(e.frame>=116)break;
}
console.log(JSON.stringify({checkpoint:184,sourceFixtureOnly:false,sourceCandidateUncertified:true,seen:states,
 result,strobe:transition.stageCast.audit(),battleInit:battleInit.audit(),
 pendingCombat:bridge.opened&&!bridge.committed,sourceDamageApplied:bridge.committed},null,2));
assert.equal(transition.gStobeN,2,'Source frames103/104 should generate exactly 2 cast slots');
assert.equal(transition.cp184Compositor.snapshots.length,2,'Two source candidate captures must be produced');
assert.equal(transition.cp184Compositor.snapshots[0].mode,'showAll');
assert.equal(transition.cp184Compositor.snapshots[1].mode,'showAll');
assert.equal(transition.cp184Compositor.audit().nativeDirectorStagePictureCertified,false);
assert.deepEqual([...transition.stageCast.slots.keys()],[1,2]);
assert.equal(battleInit.results.length,1,'Original frame105 BATTLEINIT.new should run once');
assert.equal(battleInit.results[0].player,93);
assert.equal(battleInit.results[0].bot,99);
assert.equal(battleInit.results[0].pilot,'TROWA');
assert.equal(battleInit.results[0].enemy,'BATTLEDOLL 2 BIG');
assert.equal(bridge.committed,false,'No damage from source picture capture');
assert.equal(e.frame,114);
assert.equal(result.code,'ORIGINAL_LINGO_HANDLER_UNPORTABLE_OR_UNIMPLEMENTED');
assert.equal(result.kind,'BehaviorScript');
assert.equal(result.id,8);
assert(adapter176.calls.some(x=>x.type==='ORIGINAL_WEAPON_SCORE_NEW'));
console.log('CP176 PREVIOUS ORIGINAL HANDLER REUSE AT FRAME',e.frame,'BLOCK',result.code,'SCRIPT',result.id,'CALLS',adapter176.calls.length);
console.log('PASS CP184 reuse: original CP176 WeaponSelecterScript.new runs once; exact next unported source is WeaponInit.new (BehaviorScript 8).');
