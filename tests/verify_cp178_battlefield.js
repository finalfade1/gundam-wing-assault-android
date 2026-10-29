'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.join(__dirname,'../android_studio/app/src/main/assets');let checks=0;
function test(name,fn){try{fn();checks++;console.log('PASS '+name);}catch(e){throw Error(name+'\n'+e.stack);}}
function fixture({draw=3,pointer=null,soundBusy2=()=>0}={}){
 const ctx=vm.createContext({window:{},console});
 for(const f of ['data.js','behavior85_data.js','compiled_source_cp167.js','strategy86_data.js','grid86.js','ai87.js',
  'source_handler_catalog_cp175.js','source_score_actions_cp175.js','source_frame_evidence_cp175.js',
  'director7_event_runtime_cp175.js','original_guard_binding_evidence_cp177.js','source_binding_correction_cp177.js',
  'director_movie_bootstrap_cp177.js','native_cast_evidence_cp178.js','director_battlefield_cp178.js'])
  vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
 const w=ctx.window,bindings=w.GundamCP177GuardBindingFix.correctOriginalBindings177(w.SOURCE_BEHAVIORS85).bindings;
 const e=new w.GundamDirector7RuntimeCP175.Director7EventRuntime175({score:w.SOURCE_84,bindings,catalog:w.GundamDirector7SourceCatalogCP175,startFrame:1,scoreActions:w.GundamCP175OriginalScoreActions,frameScriptEvidence:w.GundamCP175FrameEvidence});
 const boot=new w.GundamDirectorMovieBootstrapCP177.DirectorMovieBootstrap177(e,{runMode:'Standalone',random7:draw===null?null:()=>draw}).register();
 const grid=new w.GundamBattlefieldCP178.OriginalBattlefield178(e,boot,{soundBusy2}).register();
 const sr=e.start();if(sr.status!=='STARTED')throw Error(JSON.stringify(sr));assert.equal(e.go('gridplay').status,'GO_QUEUED');const jump=e.step();if(jump.status!=='GO_APPLIED'||e.frame!==89)throw Error('Research jump failed '+JSON.stringify(jump));grid.setPointerFromVerifiedSlot(pointer,pointer===null?'EXPLICIT_POINTER_OUTSIDE':'EXPLICIT_NATIVE_EVENT_SLOT');
 return {w,e,boot,grid};
}
test('CP75 recovered dynamic Grid2 Grid4 Grid5 Grid7 cast not in CP84 score names, original cast library 1',()=>{
 const {w}=fixture();const casts=w.GundamCP178CastEvidence.grid_members;
 assert.equal(casts['17'].name,'Grid2');assert.equal(casts['18'].name,'Grid5');
 assert.equal(casts['19'].name,'Grid4');assert.equal(casts['21'].name,'Grid7');
 assert.equal(casts['16'].cast_library,1);assert.equal(w.SOURCE_84.member_types['17'],undefined);
});
test('Native duplicate Grid6 is detected and cannot be silently resolved to member 20 instead of 32',()=>{
 const {grid}=fixture();assert.throws(()=>grid.stage.resolve('Grid6'),/AMBIGUOUS_NATIVE_MEMBER_Grid6/);
 assert.equal(grid.stage.resolve('grid4'),19);assert.equal(grid.stage.resolve('GRID7'),21);
});
test('All 90 original executable sprite behaviors survive full frame89 source LoopOop and repeat hold twice',()=>{
 const {e,boot,grid}=fixture();const original=e.inspectActive(),ids=original.map(x=>x.instanceId);
 assert.equal(original.length,90);assert.equal(e.step().status,'GO_APPLIED');
 assert.equal(e.frame,89);assert.equal(boot.initialized,true);
 assert.equal(boot.globals.gTurn,1);assert.equal(boot.globals.gGridList.length,16);
 assert.equal(grid.stage.applied,boot.effects.length);
 assert.equal(grid.stage.get(91).visible,1);
 assert.equal(grid.stage.get(boot.grid.units[91].grid).member,18);
 assert.equal(grid.stage.get(boot.grid.units[96].grid).member,21);
 assert.equal(grid.noopCount,16);
 assert.equal(e.step().status,'GO_APPLIED');assert.equal(grid.noopCount,32);
 assert.equal(e.frame,89);assert.deepEqual(e.inspectActive().map(x=>x.instanceId),ids);
 assert.equal(grid.audit().completeOriginalDirectorRuntime,false);
});
test('Missing explicit pointer provenance blocks before claiming real Director rollOver hit-testing',()=>{
 const {e,grid}=fixture();grid.pointer.known=false;
 const x=e.step();assert.equal(x.status,'BLOCKED');assert.equal(x.code,'SOURCE_HANDLER_THROW');
 assert.match(x.error,/NATIVE_ROLLOVER_STAGE_POINTER_UNOBSERVED/);
});
test('Original random(7) is never invented: missing draw blocks original startit',()=>{
 const {e,boot}=fixture({draw:null});const x=e.step();assert.equal(x.status,'BLOCKED');
 assert.equal(boot.initialized,false);assert.match(x.error,/random\(7\) outcome missing/);
});
test('Source grid idle mouseLeave on initial Grid1 does not invent graphics or audio',()=>{
 const {e,grid}=fixture();assert.equal(e.step().status,'GO_APPLIED');
 assert.equal(grid.stage.get(4).member,16);assert.equal(grid.stage.requestedSound.length,0);
 assert.equal(grid.stage.cursor,null);assert.equal(grid.stage.audit().pixelsRendered,false);
});
test('Original Gundam mouseDown selects existing CP86 unit and applies original Grid1 -> Grid4 highlights',()=>{
 const {e,grid,boot}=fixture();e.step();
 const r=e.mouseDown(91);assert.equal(r.status,'INPUT_DISPATCHED');assert.equal(boot.globals.gSelGundam,91);
 assert.equal(boot.grid.selected,91);assert(grid.stage.events.some(x=>x.op==='sprite.member'&&x.member===19));
 assert.equal(grid.stage.requestedSound.at(-1).member,'click.aif ');
});
test('Source-authored GridScript.doyourthing follows explicit hover slot, changes Grid4 to Grid2, then restores Grid4 on leave',()=>{
 const {e,grid}=fixture();e.step();e.mouseDown(91);
 const ch=grid.stage.events.find(x=>x.op==='sprite.member'&&x.member===19).slot;
 grid.setPointerFromVerifiedSlot(ch,'EXPLICIT_NATIVE_EVENT_SLOT');
 assert.equal(e.step().status,'GO_APPLIED');assert.equal(grid.stage.get(ch).member,17);
 assert.equal(grid.stage.cursor,280);assert(grid.stage.requestedSound.some(x=>x.member==='HexRoll'));
 grid.setPointerFromVerifiedSlot(null,'EXPLICIT_POINTER_OUTSIDE');
 assert.equal(e.step().status,'GO_APPLIED');assert.equal(grid.stage.get(ch).member,19);
 assert.equal(grid.stage.cursor,0);assert(grid.stage.requestedSound.some(x=>x.member==='silence'));
});
test('Native soundBusy(2) result is explicitly required when hovering Grid4 and cannot be invented',()=>{
 const {e,grid}=fixture({soundBusy2:null});e.step();e.mouseDown(91);
 const ch=grid.stage.events.find(x=>x.op==='sprite.member'&&x.member===19).slot;
 grid.setPointerFromVerifiedSlot(ch,'EXPLICIT_NATIVE_EVENT_SLOT');
 const r=e.step();assert.equal(r.code,'SOURCE_HANDLER_THROW');assert.match(r.error,/SOUNDBUSY_CHANNEL2_NATIVE_RESULT_REQUIRED/);
});
test('Source GridScript channel32 ignores click; original Grid1 and Grid5 clicks are inert while sounds are recorded',()=>{
 const {e,grid}=fixture();e.step();const before=grid.stage.requestedSound.length;
 assert.equal(e.mouseDown(32).status,'INPUT_DISPATCHED');assert.equal(grid.stage.requestedSound.length,before);
 assert.equal(e.mouseDown(3).status,'INPUT_DISPATCHED');assert.equal(grid.stage.requestedSound.length,before+2);
});
test('Source action sendSprite invokes existing CP86 startMove; subsequent original frame callbacks tick MOVEIT, no clock invented',()=>{
 const {e,boot,grid}=fixture();e.step();e.mouseDown(91);
 const target=boot.grid.possible(91).find(v=>grid.stage.get(v).member===19&&v!==32);
 assert(target,'Source original target highlight and existing CP86 legal move must intersect');
 const move=e.mouseDown(target);assert.equal(move.status,'INPUT_DISPATCHED');
 assert.equal(boot.grid.motion.dest,target);assert.equal(e.active.get(91).state.state,1);
 assert.equal(grid.stage.get(boot.globals.PreBattlePos).member,16);
 const before=boot.grid.units[91].x;
 let r=e.step();assert.equal(r.status,'GO_APPLIED');
 assert.equal(boot.grid.motion.progress,1);
 assert.notEqual(boot.grid.units[91].x,before);
 let count=1;while(boot.grid.motion&&count++<60){r=e.step();if(r.status==='BLOCKED')break;}
 assert(count<60,'Movement should reach an explicit original transition before bounded budget');
 assert.equal(e.halted?.code,'SOURCE_HANDLER_THROW');
 assert.match(e.halted.error,/AMBIGUOUS_NATIVE_MEMBER_Grid6/);
 assert.equal(e.frame,89);assert.equal(boot.grid.units[91].grid,boot.globals.PreBattlePos);
 assert.equal(boot.globals.gGridList[0],boot.globals.PreBattlePos);
 assert.equal(boot.grid.motion.dest,target); // no terminal mutation on unresolved source cast
});
test('Original GridScript mouseUp member-object numeric comparison remains blocked, not silently coerced',()=>{
 const {e,grid}=fixture();e.step();e.mouseDown(91);
 const ch=grid.stage.events.find(x=>x.op==='sprite.member'&&x.member===19).slot;
 grid.setPointerFromVerifiedSlot(ch,'EXPLICIT_NATIVE_EVENT_SLOT');e.step();
 const r=e.mouseUp(ch);assert.equal(r.status,'BLOCKED');assert.match(r.error,/GRID_MOUSEUP_MEMBER_OBJECT_NUMBER_COMPARISON_NOT_VERIFIED/);
});
test('Frame89 source not narrowed: 72 native cells, all 16 original units, 2 static props',()=>{
 const {e,grid}=fixture();assert.equal(e.inspectActive().filter(b=>b.script===4).length,72);
 assert.equal(e.inspectActive().filter(b=>[2,3,30].includes(b.script)).length,16);
 assert.equal(e.inspectActive().filter(b=>[5,6].includes(b.script)).length,2);
 assert.equal(grid.stage.layers.size,95);
});
console.log(JSON.stringify({checkpoint:178,status:'PASS',checks,fullOriginalFrame89Bindings:true,cp86Reused:true,nativeDirectorTimingVerified:false,actualAndroidPixelsVerified:false}));
