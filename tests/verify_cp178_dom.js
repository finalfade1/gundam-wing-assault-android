'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assets=path.join(__dirname,'../android_studio/app/src/main/assets');
const html=fs.readFileSync(path.join(assets,'index.html'),'utf8');
const ids=['cp178Draw','cp178Busy','cp178Unit','cp178Channel','cp178Boot','cp178Step','cp178Select','cp178Pointer','cp178GridClick','cp178Trace'];
for(const id of ids)assert(html.includes('id="'+id+'"'),'missing app UI '+id);
for(const name of ['native_cast_evidence_cp178.js','director_battlefield_cp178.js','director_battlefield_cp178_ui.js'])assert(html.includes('src="'+name+'"'));
const elements={};for(const id of ids)elements[id]={value:id==='cp178Channel'?'':'3',textContent:'',listeners:{},addEventListener(k,f){this.listeners[k]=f}};
const window={document:{getElementById(id){return elements[id]??null}}},ctx=vm.createContext({window,console});
const js=['data.js','behavior85_data.js','compiled_source_cp167.js','strategy86_data.js','grid86.js','ai87.js',
 'source_handler_catalog_cp175.js','source_score_actions_cp175.js','source_frame_evidence_cp175.js',
 'director7_event_runtime_cp175.js','original_guard_binding_evidence_cp177.js','source_binding_correction_cp177.js','director_movie_bootstrap_cp177.js',
 'native_cast_evidence_cp178.js','director_battlefield_cp178.js','director_battlefield_cp178_ui.js'];
for(const f of js)vm.runInContext(fs.readFileSync(path.join(assets,f),'utf8'),ctx,{filename:f});
const click=id=>{assert.equal(typeof elements[id].listeners.click,'function');elements[id].listeners.click();return JSON.parse(elements.cp178Trace.textContent)};
let x=click('cp178Boot');assert.equal(x.frame,89);assert.equal(x.originalScoreActiveSpriteBehaviors,90);
assert.match(x.result.notice,/EXPLICIT RESEARCH JUMP/);
x=click('cp178Step');assert.equal(x.result.status,'GO_APPLIED');assert.equal(x.originalSourceState.startitRun,true);
assert.equal(x.currentSourceStage.stage.stagePropertiesProjected,true);
assert.equal(x.currentSourceStage.stage.pixelsRendered,false);
elements.cp178Unit.value='91';x=click('cp178Select');assert.equal(x.result.status,'INPUT_DISPATCHED');assert.equal(x.currentSelectedGundam,91);
elements.cp178Channel.value='';x=click('cp178Pointer');assert.equal(x.result.slot,null);
x=click('cp178Step');assert.equal(x.result.status,'GO_APPLIED');
elements.cp178Channel.value='32';x=click('cp178GridClick');assert.equal(x.result.status,'INPUT_DISPATCHED');
console.log(JSON.stringify({checkpoint:178,status:'PASS',actualInterfaceHandlers:true,nativeDirectorCompatible:false,sourceScoreFull:true}));
