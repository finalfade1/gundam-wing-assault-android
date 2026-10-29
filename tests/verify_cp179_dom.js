'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assets=path.join(__dirname,'../android_studio/app/src/main/assets');
const html=fs.readFileSync(path.join(assets,'index.html'),'utf8');
const ids=['cp179Draw','cp179GuardDraw','cp179Unit','cp179Dest','cp179Boot','cp179Select','cp179Move','cp179Run','cp179Trace'];
for(const id of ids)assert(html.includes('id="'+id+'"'),'Missing CP179 UI '+id);
for(const f of ['director_battlefield_cp179.js','director_battlefield_cp179_ui.js'])assert(html.includes('src="'+f+'"'));
const el={};for(const id of ids)el[id]={value:'',textContent:'',listeners:{},addEventListener(k,f){this.listeners[k]=f}};
el.cp179Draw.value='3';el.cp179Unit.value='91';const w={document:{getElementById(id){return el[id]??null}}};
const ctx=vm.createContext({window:w,console});
for(const f of ['data.js','behavior85_data.js','compiled_source_cp167.js','strategy86_data.js','grid86.js','ai87.js',
 'source_handler_catalog_cp175.js','source_score_actions_cp175.js','source_frame_evidence_cp175.js',
 'director7_event_runtime_cp175.js','original_guard_binding_evidence_cp177.js','source_binding_correction_cp177.js',
 'director_movie_bootstrap_cp177.js','native_cast_evidence_cp178.js','director_battlefield_cp178.js',
 'director_battlefield_cp179.js','director_battlefield_cp179_ui.js'])
 vm.runInContext(fs.readFileSync(path.join(assets,f),'utf8'),ctx,{filename:f});
const click=id=>{assert.equal(typeof el[id].listeners.click,'function');el[id].listeners.click();
 const output=el.cp179Trace.textContent;
 assert(!output.startsWith('SOURCE_BOUNDARY:'),output);
 return JSON.parse(output);};
let x=click('cp179Boot');assert.equal(x.originalFrame,89);assert.equal(x.originalSpriteBehaviors,90);
assert.equal(x.originalMovieInitialized,true);assert.equal(x.playerTurn,1);
x=click('cp179Select');assert.equal(x.selectedGundam,91);
const legal=x.result.legalSourceHighlightedCells;assert(legal.length>0);
el.cp179Dest.value=String(legal[0]);x=click('cp179Move');assert.equal(x.result.status,'INPUT_DISPATCHED');
x=click('cp179Run');assert(x.originalSourceCheckGridBeforeFinalCommit>=1);
assert.equal(x.playerTurn,1);assert.equal(x.currentCP86Movement,null);assert.equal(x.originalAIRecordedDispatches.length,1);
assert.equal(x.originalCastGrid6ResolvedTo,20);
console.log(JSON.stringify({checkpoint:179,status:'PASS',simulatedUIActions:true,sourceTurnDemo:true,
 actualAndroidDisplayTested:false,originalDirectorRolloverTested:false}));
