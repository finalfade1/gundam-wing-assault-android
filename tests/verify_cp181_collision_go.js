'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.join(__dirname,'../android_studio/app/src/main/assets');
let checks=0;
function test(label,fn){try{fn();checks++;console.log('PASS',label);}catch(e){console.error('FAIL',label);throw e;}}
function fixture({draw=3,guardDraw=null}={}){
 const ctx=vm.createContext({window:{},console});
 for(const f of ['data.js','behavior85_data.js','compiled_source_cp167.js','strategy86_data.js',
  'grid86.js','ai87.js','battle85_data.js','battle85.js',
  'combat_rules_cp168.js','original_combat_cp168.js','original_event_binding_cp169.js',
  'source_encounter_bridge_cp170.js','source_handler_catalog_cp175.js','source_score_actions_cp175.js',
  'source_frame_evidence_cp175.js','director7_event_runtime_cp175.js',
  'original_guard_binding_evidence_cp177.js','source_binding_correction_cp177.js',
  'director_movie_bootstrap_cp177.js','native_cast_evidence_cp178.js',
  'director_battlefield_cp178.js','director_battlefield_cp179.js','director_guard_reentrancy_cp180.js','director_navigation_cp181.js','source_transition_cp181.js'])
  vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
 const w=ctx.window,binding=w.GundamCP177GuardBindingFix.correctOriginalBindings177(w.SOURCE_BEHAVIORS85).bindings;
 const e=new w.GundamDirectorNavigationCP181.DirectorNavigation181({score:w.SOURCE_84,
  bindings:binding,catalog:w.GundamDirector7SourceCatalogCP175,startFrame:1,
  scoreActions:w.GundamCP175OriginalScoreActions,frameScriptEvidence:w.GundamCP175FrameEvidence});
 const boot=new w.GundamDirectorMovieBootstrapCP177.DirectorMovieBootstrap177(e,
  {runMode:'Standalone',random7:()=>draw}).register();
 const transition=new w.GundamSourceTransitionCP181.SourceTransition181(e).register();
 const b=new w.GundamBattlefieldCP180.DirectorGuardReentrancy180(e,boot,
  {soundBusy2:()=>0,guardDraw:guardDraw===null?null:()=>guardDraw}).register();
 assert.equal(e.start().status,'STARTED');assert.equal(e.go('gridplay').status,'GO_QUEUED');
 assert.equal(e.step().status,'GO_APPLIED');b.setPointerFromVerifiedSlot(null,'EXPLICIT_POINTER_OUTSIDE');
 assert.equal(e.step().status,'GO_APPLIED');assert.equal(e.frame,89);
 return {e,boot,b,w,transition};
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


const scenario=fixture({draw:1,guardDraw:1}),{boot,e,b,w}=scenario;
const c=new w.OriginalCombatCP168.OriginalCombat168(w.SOURCE_BATTLE85,w.WING_COMBAT_RULES_CP168,w.SourceBattle85);
const br=new w.GundamSourceEncounterCP170.SourceEncounterBridge170(boot.grid,c,w.SOURCE_84,w.SOURCE_BEHAVIORS85);
b.armCombatBridge(br);
assert.equal(b.audit().CP170BattleBridgeArmed,true);checks++;
let terminal=null,moves=0;
for(;moves<18&&!e.halted&&!boot.grid.encounter;moves++){
 assert.equal(e.frame,89,'Unverified original navigation occurred early');
 assert.equal(boot.grid.turn,1,'Expected original player turn');
 const unit=93;
 const choices=boot.grid.possible(unit).filter(c=>b.stage.get(c).member!==18);
 const dest=[35,36,37,38].find(c=>choices.includes(c))??choices[0];
 assert(Number.isInteger(dest));
 assert.equal(e.mouseDown(unit).status,'INPUT_DISPATCHED');
 assert.equal(e.mouseDown(dest).status,'INPUT_DISPATCHED');
 let t=0;
 while(boot.grid.motion&&t++<160){terminal=e.step();if(terminal.status==='BLOCKED')break;}
 assert(t<160,'Native source event tick hung');
 if(terminal?.status==='BLOCKED')break;
}
assert(moves<18,'Source strategy did not reach native collision in bounded seed');checks++;
assert.equal(b.nativeBattleHandoffs.length,1,'Original native collision should open CP170 once');checks++;
const native=b.nativeBattleHandoffs[0];
assert.equal(native.sourceDamageApplied,false);
assert.equal(native.originalScoreNavigationQueued,true);
assert.equal(br.opened,true);assert.equal(br.committed,false);
assert.equal(br.baseline.encounter.player,native.player);assert.equal(br.baseline.encounter.bot,native.bot);
assert.equal(br.combat.phase,'WEAPON');
assert.equal(boot.grid.encounter.player,native.player);assert.equal(boot.grid.encounter.bot,native.bot);
checks++;
const armor=JSON.stringify(boot.grid.armor),seq=c.sequence;
assert.equal(JSON.stringify(boot.grid.armor),armor);
assert.equal(e.halted,null,'CP181 research runtime should capture and model suspended caller');
assert.equal(e.pendingGo?.to,90);
assert.equal(e.frame,90,'Native queued frame90 already entered after collision');
assert.equal(e.frozenContinuation,null);
assert.equal(e.continuationHistory.length,1);
assert.equal(e.continuationHistory[0].original_frame,89);
assert([93,99].includes(e.continuationHistory[0].nested_sprite));
assert.equal(e.pendingGo?.to,90,'Suspended LoopOop terminal go resumes at frame90');
checks++;
const hold=e.step();assert.equal(hold.status,'GO_APPLIED',JSON.stringify(hold));
assert.equal(e.frame,90);
assert.equal(e.pendingGo,null);
let next=null,firstBlocked=null,seen=[e.frame];
for(let i=0;i<40;i++){
 next=e.step();if(next.status==='BLOCKED'){firstBlocked=next;break;}seen.push(e.frame);
 if(e.frame>=114)break;
}
assert.equal(firstBlocked?.code,'ORIGINAL_STAGE_PICTURE_AND_STROBES_CAST_UNAVAILABLE');
assert.equal(e.frame,103);
assert.equal(scenario.transition.gStobeN,0);
assert.equal(scenario.transition.calls.length,2);
assert.equal(firstBlocked?.code,'ORIGINAL_STAGE_PICTURE_AND_STROBES_CAST_UNAVAILABLE');
assert.equal(e.frame,103);
assert.equal(scenario.transition.gStobeN,0);
assert.equal(scenario.transition.calls.length,2);
assert.equal(br.combat.phase,'WEAPON');
assert.equal(br.committed,false);
assert.equal(JSON.stringify(boot.grid.armor),armor);
assert.equal(c.sequence,seq);
checks++;
console.log(JSON.stringify({checkpoint:181,checks,passed:true,authenticGridSourceCollision:true,
  cp170OpenedExactlyOnce:true,sourceBattleFramesReached:seen.includes(114),
  modeledSuspendedGo:true,firstBlocked:firstBlocked?.code||null,seenFrames:seen,
  reachedAfter: moves+1,actors:{player:native.player,bot:native.bot},
  noDuplicateDamage:true, originalRuntimeDirector7Certified:false},null,2));
