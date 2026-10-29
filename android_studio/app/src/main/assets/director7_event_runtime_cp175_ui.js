/* CP175 source event audit UI. Read-only; never claims to run historic Lingo.
 * Existing CP86-174 gameplay, rendering and audio remain untouched. */
(function(root){'use strict';
if(typeof document==='undefined')return;
const el=document.getElementById('cp175AuditEvent');const out=document.getElementById('cp175EventStatus');
if(!el||!out)return;
function audit(){
 const R=root.GundamDirector7RuntimeCP175?.Director7EventRuntime175;
 if(!R||!root.SOURCE_84||!root.SOURCE_BEHAVIORS85||!root.GundamDirector7SourceCatalogCP175||!root.GundamCP175OriginalScoreActions){
  out.textContent='Original score, behavior, or recovered source inventory not available.';return;
 }
 try{
  const r=new R({score:root.SOURCE_84,bindings:root.SOURCE_BEHAVIORS85,
   catalog:root.GundamDirector7SourceCatalogCP175,startFrame:114,
   frameScriptEvidence:root.GundamCP175FrameEvidence,
   scoreActions:root.GundamCP175OriginalScoreActions});
  root.GundamDirector7RecoveredFramePortsCP175?.registerVerifiedSourceFrameHandlers175(r);
  const a=r.audit();
  const required=(root.SOURCE_BEHAVIORS85.bindings['114']||[]).filter(x=>x.dispatch_eligible)
   .map(x=>({slot:x.slot,script:x.script_member,member:x.sprite_cast_member}));
  out.textContent=JSON.stringify({
    original_source_handlers:a.source_handlers,
    newly_registered_executable_ports:a.ported,
    not_yet_ported_in_new_D7_core:a.missing,
    original_movie_frames:Object.keys(root.SOURCE_84.frames).length,
    native_frame114_behaviors:required,
    recoveredOriginalScoreActionIntervals:a.originalScoreActionIntervals,
    mappedOriginalScoreActionFrames:a.nativeScoreFrameActionsRecovered,
    originalFrame114ScoreScript:root.GundamCP175OriginalScoreActions.score_frame_actions['114'].script_file,
    verifiedSourceBasedFrameHandlerPorts:a.implementedOriginalScoreFrameHandlerPorts,
    remainingMappedOriginalFrameHandlers:a.unimplementedOriginalScoreFrameHandlers,
    CP166_modified_ScummVM_exitFrame_correlated_with_recovered_original_scripts:a.cp166ObservedFrameActions,
    native_Adobe_Director7_equivalence_verified:false,
    note:'Event core is isolated from CP174 game; original script implementations are NOT silently substituted.'},null,2);
 }catch(e){out.textContent='Source audit blocked: '+String(e);}
}
el.addEventListener('click',audit);
})(typeof window!=='undefined'?window:globalThis);
