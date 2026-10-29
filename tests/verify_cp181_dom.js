'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assets=path.join(__dirname,'../android_studio/app/src/main/assets');
const html=fs.readFileSync(path.join(assets,'index.html'),'utf8');
const ids=['cp181Draw','cp181GuardDraw','cp181Unit','cp181Dest','cp181Boot','cp181Step','cp181Select','cp181Move','cp181Run','cp181Trace'];
for(const id of ids)assert(html.includes('id="'+id+'"'),'Missing CP181 UI element '+id);
for(const name of ['director_guard_reentrancy_cp180.js','director_navigation_cp181.js','source_transition_cp181.js','director_navigation_cp181_ui.js'])
 assert(html.includes('src="'+name+'"'),'Missing source module '+name);
const elements={};for(const id of ids)elements[id]={value:'',textContent:'',listeners:{},addEventListener(k,fn){this.listeners[k]=fn;}};
elements.cp181Draw.value='3';elements.cp181GuardDraw.value='1';elements.cp181Unit.value='91';elements.cp181Dest.value='13';
const w={document:{getElementById:id=>elements[id]??null}},ctx=vm.createContext({window:w,console});
for(const name of ['data.js','behavior85_data.js','compiled_source_cp167.js','battle85_data.js','battle85.js',
 'combat_rules_cp168.js','original_combat_cp168.js','original_event_binding_cp169.js','source_encounter_bridge_cp170.js',
 'strategy86_data.js','grid86.js','ai87.js','source_handler_catalog_cp175.js',
 'source_score_actions_cp175.js','source_frame_evidence_cp175.js','director7_event_runtime_cp175.js',
 'original_guard_binding_evidence_cp177.js','source_binding_correction_cp177.js','director_movie_bootstrap_cp177.js',
 'native_cast_evidence_cp178.js','director_battlefield_cp178.js','director_battlefield_cp179.js',
 'director_guard_reentrancy_cp180.js','director_navigation_cp181.js','source_transition_cp181.js','director_navigation_cp181_ui.js'])
 vm.runInContext(fs.readFileSync(path.join(assets,name),'utf8'),ctx,{filename:name});
function click(id){assert.equal(typeof elements[id].listeners.click,'function');elements[id].listeners.click();
 const v=elements.cp181Trace.textContent;
 assert(!v.startsWith('SOURCE_BOUNDARY'),v);
 return JSON.parse(v);
}
let a=click('cp181Boot');assert.equal(a.frame,89);assert.equal(a.sourceNativeSprites,90);
assert.equal(a.originalCombat.phase,'IDLE');
a=click('cp181Select');assert.equal(a.result.status,'INPUT_DISPATCHED');
a=click('cp181Move');assert.equal(a.result.status,'INPUT_DISPATCHED');
a=click('cp181Step');assert(['GO_APPLIED','FRAME_ENTERED'].includes(a.result.status));
a=click('cp181Run');assert.equal(a.originalDirector7GoParityProven,false);
assert.equal(a.pixelHitTesting,false);assert.equal(a.renderedGame,false);
console.log(JSON.stringify({checkpoint:181,status:'PASS',sourceNavigationResearchUI:true,
 originalSourceInputAndMotion:true,AndroidDeviceTested:false}));
