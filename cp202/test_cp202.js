'use strict';
const assert=require('node:assert/strict');const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process');
const R=path.resolve(__dirname,'..'),asset=path.join(R,'android_studio/app/src/main/assets');
const context={window:null};context.window=context;vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(asset,'wing_callback_witness202.js'),'utf8'),context);
const Witness=context.GundamWingCallbackWitness202.CallbackWitness202;
const w=new Witness,rt={log:[{n:1,frame:114,kind:'AUTHORED_SCORE_HANDLER_CALL',name:'exitFrame',script:'WeaponSelecterScript'},
{n:2,frame:114,kind:'AUTHORED_SCORE_HANDLER_RETURN',name:'exitFrame'},
{n:3,frame:114,kind:'SOURCE_JOURNAL_ONLY'},{n:4,frame:115,kind:'CONTROL_TRANSFER_APPLIED'}]};
w.observe({runtime:rt},'TICK');assert.equal(w.audit().observedSourceCallbacks.length,3);
w.observe({runtime:rt},'TICK');assert.equal(w.audit().observedSourceCallbacks.length,3,'no duplicate');
rt.log.push({n:5,frame:115,kind:'AUTHORED_HANDLER_CALL',name:'beginSprite'});
w.observe({runtime:rt},'SOURCE_STEP');assert.equal(w.audit().observedSourceCallbacks.length,4);
assert.equal(w.audit().historicalDirector7Certified,false);assert.equal(w.audit().nativeFlashFlagsKnown,false);
const html=fs.readFileSync(path.join(asset,'game_cp202.html'),'utf8');
assert(html.includes('wing_callback_witness202.js'));assert(html.indexOf('wing_callback_witness202.js')<html.indexOf('wing_app202.js'));
const app=fs.readFileSync(path.join(asset,'wing_app202.js'),'utf8');
assert(app.includes('callbackWitness.observe(controller.game'));assert(app.includes('callbackWitness:callbackWitness.audit()'));
assert(app.includes('GundamWingEventClock201'),'native 20 Hz preserved');assert(app.includes('GundamWingUnified197'),'CP197 return engine preserved');
const p=path.join(R,'cp202','FLSH_WORD_VARIANTS.json'),j=JSON.parse(fs.readFileSync(p));
assert.equal(j.byteIdenticalS1S2,true);assert.equal(Object.keys(j.variableOffsetsAmong200ByteRecords).length,6);
assert.equal(j.nativeScaleModeKnown,false);assert.equal(j.nativeDirectToStageKnown,false);
// No native trace means no certification: CLI comparison must fail closed.
const subprocess=cp.spawnSync('python',[path.join(R,'cp202','compare_callback_traces.py'),'/does/not/exist','/also/missing'],{encoding:'utf8'});
assert.notEqual(subprocess.status,0);
console.log('PASS CP202 witness source-port event dedup, no native parity claims, 6 variant word offsets, production HTML wiring, clock/gameplay reuse, fail-closed trace comparison');
