/* Synthetic instrumentation fixture only. Never represent this as native Director 7 evidence. */
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const source=fs.readFileSync(path.join(__dirname,'..','android_studio','app','src','main','assets','wing_callback_witness202.js'),'utf8');
const sandbox={};vm.runInNewContext(source,sandbox);
const Witness=sandbox.GundamWingCallbackWitness202.CallbackWitness202;
const observer=new Witness();
const runtime={log:[
 {n:1,frame:114,kind:'CALL',script:'Scripts/BehaviorScript 15 - WeaponButtonScript.ls',handler:'mouseDown',slot:44},
 {n:2,frame:114,kind:'CONTROL_TRANSFER_APPLIED',to:115},
 {n:3,frame:115,kind:'RETURN',handler:'mouseDown',slot:44},
 {n:4,frame:130,kind:'AUTHORED_SCORE_HANDLER_CALL',name:'exitFrame',script:'Scripts/BehaviorScript 16 - AttackScript.ls'}
]};
observer.observe({runtime},'SYNTHETIC_TEST');
let events=observer.audit().observedSourceCallbacks;
assert.strictEqual(events.length,4);
assert.strictEqual(events[0].kind,'AUTHORED_HANDLER_CALL');
assert.strictEqual(events[0].name,'mouseDown');
assert.strictEqual(events[0].slot,44);
assert.strictEqual(events[2].kind,'AUTHORED_HANDLER_RETURN');
assert.strictEqual(events[3].kind,'AUTHORED_SCORE_HANDLER_CALL');
assert.strictEqual(observer.audit().historicalDirector7Certified,false);
// Observer must not mutate the source event log or emit duplicate callbacks.
observer.observe({runtime},'SYNTHETIC_TEST_REPEAT');
assert.strictEqual(observer.audit().observedSourceCallbacks.length,4);
assert.strictEqual(runtime.log[0].kind,'CALL');
console.log('PASS synthetic CP175 CALL/RETURN collection, Score call support, deduplication and origin guard');
