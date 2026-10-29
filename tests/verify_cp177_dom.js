'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.join(__dirname,'../android_studio/app/src/main/assets');
const html=fs.readFileSync(path.join(base,'index.html'),'utf8');
const required=['cp177Boot','cp177Step','cp177GridJump','cp177Audit','cp177Trace','cp177Draw'];
for(const id of required)assert(html.includes(`id="${id}"`),'CP177 UI missing '+id);
for(const s of ['original_guard_binding_evidence_cp177.js','source_binding_correction_cp177.js','director_movie_bootstrap_cp177.js','director_movie_bootstrap_cp177_ui.js'])
 assert(html.includes(`src="${s}"`),'CP177 application entry point fails to load '+s);
const elements={};for(const id of required)elements[id]={value:'3',textContent:'',handlers:{},addEventListener(type,fn){this.handlers[type]=fn;}};
const window={document:{getElementById(id){return elements[id]||null;}}},context=vm.createContext({window,console});
for(const f of ['data.js','behavior85_data.js','compiled_source_cp167.js','strategy86_data.js','grid86.js','ai87.js',
 'source_handler_catalog_cp175.js','source_score_actions_cp175.js','source_frame_evidence_cp175.js',
 'director7_event_runtime_cp175.js','source_frame_handlers_cp175.js',
 'original_guard_binding_evidence_cp177.js','source_binding_correction_cp177.js',
 'director_movie_bootstrap_cp177.js','director_movie_bootstrap_cp177_ui.js'])
 vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),context,{filename:f});
const tap=id=>{assert.equal(typeof elements[id].handlers.click,'function','No click handler: '+id);elements[id].handlers.click();return JSON.parse(elements.cp177Trace.textContent)};
let x=tap('cp177Boot');assert.equal(x.result.status,'STARTED');assert.equal(x.frame,1);
x=tap('cp177Step');assert.equal(x.result.status,'GO_APPLIED');assert.equal(x.frame,2);
x=tap('cp177Audit');assert.equal(x.correctedOriginalGuardBindings.length,3);assert.equal(x.result.original_scripts,38);
x=tap('cp177GridJump');assert.equal(x.result.status,'GO_APPLIED');assert.equal(x.frame,89);
x=tap('cp177Step');assert.equal(x.result.code,'ORIGINAL_LINGO_HANDLER_UNPORTABLE_OR_UNIMPLEMENTED');
assert.equal(x.bootstrap.startitRun,true);assert.equal(x.bootstrap.ai87Reused,true);
assert.equal(x.bootstrap.nativeDirectorClockVerified,false);
assert.equal(x.bootstrap.stageEffectsRendered,false);
console.log(JSON.stringify({checkpoint:177,status:'PASS',actualAppUIHandlersExecuted:true,nativeSourceBindingsUnfiltered:true,originalMovieStartup:true,stageEffectsRendered:false,realBrowserTested:false}));
