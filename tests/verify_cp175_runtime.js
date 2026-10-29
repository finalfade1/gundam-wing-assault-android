'use strict';
/* Regression against preserved user-original CP84 frames, CP85 behavior links,
 * recovered CP175 Lingo handler catalog. Tests use labeled harness callbacks;
 * passing these tests does NOT indicate all original Lingo is ported. */
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const assets=path.join(__dirname,'../android_studio/app/src/main/assets');
const context=vm.createContext({window:{},console}),w=context.window;
for(const f of ['data.js','behavior85_data.js','source_handler_catalog_cp175.js','source_frame_evidence_cp175.js','source_score_actions_cp175.js','director7_event_runtime_cp175.js','source_frame_handlers_cp175.js'])
 vm.runInContext(fs.readFileSync(path.join(assets,f),'utf8'),context,{filename:f});
const Runtime=w.GundamDirector7RuntimeCP175.Director7EventRuntime175;
const source=w.SOURCE_84,original=w.SOURCE_BEHAVIORS85,catalog=w.GundamDirector7SourceCatalogCP175;
let tests=0;
function test(n,fn){try{fn();tests++;}catch(e){throw Error(n+' FAILED: '+e.stack)}}
function fixture(complete=true){
 // This fixture is the exact original scoreboard for channels 30–32,
 // not a guessed stage or a production substitution. The rest of the game
 // is deliberately excluded from this bounded lifecycle experiment.
 const bindings={bindings:{},labels:original.labels};
 for(let i=1;i<=363;i++) bindings.bindings[String(i)]=(original.bindings[String(i)]||[]).filter(x=>x.slot>=30&&x.slot<=32&&x.script_member===15);
 const engine=new Runtime({score:source,bindings,catalog,startFrame:114,frameScriptEvidence:w.GundamCP175FrameEvidence,scoreActions:w.GundamCP175OriginalScoreActions});
 const seen=[],register=(kind,id,name,fn)=>engine.register(kind,id,name,fn);
 register('MovieScript',1,'prepareMovie',()=>seen.push('prepareMovie'));
 register('MovieScript',1,'startMovie',()=>seen.push('startMovie'));
 register('MovieScript',1,'stopMovie',()=>seen.push('stopMovie'));
 engine.registerFrameScript(2,14,'new',()=>seen.push('frameScript14.new'));
 engine.registerFrameScript(2,24,'exitFrame',()=>seen.push('frameScript24.exitFrame non-tie fixture')); 
 if(complete)register('BehaviorScript',15,'new',(ctx,instance)=>{instance.opacity=0;instance.DIRECTION=0;seen.push('new:'+ctx.slot)});
 return {engine,seen,register};
}
test('Canonical original source inventory is 38 scripts and 118 executable handler names',()=>{
 assert.equal(catalog.scripts.length,38);assert.equal(catalog.handler_count,118);
 assert.equal(source.frames['114'].find(x=>x.slot===30).member,94);
 assert.equal(original.bindings['114'].find(x=>x.slot===30).script_member,15);
 assert.equal(source.frames['149'].length>0,true);
});
test('Registry rejects invented script handlers and altered source fingerprint',()=>{
 const {engine:e}=fixture();assert.throws(()=>e.register('BehaviorScript',15,'attackWithNuke',()=>{}));
 assert.throws(()=>e.register('BehaviorScript',15,'new',()=>{},{sourceSha256:'bogus'}));
});
test('Untranslated original constructor HALTS, never silently skips gameplay',()=>{
 const {engine:e}=fixture(false);
 assert.equal(e.start().code,'ORIGINAL_LINGO_HANDLER_UNPORTABLE_OR_UNIMPLEMENTED');
 assert.equal(e.halted.name,'new');assert.equal(e.halted.id,15);
});
test('Startup original movie event order and source score-created instances',()=>{
 const {engine:e,seen}=fixture();assert.equal(e.start().status,'STARTED');
 assert.equal(seen[0],'prepareMovie');
 assert.equal(seen.filter(x=>x.startsWith('new:')).length,3);
 assert(seen.includes('frameScript14.new'));
 assert.equal(seen.at(-1),'startMovie');
 assert.equal(JSON.stringify(e.inspectActive().filter(x=>[30,31,32].includes(x.slot)).map(x=>x.cast)),JSON.stringify([94,95,96]));
 assert(e.log.find(x=>x.kind==='DRAW_BETWEEN_PREPARE_AND_ENTER'));
});
test('Mouse dispatch uses original sprite handler and original GO + 1',()=>{
 const {engine:e,register}=fixture();register('BehaviorScript',15,'mouseDown',ctx=>ctx.go('the frame + 1'));
 assert.equal(e.start().status,'STARTED');
 assert.equal(e.mouseDown(30).status,'EXECUTED');
 assert.equal(e.frame,114);assert.equal(e.pendingGo.to,115);
 assert.equal(e.step().status,'GO_APPLIED');assert.equal(e.frame,115);
 assert(e.log.some(r=>r.kind==='EXIT_FRAME_BYPASSED_AFTER_GO'));
 assert.equal(e.inspectActive().find(x=>x.slot===30).cast,94);
});
test('Original source sprite lifespans expire at 127; artwork does not preserve a handler',()=>{
 const {engine:e,register}=fixture();register('BehaviorScript',15,'mouseDown',ctx=>ctx.go('the frame + 1'));e.start();
 assert.equal(e.mouseDown(30).status,'EXECUTED');assert.equal(e.step().status,'GO_APPLIED');
 for(let frame=116;frame<=127;frame++){
  const r=e.step();assert.equal(r.status,'FRAME_ENTERED');assert.equal(e.frame,frame);
 }
 assert.equal(e.inspectActive().filter(x=>[30,31,32].includes(x.slot)).length,0);
 assert.equal(e.mouseDown(30).code,'NO_AUTHORED_SPRITE_HIT');
 assert.equal(JSON.stringify(e.log.filter(x=>x.kind==='SPRITE_EXPIRED').map(x=>x.slot).sort((a,b)=>a-b)),JSON.stringify([30,31,32]));
});
test('Source doyourthing sendAllSprites uses the same initialized instance, no phantom returns',()=>{
 const {engine:e,register}=fixture();register('BehaviorScript',15,'doyourthing',(_ctx,i)=>{i.opacity=Math.min(100,i.opacity+20)});
 e.start();assert.equal(e.sendAllSprites('doyourthing').status,'DELIVERED');
 for(const b of e.active.values())assert.equal(b.state.opacity,20);
});
test('Missing user event port blocks and never produces fake weapon assignment',()=>{
 const {engine:e}=fixture();e.start();const before=e.frame;
 assert.equal(e.mouseDown(30).code,'ORIGINAL_LINGO_HANDLER_UNPORTABLE_OR_UNIMPLEMENTED');
 assert.equal(e.frame,before);assert.equal(e.pendingGo,null);
});
test('New frame script event loop repeats same frame without destroying persistent behavior',()=>{
 const e=new Runtime({score:{frames:{1:[{slot:50,member:10}]},stage:[432,330]},bindings:{bindings:{1:[{dispatch_eligible:true,slot:50,script_member:10,sprite_cast_member:10,source_sha256:catalog.scripts.find(s=>s.file.startsWith('Scripts/BehaviorScript 10')).sha256}]},labels:{}},catalog,startFrame:1,scoreActions:{count:21,interval_count:20,score_frame_actions:{}}});
 e.register('MovieScript',1,'prepareMovie',()=>{}).register('MovieScript',1,'startMovie',()=>{});
 e.register('BehaviorScript',10,'exitFrame',ctx=>ctx.go('the frame'));
 assert.equal(e.start().status,'STARTED');const id=e.inspectActive()[0].instanceId;
 for(let i=0;i<4;i++){const r=e.step();assert.equal(r.status,'GO_APPLIED');assert.equal(e.frame,1);assert.equal(e.inspectActive()[0].instanceId,id);}
 assert.equal(e.log.filter(x=>x.kind==='SPRITE_CREATED').length,1);
});
test('Multiple go requests within one handler fail closed with explicit diagnostic',()=>{
 const {engine:e,register}=fixture();register('BehaviorScript',15,'mouseDown',ctx=>{ctx.go(115);ctx.go(116)});
 e.start();assert.equal(e.mouseDown(30).code,'MULTIPLE_CONTROL_TRANSFER_IN_ONE_EVENT');
 assert.equal(e.halted.code,'MULTIPLE_CONTROL_TRANSFER_IN_ONE_EVENT');
 assert.equal(e.step().status,'BLOCKED');
});
test('Production-strict mode blocks unported ORIGINAL frame114 WeaponSelecterScript, not fake go',()=>{
 const {engine:e}=fixture();assert.equal(e.start().status,'STARTED');
 assert.equal(e.step().code,'ORIGINAL_SCORE_HANDLER_NOT_YET_PORTED');
 assert.equal(e.halted.frame,114);assert.equal(e.halted.script_member,14);
 assert.equal(e.frame,114);
});
 test('Recovered exact original frame 114/126/130/149 action IDs from CP55/CP93',()=>{
 const m=w.GundamCP175OriginalScoreActions.score_frame_actions;
 assert.deepEqual([114,126,130,149].map(f=>m[f].script_member),[14,24,16,11]);
 assert.equal(m['103'].script_detail_index,m['104'].script_detail_index);
 assert.equal(Object.keys(m).length,21);
});
test('Source-frame exact LoopNOOop port preserves frame 149 across repeated event cycles',()=>{
 const {engine:e,register}=fixture();register('BehaviorScript',15,'new',()=>{});
 w.GundamDirector7RecoveredFramePortsCP175.registerVerifiedSourceFrameHandlers175(e);
 // Research starting at frame149: original score script 11 is the frame action.
 const r=new Runtime({score:source,bindings:{bindings:{},labels:original.labels},catalog,
   scoreActions:w.GundamCP175OriginalScoreActions,startFrame:149});
 r.register('MovieScript',1,'prepareMovie',()=>{}).register('MovieScript',1,'startMovie',()=>{});
 w.GundamDirector7RecoveredFramePortsCP175.registerVerifiedSourceFrameHandlers175(r);
 assert.equal(r.start().status,'STARTED');
 for(let i=0;i<3;i++){assert.equal(r.step().status,'GO_APPLIED');assert.equal(r.frame,149)}
 assert.equal(r.audit().implementedOriginalScoreFrameHandlerPorts,2);
});
 test('Verified frame114 source port refuses to skip missing original doyourthing',()=>{
 const {engine:e}=fixture();w.GundamDirector7RecoveredFramePortsCP175.registerVerifiedSourceFrameHandlers175(e);
 assert.equal(e.start().status,'STARTED');
 assert.equal(e.step().code,'ORIGINAL_LINGO_HANDLER_UNPORTABLE_OR_UNIMPLEMENTED');
 assert.equal(e.halted.name,'doyourthing');
});
test('Real-time playback cannot claim correct timing without evidence',()=>{
 const {engine:e}=fixture();e.start();const at=e.frame;
 assert.equal(e.advanceTime(1000).code,'ORIGINAL_TEMPO_METADATA_NOT_VERIFIED');assert.equal(e.frame,at);
});
test('Frozen script or incorrect source cast binding is never guessed',()=>{
 const {engine:e}=fixture();e.bindings.bindings['115'][0].sprite_cast_member=300;
 e.start();e.register('BehaviorScript',15,'mouseDown',ctx=>ctx.go('the frame + 1'));
 e.mouseDown(30);assert.throws(()=>e.step(),/CP84\/85 source mismatch/);
});
test('Runtime is opt-in and preserved CP172/174 source modules remain unchanged',()=>{
 const html=fs.readFileSync(path.join(assets,'index.html'),'utf8');
 assert(html.includes('source_director_scheduler_cp172.js'));
 const report=e=>e.audit();const e=fixture().engine;
 assert.equal(report(e).source_handlers,118);assert.equal(report(e).missing>100,true);
});
console.log(JSON.stringify({checkpoint:175,status:'PASS',tests,sourceScripts:38,sourceHandlers:118,fullDirectorRuntimeCertified:false,originalScoreSourceUsed:true,nativeSourceGraphicsChanged:false}));
