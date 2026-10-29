'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.join(__dirname,'../android_studio/app/src/main/assets');
let checks=0;
function testcase(label,fn){try{fn();checks++;console.log('PASS '+label)}catch(e){throw new Error(label+': '+e.stack)}}
function fixture({frame=1,draw=3,runMode='Standalone',bindings=null,score=null}={}){
 const ctx=vm.createContext({window:{},console});
 const files=['data.js','behavior85_data.js','compiled_source_cp167.js','strategy86_data.js','grid86.js','ai87.js','source_handler_catalog_cp175.js','source_score_actions_cp175.js','source_frame_evidence_cp175.js','director7_event_runtime_cp175.js','original_guard_binding_evidence_cp177.js','source_binding_correction_cp177.js','director_movie_bootstrap_cp177.js'];
 for(const f of files)vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
 const w=ctx.window;const E=w.GundamDirector7RuntimeCP175.Director7EventRuntime175;
 const corrected=w.GundamCP177GuardBindingFix.correctOriginalBindings177(bindings||w.SOURCE_BEHAVIORS85);
 const e=new E({score:score||w.SOURCE_84,bindings:corrected.bindings,
   catalog:w.GundamDirector7SourceCatalogCP175,startFrame:frame,
   scoreActions:w.GundamCP175OriginalScoreActions,frameScriptEvidence:w.GundamCP175FrameEvidence});
 const boot=new w.GundamDirectorMovieBootstrapCP177.DirectorMovieBootstrap177(e,{runMode,random7:draw===null?null:()=>draw});boot.register();
 return {w,e,boot,corrected};
}
testcase('Audited native CP70 cast-library2 sprite30 disambiguation repairs exactly three inherited CP85 metadata hashes',()=>{
 const {w,corrected}=fixture();
 assert.equal(corrected.corrections.length,3);
 assert.equal(JSON.stringify(corrected.corrections.map(x=>x.slot)),JSON.stringify([104,105,106]));
 assert.equal(w.SOURCE_BEHAVIORS85.bindings['89'].find(x=>x.slot===104).source_sha256,w.GundamCP177GuardBindingEvidence.wrong_cp85_hash);
 assert.equal(corrected.bindings.bindings['89'].find(x=>x.slot===104).source_sha256,w.GundamCP177GuardBindingEvidence.verified_guard_source_hash);
 assert.equal(Object.keys(corrected.bindings.bindings).length,Object.keys(w.SOURCE_BEHAVIORS85.bindings).length);
});
testcase('Original 363 source frames, 16-unit source arrays, 7 AI tables, 20 score script intervals are intact',()=>{
 const {w,e}=fixture();
 assert.equal(Object.keys(w.SOURCE_84.frames).length,363);
 assert.equal(w.WING_LINGO_CP167.original_roster.length,16);
 assert.equal(w.WING_LINGO_CP167.original_armor.length,16);
 assert.equal(Object.keys(w.WING_LINGO_CP167.strategies).length,7);
 assert.equal(Object.keys(e.scoreActions.score_frame_actions).length,21);
 assert.equal(e.scoreActions.interval_count,20);
 assert.equal(e.scoreActions.score_frame_actions['89'].script_member,10);
});
testcase('Native recovered MovieScript prepareMovie/startMovie run from score frame1 without test stubs',()=>{
 const {e,boot}=fixture();
 assert.equal(e.start().status,'STARTED');
 assert.equal(boot.prepared,true);assert.equal(boot.started,true);
 assert.equal(boot.globals.MovieState,0);assert.equal(boot.initialized,false);
 assert.equal(boot.events[0].type,'ORIGINAL_PREPARE_MOVIE');
 assert.equal(boot.events[1].type,'ORIGINAL_START_MOVIE');
 assert(!e.log.some(x=>x.kind==='STOP_MISSING_FIDELITY'));
});
testcase('Original LoadingLoop frame1 goes to frame2; Showall frame2 emits exactly original 120 writes',()=>{
 const {e,boot}=fixture();e.start();
 assert.equal(e.step().status,'GO_APPLIED');assert.equal(e.frame,2);
 assert.equal(e.scoreInstance.entry.script_member,20);
 assert.equal(e.step().status,'FRAME_ENTERED');assert.equal(e.frame,3);
 assert.equal(boot.effects.length,120);
 assert.equal(boot.effects[0].slot,1);assert.equal(boot.effects[119].slot,120);
 assert(boot.effects.every(x=>x.execution==='RECORDED_NOT_RENDERED'));
});
testcase('Authentic frame1 loading continues to original internal score script go(47) without mocked menu script',()=>{
 const {e}=fixture();assert.equal(e.start().status,'STARTED');
 for(let steps=0;steps<30&&e.frame<11;steps++){
  const r=e.step();assert(['GO_APPLIED','FRAME_ENTERED'].includes(r.status));
 }
 assert.equal(e.frame,11);assert.equal(e.scoreInstance.entry.cast_lib,1);
 assert.equal(e.scoreInstance.entry.script_member,30);
 const r=e.step();assert.equal(r.status,'GO_APPLIED');assert.equal(e.frame,47);
 assert.equal(e.step().status,'FRAME_ENTERED');assert.equal(e.frame,48);
 assert.equal(e.inspectActive().find(x=>x.slot===9).script,13);
 const click=e.mouseUp(9);assert.equal(click.status,'EXECUTED');
 assert.equal(e.pendingGo.to,49);assert.equal(e.step().status,'GO_APPLIED');
 assert.equal(e.frame,49);
});
testcase('Unknown Shockwave Plugin streaming Xtra blocks, never pretends original bytes were downloaded',()=>{
 const {e,boot}=fixture({runMode:'Plugin'});
 const r=e.start();assert.equal(r.status,'BLOCKED');
 assert.equal(r.code,'SOURCE_HANDLER_THROW');assert.match(r.error,/EXTERNAL_SHOCKWAVE_STREAM_XTRA_REQUIRED/);
 assert.equal(boot.globals.MovieState,null);assert.equal(boot.started,false);
});
testcase('Frame89 source 90 sprite behaviors create from real unfiltered bindings and original MovieState0',()=>{
 const {e,boot}=fixture();assert.equal(e.start().status,'STARTED');
 assert.equal(e.go('gridplay').status,'GO_QUEUED');
 assert.equal(e.step().status,'GO_APPLIED');assert.equal(e.frame,89);
 assert.equal(e.inspectActive().length,90);
 assert.equal(boot.globals.MovieState,0);
 assert.equal(e.log.filter(x=>x.kind==='SPRITE_CREATED').length,90);
 assert.equal(e.log.filter(x=>x.kind==='CALL'&&x.handler==='new').length,90);
 assert.equal(e.inspectActive().find(x=>x.slot===104).script,30);
 assert.equal(e.inspectActive().find(x=>x.slot===91).script,2);
 assert.equal(boot.initialized,false);
});
testcase('Actual LoopOop frame89 invokes original startit with existing Grid86 and AI87; no hidden RNG',()=>{
 const {e,boot,w}=fixture({draw:5});e.start();e.go('gridplay');assert.equal(e.step().status,'GO_APPLIED');
 const result=e.step();
 // Unsupported original rollover/animation callbacks intentionally stop here.
 assert.equal(result.status,'BLOCKED');
 assert.equal(result.code,'ORIGINAL_LINGO_HANDLER_UNPORTABLE_OR_UNIMPLEMENTED');
 assert.equal(result.id,4);assert.equal(result.name,'doyourthing');
 assert.equal(boot.initialized,true);assert.equal(boot.globals.MovieState,1);
 assert.equal(boot.globals.gTurn,1);assert.equal(boot.globals.Botmove,1);
 assert.equal(boot.globals.gStratCycle,0);
 assert.equal(boot.globals.gGundamList.length,16);
 assert.equal(boot.globals.gGridList.length,16);
 assert.equal(boot.globals.PreBattlePos,0);assert.equal(boot.globals.BotToGoBack,0);
 assert.equal(JSON.stringify(boot.globals.PossibleL),JSON.stringify(w.WING_LINGO_CP167.possible_offsets));
 assert.equal(boot.ai.strategy,5);assert.equal(boot.grid.units[91].armor,4);
 assert.equal(JSON.stringify(boot.globals.gStratagy),JSON.stringify(w.WING_LINGO_CP167.strategies['5']));
 assert.equal(boot.grid.units[105].name,'TALLGEESE');
 assert.equal(boot.grid.units[106].name,'MOBILE DOLL JUPITER');
 assert.equal(boot.effects.filter(x=>x.op==='set_sprite_member').length,16);
 assert.equal(boot.effects.filter(x=>x.op==='set_sprite_loc').length,16);
 assert.equal(boot.effects.filter(x=>x.op==='sprite.visible'&&x.source==='MovieScript.showAll').length,120);
 assert.equal(boot.random7Source.draw,5);
 assert.equal(boot.audit().stageEffectsRendered,false);
 // Source sandbox is halted at first missing handler: never falsely advances a turn.
 assert.equal(e.frame,89);assert.equal(e.pendingGo,null);
});
testcase('Native random7 missing: blocks before MovieState or armor is initialized',()=>{
 const {e,boot}=fixture({draw:null});e.start();e.go('gridplay');e.step();
 const effectsBefore=boot.effects.length;
 const result=e.step();assert.equal(result.code,'ORIGINAL_FRAME_SCRIPT_THROW');
 assert.match(result.error,/random\(7\).*must be explicitly supplied/);
 assert.equal(boot.initialized,false);assert.equal(boot.effects.length,effectsBefore);
 assert.equal(boot.globals.MovieState,0);assert.equal(boot.ai,null);
});
testcase('Native original random7 out of range also blocks before writes',()=>{
 const {e,boot}=fixture({draw:8});e.start();e.go('gridplay');e.step();
 const effectsBefore=boot.effects.length;
 const result=e.step();assert.equal(result.code,'ORIGINAL_FRAME_SCRIPT_THROW');
 assert.equal(boot.initialized,false);assert.equal(boot.effects.length,effectsBefore);
});
testcase('Frame89 original FindGrid in the native score exactly matches reused CP86 all 16 units',()=>{
 const {boot,e}=fixture();
 const p=boot.findGrids(e.score);
 assert.equal(p.matches.length,16);assert.equal(p.effects.length,16);
 assert(p.effects.slice(0,5).every(x=>x.member==='grid5'));
 assert(p.effects.slice(5).every(x=>x.member==='grid7'));
 assert.equal(new Set(p.matches).size,16);
});
testcase('Runtime original Lingo FindGrid registered but requires precise sprite payload, not invented cursor data',()=>{
 const {e,boot}=fixture();e.start();
 const r=e.movieMessage('FindGrid',{slot:91});
 assert.equal(r.status,'EXECUTED');
 assert.equal(r.result,boot.findGrids(e.score).matches[0]);
 assert.equal(e.movieMessage('FindGrid',{slot:1}).code,'SOURCE_HANDLER_THROW');
});
testcase('Historical original sprite/new callback code never fabricates existing session reentry placement',()=>{
 const {e,boot}=fixture();e.start();e.go('gridplay');e.step();
 boot.globals.MovieState=1;
 assert.throws(()=>e.ports.get('behaviorscript:2:new')({frame:89,slot:91},{}),/INITIAL-only/);
});
testcase('CP177 uses ALL original score bindings; no CP176 filtered-frame monkeypatch in entry point',()=>{
 const html=fs.readFileSync(path.join(base,'index.html'),'utf8');
 assert(!html.includes('CP177_TEST_ONLY_FILTERED_BINDINGS'));
 const {e}=fixture();assert.equal(e._bindings(89).length,90);
});
testcase('Unsupported stopMovie external Stro bes resource explicitly fails closed',()=>{
 const {e}=fixture();e.start();const r=e.movieMessage('stopMovie');
 assert.equal(r.code,'SOURCE_HANDLER_THROW');assert.match(r.error,/EXTERNAL_STROBES_CAST_REQUIRED/);
});
console.log(JSON.stringify({checkpoint:177,status:'PASS',checks,nativeDirectorRuntimeEquivalent:false,completeGamePlayable:false,startitFromUnfilteredOriginalScore:true}));
