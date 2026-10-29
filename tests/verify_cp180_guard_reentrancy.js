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
  'director_battlefield_cp178.js','director_battlefield_cp179.js','director_guard_reentrancy_cp180.js'])
  vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
 const w=ctx.window,binding=w.GundamCP177GuardBindingFix.correctOriginalBindings177(w.SOURCE_BEHAVIORS85).bindings;
 const e=new w.GundamDirector7RuntimeCP175.Director7EventRuntime175({score:w.SOURCE_84,
  bindings:binding,catalog:w.GundamDirector7SourceCatalogCP175,startFrame:1,
  scoreActions:w.GundamCP175OriginalScoreActions,frameScriptEvidence:w.GundamCP175FrameEvidence});
 const boot=new w.GundamDirectorMovieBootstrapCP177.DirectorMovieBootstrap177(e,
  {runMode:'Standalone',random7:()=>draw}).register();
 const b=new w.GundamBattlefieldCP180.DirectorGuardReentrancy180(e,boot,
  {soundBusy2:()=>0,guardDraw:guardDraw===null?null:()=>guardDraw}).register();
 assert.equal(e.start().status,'STARTED');assert.equal(e.go('gridplay').status,'GO_QUEUED');
 assert.equal(e.step().status,'GO_APPLIED');b.setPointerFromVerifiedSlot(null,'EXPLICIT_POINTER_OUTSIDE');
 assert.equal(e.step().status,'GO_APPLIED');assert.equal(e.frame,89);
 return {e,boot,b,w};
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
test('original source catalog includes the two MovieScript callbacks and nested GuardBot BackToSpot',()=>{
 const f=fixture();
 for(const [kind,id,name] of [['MovieScript',1,'GuardStation'],['MovieScript',1,'ReturnGuards'],['BehaviorScript',30,'BackToSpot']]){
  const s=f.e.catalog.scripts.find(s=>s.kind===kind&&s.member===id&&s.file.startsWith('Scripts/'));
  assert(s?.handlers.includes(name));
 }
 assert.equal(f.e.frame,89);assert.equal(f.e.inspectActive().length,90);
});
test('return-home executes TWO original ReturnGuards/BackToSpot/startmoving calls, ONE native motion',()=>{
 const f=fixture();displaceGuardWithSource(f);const p=playerMove(f);
 const {e,boot,b}=f;assert.equal(e.frame,89);
 assert.equal(b.aiDispatches.at(-1)?.kind,'RETURN_GUARD');
 assert.equal(b.guardReturnCalls.length,2);
 assert.deepEqual(Array.from(b.guardReturnCalls,c=>c.index),[1,2]);
 assert(b.guardReturnCalls.every(x=>x.sprite===105&&x.to===39));
 assert.equal(b.guardBatches.length,1);assert.equal(b.guardBatches[0].calls.length,2);
 const trace=e.getState().trace;
 assert.equal(trace.filter(x=>x.kind==='CALL'&&x.handler==='ReturnGuards').length,2);
 assert.equal(trace.filter(x=>x.kind==='CALL'&&x.handler==='BackToSpot').length,2);
 assert.equal(trace.filter(x=>x.kind==='CALL'&&x.handler==='startmoving'&&x.slot===105).length,3); // one displacement, two returns
 assert.equal(b.calls.filter(x=>x.op==='SOURCE_SECOND_STARTMOVING_REENTRANT_RESET').length,1);
 assert.equal(boot.grid.motion?.slot,105);assert.equal(boot.grid.motion?.dest,39);
 assert.equal(boot.grid.motion?.progress,1);
 assert.equal(boot.ai.pending,null);
 assert.equal(boot.ai.cycle,0,'ReturnGuards does not consume a strategy pair');
 assert.equal(b.aiDispatches.at(-1).sourceStartMovingCalls,2);
 finishMovement(f);
 assert.equal(boot.grid.units[105].grid,39);
 assert.equal(boot.grid.turn,1);assert.equal(boot.globals.gTurn,1);
 assert.equal(b.audit().nativeDirector7ReentrancyParityMeasured,false);
});
test('return guards prioritizes 105 before 104 before 106 and checks each guard from current sprite geometry',()=>{
 const f=fixture();displaceGuardWithSource(f);
 f.boot.grid.turn=-1;f.boot.globals.gTurn=-1;
 assert.equal(f.boot.ai.threatenedGuards().length,0);
 const decision=f.boot.ai.choose();assert.equal(decision.kind,'RETURN_GUARD');
 assert.equal(decision.actor,105);
 const r=f.e.movieMessage('GuardStation');assert.equal(r.status,'EXECUTED');assert.equal(r.result,1);
 assert.equal(f.b.guardReturnCalls.length,2);
 assert.equal(f.b.guardReturnCalls[0].sprite,105);
 assert.equal(f.b.guardReturnCalls[1].sprite,105);
});
test('each of three recovered guards returns home through identical two-level source nesting',()=>{
 for(const {guard,to,home} of [{guard:104,to:21,home:30},{guard:105,to:40,home:39},{guard:106,to:59,home:49}]){
  const f=fixture();displaceGuardWithSource(f,{guard,to});
  f.boot.grid.turn=-1;f.boot.globals.gTurn=-1;
  assert.equal(f.boot.ai.threatenedGuards().length,0);
  const result=f.e.movieMessage('GuardStation');
  assert.equal(result.status,'EXECUTED',JSON.stringify(result));assert.equal(result.result,1);
  assert.equal(f.b.guardReturnCalls.length,2);
  assert(f.b.guardReturnCalls.every(c=>c.sprite===guard&&c.to===home));
  assert.equal(f.boot.grid.motion?.slot,guard);
  assert.equal(f.b.calls.filter(c=>c.op==='SOURCE_SECOND_STARTMOVING_REENTRANT_RESET').length,1);
  finishMovement(f);assert.equal(f.boot.grid.units[guard].grid,home);
 }
});
test('guard home selection preserves source order 105 before 104 and defers second guard to later turn',()=>{
 const f=fixture();displaceGuardWithSource(f,{guard:105,to:40});
 displaceGuardWithSource(f,{guard:104,to:21});
 f.boot.grid.turn=-1;f.boot.globals.gTurn=-1;
 assert.equal(f.boot.ai.threatenedGuards().length,0);
 let r=f.e.movieMessage('GuardStation');assert.equal(r.status,'EXECUTED');
 assert(f.b.guardReturnCalls.every(c=>c.sprite===105));
 finishMovement(f);assert.equal(f.boot.grid.units[104].grid,21);
 f.boot.grid.turn=-1;f.boot.globals.gTurn=-1;
 r=f.e.movieMessage('GuardStation');assert.equal(r.status,'EXECUTED');
 assert(f.b.guardReturnCalls.slice(2).every(c=>c.sprite===104));
 finishMovement(f);assert.equal(f.boot.grid.units[104].grid,30);
});
test('no displaced guards invokes ReturnGuards once with zero, no motion or random consumption',()=>{
 const f=fixture();const {e,b,boot}=f;
 boot.grid.turn=-1;boot.globals.gTurn=-1;
 assert.equal(boot.ai.threatenedGuards().length,0);
 const r=e.movieMessage('GuardStation');assert.equal(r.status,'EXECUTED');assert.equal(r.result,0);
 assert.equal(b.guardBatches.at(-1).calls.length,1);
 assert.equal(b.guardReturnCalls.length,0);assert.equal(boot.grid.motion,null);
});
test('attempt to issue second startmoving outside exact nested source batch fails closed',()=>{
 const f=fixture();const {e,boot}=f;
 boot.grid.turn=-1;boot.globals.gTurn=-1;
 const first=e.sendSprite(105,'startmoving',{dest:40});assert.equal(first.status,'EXECUTED');
 assert.equal(boot.grid.motion?.slot,105);
 const second=e.sendSprite(105,'startmoving',{dest:40});
 assert.equal(second.status,'BLOCKED');assert.match(String(e.halted.error),/UNVERIFIED_CONCURRENT_OR_REENTRANT_NATIVE_BOT_MOTION/);
 assert.equal(boot.grid.motion?.slot,105);assert.equal(boot.grid.motion?.progress,0);
});
test('ReturnGuards cannot be called outside original GuardStation context',()=>{
 const f=fixture(),r=f.e.movieMessage('ReturnGuards');
 assert.equal(r.status,'BLOCKED');assert.match(r.error,/RETURN_GUARDS_WITHOUT_SOURCE_GUARDSTATION/);
});
console.log(JSON.stringify({checkpoint:180,checks,passed:true,
 sourceGuardDoubleInvocation:true,oneMotionPerReturn:true,realDirectorParityCertified:false}));
