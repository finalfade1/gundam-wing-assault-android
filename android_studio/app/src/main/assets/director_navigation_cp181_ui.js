/* CP181 opt-in Director research panel. Not a rendered game or native replay. */
(function(root){'use strict';const d=root.document;if(!d)return;
const el=id=>d.getElementById(id),out=el('cp181Trace');if(!out)return;
let e,boot,field,bridge,transition;
function show(action,result){out.textContent=JSON.stringify({action,result,
 frame:e?.frame??null,halted:e?.halted??null,
 originalDirector7GoParityProven:false,sourceNativeSprites:e?.inspectActive()?.length??null,
 sourceNavigation:e?.getNavigationAudit()??null,
 sourceStrobeCapture:transition?.audit()??null,
 collisionHandoffs:field?.nativeBattleHandoffs??null,
 originalCombat:bridge&&{opened:bridge.opened,phase:bridge.combat.phase,committed:bridge.committed},
 currentMotion:boot?.grid?.motion??null,
 pixelHitTesting:false,nativeRNG:false,renderedGame:false,androidBuild:false},null,2);}
function run(label,callback){try{show(label,callback());}catch(ex){out.textContent='RESEARCH BOUNDARY '+label+'\n'+String(ex?.stack||ex);}}
function init(){const w=root,corrected=w.GundamCP177GuardBindingFix.correctOriginalBindings177(w.SOURCE_BEHAVIORS85);
 e=new w.GundamDirectorNavigationCP181.DirectorNavigation181({score:w.SOURCE_84,
  bindings:corrected.bindings,catalog:w.GundamDirector7SourceCatalogCP175,startFrame:1,
  scoreActions:w.GundamCP175OriginalScoreActions,frameScriptEvidence:w.GundamCP175FrameEvidence});
 boot=new w.GundamDirectorMovieBootstrapCP177.DirectorMovieBootstrap177(e,
  {runMode:'Standalone',random7:()=>Number(el('cp181Draw').value)}).register();
 transition=new w.GundamSourceTransitionCP181.SourceTransition181(e).register();
 field=new w.GundamBattlefieldCP180.DirectorGuardReentrancy180(e,boot,
  {soundBusy2:()=>0,guardDraw:()=>Number(el('cp181GuardDraw').value)}).register();
 let r=e.start();if(r.status!=='STARTED')throw Error(JSON.stringify(r));
 r=e.go('gridplay');if(r.status!=='GO_QUEUED')throw Error(JSON.stringify(r));
 r=e.step();if(r.status!=='GO_APPLIED')throw Error(JSON.stringify(r));
 field.setPointerFromVerifiedSlot(null,'EXPLICIT_POINTER_OUTSIDE');
 r=e.step();if(r.status!=='GO_APPLIED')throw Error(JSON.stringify(r));
 const combat=new w.OriginalCombatCP168.OriginalCombat168(w.SOURCE_BATTLE85,
  w.WING_COMBAT_RULES_CP168,w.SourceBattle85);
 bridge=new w.GundamSourceEncounterCP170.SourceEncounterBridge170(boot.grid,combat,w.SOURCE_84,w.SOURCE_BEHAVIORS85);
 field.armCombatBridge(bridge);
 return {sourceFrame:e.frame,originalSpriteInstances:e.inspectActive().length,
  mandatoryWarning:'Explicit jump from frame1 to 89 for research; no native clock/Director execution'};
}
el('cp181Boot').addEventListener('click',()=>run('Boot original sources with EXPLICIT jump',init));
el('cp181Select').addEventListener('click',()=>run('Source Gundam mouseDown',()=>{
 if(!boot?.initialized)throw Error('Boot original movie first');return e.mouseDown(Number(el('cp181Unit').value));}));
el('cp181Move').addEventListener('click',()=>run('Explicit source grid mouseDown',()=>{
 if(!boot?.initialized)throw Error('Boot first');const slot=Number(el('cp181Dest').value);
 if(!Number.isInteger(slot)||slot<3||slot>78)throw Error('Native source grid channel must be 3..78');
 return e.mouseDown(slot);}));
el('cp181Step').addEventListener('click',()=>run('One source-frame event tick',()=>{
 if(!boot?.initialized)throw Error('Boot first');return e.step();}));
el('cp181Run').addEventListener('click',()=>run('Run bounded ticks until player turn / source stop',()=>{
 if(!boot?.initialized)throw Error('Boot first');let steps=0,r=null;
 for(;steps<300;steps++){
  if(e.halted||e.frame>89||steps>0&&!boot.grid.motion&&boot.grid.turn===1)break;
  r=e.step();if(r.status==='BLOCKED')break;
 }
 return {steps,result:r,warning:'Only manually supplied original sprite and random inputs; no native Director timing'};}));
})(typeof window!=='undefined'?window:globalThis);
