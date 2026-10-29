/* CP180 opt-in source research. Do not infer actual Director graphics, hit test,
 * RNG, physical sound, event-clock or a playable Android implementation. */
(function(root){'use strict';const d=root.document;if(!d)return;
const el=id=>d.getElementById(id),out=el('cp180Trace');if(!out)return;
let e=null,boot=null,field=null,bridge=null;
function snapshot(action,result){out.textContent=JSON.stringify({action,result,frame:e?.frame??null,
 error:e?.halted||null,pendingGo:e?.pendingGo||null,
 nativeMovieInitialized:boot?.initialized??false,
 manuallyProvidedOriginalStrategy:boot?.ai?.strategy??null,
 originalMovieJumpedDirectlyTo89:true,
 nativeSpriteBindingsActive:e?.inspectActive()?.length??0,
 originalGuardReturnSourceCalls:field?.guardReturnCalls??[],
 originalGuardStationBatches:field?.guardBatches??[],
 collisionToCP170Handoff:field?.nativeBattleHandoffs??[],
 originalCombatBridgeStatus:bridge&&{opened:bridge.opened,committed:bridge.committed,
  phase:bridge.combat.phase},
 modelMovement:boot?.grid?.motion??null,
 stagePixelRendering:false,nativeDirector7ParityCertified:false,
 fullOriginalGamePlayable:false},null,2);}
function action(label,fn){try{snapshot(label,fn());}catch(err){out.textContent='SOURCE_BOUNDARY '+label+'\n'+String(err?.stack||err);}}
const draw=()=>Number(el('cp180Draw').value);
el('cp180Boot').addEventListener('click',()=>action('Original startup + EXPLICIT research jump',()=>{
 const w=root,corrected=w.GundamCP177GuardBindingFix.correctOriginalBindings177(w.SOURCE_BEHAVIORS85);
 e=new w.GundamDirector7RuntimeCP175.Director7EventRuntime175({score:w.SOURCE_84,
  bindings:corrected.bindings,catalog:w.GundamDirector7SourceCatalogCP175,startFrame:1,
  scoreActions:w.GundamCP175OriginalScoreActions,frameScriptEvidence:w.GundamCP175FrameEvidence});
 boot=new w.GundamDirectorMovieBootstrapCP177.DirectorMovieBootstrap177(e,
  {runMode:'Standalone',random7:()=>draw()}).register();
 field=new w.GundamBattlefieldCP180.DirectorGuardReentrancy180(e,boot,{soundBusy2:()=>0}).register();
 let r=e.start();if(r.status!=='STARTED')throw Error(JSON.stringify(r));
 r=e.go('gridplay');if(r.status!=='GO_QUEUED')throw Error(JSON.stringify(r));
 r=e.step();if(r.status!=='GO_APPLIED')throw Error(JSON.stringify(r));
 field.setPointerFromVerifiedSlot(null,'EXPLICIT_POINTER_OUTSIDE');
 r=e.step();if(r.status!=='GO_APPLIED')throw Error(JSON.stringify(r));
 const combat=new w.OriginalCombatCP168.OriginalCombat168(w.SOURCE_BATTLE85,
  w.WING_COMBAT_RULES_CP168,w.SourceBattle85);
 bridge=new w.GundamSourceEncounterCP170.SourceEncounterBridge170(boot.grid,combat,w.SOURCE_84,w.SOURCE_BEHAVIORS85);
 field.armCombatBridge(bridge);
 return {frame:e.frame,originalSourceObjects:e.inspectActive().length,CP170Armed:true,
  warning:'Research jump from movie start directly to source GridPlay frame 89'};
}));
el('cp180GuardSetup').addEventListener('click',()=>action('Explicit guard movement — research scenario',()=>{
 if(!boot?.initialized)throw Error('Initialize original movie first');
 if(boot.grid.turn!==1||boot.grid.motion||boot.grid.encounter)throw Error('New unaltered game required');
 // Source startmoving method drives this SOURCE-CONFORMING guard movement,
 // but forcing gTurn=-1 is an explicit research setup, not natural AI.
 boot.grid.turn=-1;boot.globals.gTurn=-1;
 const r=e.sendSprite(105,'startmoving',{dest:40});
 if(r.status!=='EXECUTED')throw Error(JSON.stringify(r));
 let n=0,x;while(boot.grid.motion&&n++<150){x=e.step();if(x.status==='BLOCKED')break;}
 return {explicitResearchTurnOverride:true,guard105From39To40:true,ticks:n,
  guardGrid:boot.grid.units[105].grid,sourceResult:x};
}));
el('cp180Select').addEventListener('click',()=>action('Original Gundam mouseDown',()=>{
 if(!boot?.initialized)throw Error('Boot research scenario first');
 return e.mouseDown(Number(el('cp180Unit').value));
}));
el('cp180Move').addEventListener('click',()=>action('Original grid channel mouseDown',()=>{
 if(!boot?.initialized)throw Error('Boot research scenario first');
 const slot=Number(el('cp180Dest').value);
 if(!Number.isInteger(slot)||slot<3||slot>78)throw Error('Grid score slot must be 3–78');
 return e.mouseDown(slot);
}));
el('cp180Run').addEventListener('click',()=>action('Advance exact source event tick calls (NOT real-time clock)',()=>{
 if(!boot?.initialized)throw Error('Boot first');
 let steps=0,r=null;for(;steps<180;steps++){
  if(e.halted||e.pendingGo&&e.pendingGo.to!==89)break;
  if(steps>0&&!boot.grid.motion&&boot.grid.turn===1)break;
  r=e.step();if(r.status==='BLOCKED')break;
 }
 return {steps,result:r,guardReturnSourceCalls:field.guardReturnCalls.length,
  CP170handoffs:field.nativeBattleHandoffs.length};
}));
})(typeof window!=='undefined'?window:globalThis);
