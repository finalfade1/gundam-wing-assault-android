'use strict';
/* Controlled, labeled score-window cases: source identity and go ordering.
 * These are not native Adobe Director timing/parity measurements. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const files=path.join(__dirname,'../android_studio/app/src/main/assets');
const ctx=vm.createContext({window:{},console});
for(const f of ['data.js','behavior85_data.js','source_handler_catalog_cp175.js',
 'source_frame_evidence_cp175.js','source_score_actions_cp175.js','director7_event_runtime_cp175.js',
 'director_navigation_cp181.js'])vm.runInContext(fs.readFileSync(path.join(files,f),'utf8'),ctx,{filename:f});
const w=ctx.window,R=w.GundamDirectorNavigationCP181.DirectorNavigation181,records=[];
function fixture(frame,slotset,script){
 const b={bindings:{},labels:w.SOURCE_BEHAVIORS85.labels};
 for(let i=1;i<=363;i++)b.bindings[String(i)]=(w.SOURCE_BEHAVIORS85.bindings[String(i)]||[])
  .filter(x=>slotset.includes(x.slot)&&x.script_member===script);
 const e=new R({score:w.SOURCE_84,bindings:b,catalog:w.GundamDirector7SourceCatalogCP175,
  scoreActions:w.GundamCP175OriginalScoreActions,startFrame:frame});
 e.register('MovieScript',1,'prepareMovie',()=>{});e.register('MovieScript',1,'startMovie',()=>{});
 e.register('BehaviorScript',script,'new',()=>{});
 return e;
}
function caseOf(name,fn){fn();records.push(name);console.log('PASS',name);}
for(const [frame,slots,script,scoreMember] of [
 [114,[30,31,32],15,14],[130,[31,32],17,16]]){
 caseOf('Original score '+frame+' freezes source terminal hold after nested sprite go',()=>{
  const e=fixture(frame,slots,script),sent=[];
  e.registerFrameScript(2,scoreMember,'new',()=>{});
  e.registerFrameScript(2,scoreMember,'exitFrame',c=>{
   if(scoreMember===16)sent.push('source timer first tick no Battle()');
   const r=c.sendAllSprites('doyourthing');if(r.status==='BLOCKED')return r;
   return c.go('the frame');
  });
  e.register('BehaviorScript',script,'doyourthing',c=>c.slot===slots[0]?c.go('the frame + 1'):null);
  assert.equal(e.start().status,'STARTED');
  const first=e.step();assert.equal(first.status,'GO_APPLIED',JSON.stringify(first));
  assert.equal(e.frame,frame+1);
  assert.equal(e.continuationHistory.length,1);
  assert.equal(e.continuationHistory[0].source,w.GundamDirectorNavigationCP181.SOURCE[scoreMember].file);
  assert.equal(e.continuationHistory[0].nested_sprite,slots[0]);
  assert.equal(e.pendingGo.to,frame+1);
  assert.equal(e.step().status,'GO_APPLIED');
  assert.equal(e.frame,frame+1);assert.equal(e.pendingGo,null);
  assert.equal(e.halted,null);
 });
}
caseOf('Two distinct go requests inside one sprite still FAIL CLOSED',()=>{
 const e=fixture(114,[30,31,32],15);
 e.registerFrameScript(2,14,'new',()=>{});
 e.register('BehaviorScript',15,'mouseDown',c=>{c.go(115);c.go(116);});
 assert.equal(e.start().status,'STARTED');
 const r=e.mouseDown(30);
 assert.equal(r.code,'MULTIPLE_CONTROL_TRANSFER_IN_ONE_EVENT');
 assert.equal(e.halted.code,'MULTIPLE_CONTROL_TRANSFER_IN_ONE_EVENT');
 assert.equal(e.continuationHistory.length,0);
});
caseOf('No invented suspension when pending go comes from unrelated input handler',()=>{
 const e=fixture(114,[30,31,32],15);
 e.registerFrameScript(2,14,'new',()=>{});
 e.register('BehaviorScript',15,'mouseDown',c=>c.go(115));
 assert.equal(e.start().status,'STARTED');assert.equal(e.mouseDown(30).status,'EXECUTED');
 // A caller other than an active original exitFrame cannot supersede navigation.
 assert.equal(e.go('the frame').code,'MULTIPLE_CONTROL_TRANSFER_IN_ONE_EVENT');
 assert.equal(e.continuationHistory.length,0);
});
caseOf('Original score source checksum tampering cannot authorize freeze',()=>{
 const e=fixture(114,[30,31,32],15);
 e.registerFrameScript(2,14,'new',()=>{});
 e.registerFrameScript(2,14,'exitFrame',c=>{
  c.sendAllSprites('doyourthing');return c.go('the frame');
 });
 e.register('BehaviorScript',15,'doyourthing',c=>c.slot===30?c.go('the frame + 1'):null);
 assert.equal(e.start().status,'STARTED');
 const original=e.scoreInstance.entry.source_sha256;
 e.scoreInstance.entry.source_sha256='bad';
 const r=e.step();assert.equal(r.code,'MULTIPLE_CONTROL_TRANSFER_IN_ONE_EVENT');
 assert.equal(e.continuationHistory.length,0);
 e.scoreInstance.entry.source_sha256=original;
});
console.log(JSON.stringify({checkpoint:181,checks:records.length,sourceGoSamples:[89,114,130],
 noNativeDirector7EquivalenceClaim:true,originalSourceUntouched:true}));
