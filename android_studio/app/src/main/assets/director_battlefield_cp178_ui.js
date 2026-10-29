/* CP178 — completely opt-in native-score event research, original source.
 * Explicit slot and random values are research INPUTS, not extracted device
 * hit tests, RNG recordings, verified timing or native bitmap drawing. */
(function(root){'use strict';if(!root.document)return;
const $=id=>root.document.getElementById(id),out=$('cp178Trace');if(!out)return;
let e=null,boot=null,field=null;
function report(label,result){const state={label,result,frame:e?.frame??null,
 originalScoreActiveSpriteBehaviors:e?.inspectActive().length??0,
 originalSourceState:boot?.audit()??null,
 currentSourceStage:field?.audit()??null,
 currentSelectedGundam:boot?.globals?.gSelGundam??null,
 pendingSourceMotion:boot?.grid?.motion??null,
 recentBattlefieldSourceEvents:field?.calls.slice(-8)??[],
 currentMissingFidelity:e?.halted??null};out.textContent=JSON.stringify(state,null,2);}
function action(label,fn){try{report(label,fn());}catch(err){out.textContent='SOURCE_RESEARCH_REFUSED: '+String(err.stack||err);}}
$('cp178Boot').addEventListener('click',()=>action('Source movie boot and EXPLICIT grid jump',()=>{
 const w=root,corrected=w.GundamCP177GuardBindingFix.correctOriginalBindings177(w.SOURCE_BEHAVIORS85);
 e=new w.GundamDirector7RuntimeCP175.Director7EventRuntime175({score:w.SOURCE_84,bindings:corrected.bindings,
  catalog:w.GundamDirector7SourceCatalogCP175,scoreActions:w.GundamCP175OriginalScoreActions,
  frameScriptEvidence:w.GundamCP175FrameEvidence,startFrame:1});
 const rng=Number($('cp178Draw').value);
 boot=new w.GundamDirectorMovieBootstrapCP177.DirectorMovieBootstrap177(e,
  {runMode:'Standalone',random7:Number.isInteger(rng)&&rng>=1&&rng<=7?()=>rng:null}).register();
 field=new w.GundamBattlefieldCP178.OriginalBattlefield178(e,boot,{soundBusy2:()=>Number($('cp178Busy').value)}).register();
 const start=e.start();if(start.status!=='STARTED')throw Error(JSON.stringify(start));
 const goto=e.go('gridplay');if(goto.status!=='GO_QUEUED')throw Error(JSON.stringify(goto));
 const arrival=e.step();if(arrival.status!=='GO_APPLIED'||e.frame!==89)throw Error(JSON.stringify(arrival));
 field.setPointerFromVerifiedSlot(null,'EXPLICIT_POINTER_OUTSIDE');
 return {start,arrival,notice:'EXPLICIT RESEARCH JUMP FROM FRAME 1 TO 89 — MENU ROUTE NOT RECONSTRUCTED'};
}));
$('cp178Step').addEventListener('click',()=>action('One Director frame89 exitFrame and source sendAllSprites tick',()=>{
 if(!e)throw Error('Boot source experiment first');return e.step();
}));
$('cp178Select').addEventListener('click',()=>action('GundamScript.mouseDown via original channel',()=>{
 if(!e?.started||!boot?.initialized)throw Error('Execute one native-score tick first');
 return e.mouseDown(Number($('cp178Unit').value));
}));
$('cp178Pointer').addEventListener('click',()=>action('Explicit original grid channel under pointer; native pixels NOT tested',()=>{
 if(!field)throw Error('Boot first');const slot=$('cp178Channel').value;
 return field.setPointerFromVerifiedSlot(slot===''?null:Number(slot),slot===''?'EXPLICIT_POINTER_OUTSIDE':'EXPLICIT_NATIVE_EVENT_SLOT');
}));
$('cp178GridClick').addEventListener('click',()=>action('Source GridScript.mouseDown on explicit original channel',()=>{
 if(!e?.started||!boot?.initialized)throw Error('Start original grid source first');
 return e.mouseDown(Number($('cp178Channel').value));
}));
})(typeof window!=='undefined'?window:globalThis);
