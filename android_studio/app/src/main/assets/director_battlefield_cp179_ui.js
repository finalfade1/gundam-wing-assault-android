/* CP179 opt-in ORIGINAL SCORE research: manual slots/RNG only, no pixel/clock
 * parity claim. A contiguous PLAYER -> BOT -> PLAYER turn is tested here. */
(function(root){'use strict';if(!root.document)return;
const $=id=>root.document.getElementById(id),out=$('cp179Trace');if(!out)return;
let e=null,boot=null,field=null;
function snapshot(label,result){const facts={label,result,originalFrame:e?.frame,
 halted:e?.halted||null,pendingNavigation:e?.pendingGo||null,
 originalMovieInitialized:boot?.initialized??false,
 playerTurn:boot?.globals?.gTurn??null,
 aiStrategyCycle:boot?.globals?.gStratCycle??null,
 selectedGundam:boot?.globals?.gSelGundam??null,
 originalCastGrid6ResolvedTo:field?.audit().grid6Chosen??null,
 originalSourceCheckGridBeforeFinalCommit:field?.preFinalDispatches.length??0,
 originalAIRecordedDispatches:field?.aiDispatches.slice(-4)??[],
 currentCP86Movement:boot?.grid?.motion||null,
 originalSpriteBehaviors:e?.inspectActive().length||0,
 thisIsResearchNotOriginalDirectorParity:true};out.textContent=JSON.stringify(facts,null,2);}
function action(label,fn){try{snapshot(label,fn());}catch(err){out.textContent='SOURCE_BOUNDARY: '+String(err?.stack||err);}}
$('cp179Boot').addEventListener('click',()=>action('Boot original movie; explicit research jump to GridPlay frame89',()=>{
 const w=root,corrected=w.GundamCP177GuardBindingFix.correctOriginalBindings177(w.SOURCE_BEHAVIORS85);
 e=new w.GundamDirector7RuntimeCP175.Director7EventRuntime175({score:w.SOURCE_84,
  bindings:corrected.bindings,catalog:w.GundamDirector7SourceCatalogCP175,
  scoreActions:w.GundamCP175OriginalScoreActions,frameScriptEvidence:w.GundamCP175FrameEvidence,startFrame:1});
 const n=Number($('cp179Draw').value);
 boot=new w.GundamDirectorMovieBootstrapCP177.DirectorMovieBootstrap177(e,
  {runMode:'Standalone',random7:Number.isInteger(n)&&n>=1&&n<=7?()=>n:null}).register();
 const explicitGuard=()=>Number($('cp179GuardDraw').value);
 field=new w.GundamBattlefieldCP179.OriginalBattlefield179(e,boot,
  {soundBusy2:()=>0,guardDraw:$('cp179GuardDraw').value?explicitGuard:null}).register();
 let r=e.start();if(r.status!=='STARTED')throw Error(JSON.stringify(r));
 r=e.go('gridplay');if(r.status!=='GO_QUEUED')throw Error(JSON.stringify(r));
 r=e.step();if(r.status!=='GO_APPLIED'||e.frame!==89)throw Error(JSON.stringify(r));
 field.setPointerFromVerifiedSlot(null,'EXPLICIT_POINTER_OUTSIDE');
 r=e.step();if(r.status!=='GO_APPLIED')throw Error(JSON.stringify(r));
 return {frame:89,initialized:boot.initialized,sourceBoundSprites:e.inspectActive().length,
  warning:'Research frame jump, not verified original menu progression'};
}));
$('cp179Select').addEventListener('click',()=>action('Execute original GundamScript.mouseDown',()=>{
 if(!e?.started||!boot?.initialized)throw Error('Boot experiment first');
 const slot=Number($('cp179Unit').value);const r=e.mouseDown(slot);
 return {result:r,legalSourceHighlightedCells:field.stage.events.filter(x=>x.op==='sprite.member'&&x.member===19).map(x=>x.slot)};
}));
$('cp179Move').addEventListener('click',()=>action('Execute original GridScript.mouseDown on explicit channel',()=>{
 if(!e?.started||!boot?.initialized)throw Error('Boot and select a Gundam first');
 const slot=Number($('cp179Dest').value);if(!Number.isInteger(slot)||slot<3||slot>78)throw Error('Original destination must be 3..78');
 return e.mouseDown(slot);
}));
$('cp179Run').addEventListener('click',()=>action('Advance bounded original frame89 event ticks until player-ready / battle / source boundary',()=>{
 if(!boot?.initialized)throw Error('Boot first');
 let r=null,count=0;
 while(count<240){if(e.halted||(e.pendingGo&&e.pendingGo.to!==89))break;
  if(count>0&&!boot.grid.motion&&boot.globals.gTurn===1)break;
  r=e.step();count++;if(r.status==='BLOCKED')break;
 }
 return {ticks:count,result:r,playerTurnReestablished:!!(count&&boot.globals.gTurn===1&&!boot.grid.motion),
  originalCombatStillSeparate:!!e.pendingGo&&e.pendingGo.to!==89};
}));
})(typeof window!=='undefined'?window:globalThis);
