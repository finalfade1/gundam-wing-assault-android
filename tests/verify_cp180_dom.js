'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assets=path.join(__dirname,'../android_studio/app/src/main/assets');
const html=fs.readFileSync(path.join(assets,'index.html'),'utf8');
const ids=['cp180Draw','cp180Unit','cp180Dest','cp180Boot','cp180GuardSetup','cp180Select','cp180Move','cp180Run','cp180Trace'];
for(const id of ids)assert(html.includes('id="'+id+'"'),'Missing CP180 UI element '+id);
for(const name of ['director_guard_reentrancy_cp180.js','director_guard_reentrancy_cp180_ui.js'])
 assert(html.includes('src="'+name+'"'),'Missing source module '+name);
const elements={};for(const id of ids)elements[id]={value:'',textContent:'',listeners:{},addEventListener(k,fn){this.listeners[k]=fn;}};
elements.cp180Draw.value='3';elements.cp180Unit.value='91';elements.cp180Dest.value='13';
const w={document:{getElementById:id=>elements[id]??null}},ctx=vm.createContext({window:w,console});
for(const name of ['data.js','behavior85_data.js','compiled_source_cp167.js','battle85_data.js','battle85.js',
 'combat_rules_cp168.js','original_combat_cp168.js','original_event_binding_cp169.js','source_encounter_bridge_cp170.js',
 'strategy86_data.js','grid86.js','ai87.js','source_handler_catalog_cp175.js',
 'source_score_actions_cp175.js','source_frame_evidence_cp175.js','director7_event_runtime_cp175.js',
 'original_guard_binding_evidence_cp177.js','source_binding_correction_cp177.js','director_movie_bootstrap_cp177.js',
 'native_cast_evidence_cp178.js','director_battlefield_cp178.js','director_battlefield_cp179.js',
 'director_guard_reentrancy_cp180.js','director_guard_reentrancy_cp180_ui.js'])
 vm.runInContext(fs.readFileSync(path.join(assets,name),'utf8'),ctx,{filename:name});
function click(id){assert.equal(typeof elements[id].listeners.click,'function');elements[id].listeners.click();
 const v=elements.cp180Trace.textContent;
 assert(!v.startsWith('SOURCE_BOUNDARY'),v);
 return JSON.parse(v);
}
let a=click('cp180Boot');assert.equal(a.frame,89);assert.equal(a.nativeSpriteBindingsActive,90);
assert.equal(a.originalCombatBridgeStatus.phase,'IDLE');
a=click('cp180GuardSetup');assert.equal(a.result.guardGrid,40);assert.equal(a.modelMovement,null);
a=click('cp180Select');assert.equal(a.result.status,'INPUT_DISPATCHED');
a=click('cp180Move');assert.equal(a.result.status,'INPUT_DISPATCHED');
a=click('cp180Run');assert.equal(a.originalGuardReturnSourceCalls.length,2);
assert.equal(a.originalGuardStationBatches.length,1);assert.equal(a.collisionToCP170Handoff.length,0);
assert.equal(a.nativeDirector7ParityCertified,false);assert.equal(a.fullOriginalGamePlayable,false);
console.log(JSON.stringify({checkpoint:180,status:'PASS',sourceGuardResearchUI:true,
 originalSourceNestedCallbacks:2,AndroidDeviceTested:false}));
