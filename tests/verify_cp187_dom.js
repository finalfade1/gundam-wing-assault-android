'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const base=path.join(__dirname,'../android_studio/app/src/main/assets');
const html=fs.readFileSync(path.join(base,'index.html'),'utf8');
for(const id of ['cp187NativeEvents','cp187Audit','cp187Trace'])assert(html.includes(`id="${id}"`));
for(const name of ['source_event_routing_cp187.js','source_event_routing_cp187_ui.js'])assert(html.includes(`src="${name}"`));
const listeners={},elements={cp187Audit:{addEventListener(name,cb){assert.equal(name,'click');listeners[name]=cb;}},cp187Trace:{textContent:''}};
const map={149:{script_member:11,cast_lib:2,script_file:'Scripts/BehaviorScript 11 - LoopNOOop.ls'},
 150:{script_member:20,cast_lib:2,script_file:'Scripts/BehaviorScript 20 - Showall.ls'},
 165:{script_member:18,cast_lib:2,script_file:'Scripts/BehaviorScript 18 - Back to the grid Script.ls'}};
const ctx=vm.createContext({window:{document:{getElementById:id=>elements[id]||null},
 GundamCP175OriginalScoreActions:{score_frame_actions:map}}});
for(const file of ['source_event_routing_cp187.js','source_event_routing_cp187_ui.js'])vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),ctx,{filename:file});
assert.equal(typeof listeners.click,'function');listeners.click();
const data=JSON.parse(elements.cp187Trace.textContent);assert.equal(data.adapterLoaded,true);
assert.equal(data.originalScore149.member,11);assert.equal(data.originalScore165.member,18);
assert.equal(data.nativeDirector7Parity,'unverified');assert.equal(data.gridCommit,'not performed');
console.log('PASS CP187 read-only DOM audit UI');
