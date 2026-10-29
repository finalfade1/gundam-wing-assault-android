/* CP176 read-only provenance/control audit, does not create a second session. */
(function(root){'use strict';if(!root.document)return;
const btn=root.document.getElementById('cp176InspectPorts'),out=root.document.getElementById('cp176PortStatus');
if(!btn||!out)return;
btn.addEventListener('click',()=>{
 const b=root.CP170_SOURCE_LAB?.getBridge?.();
 out.textContent=JSON.stringify({
  originalDirectorSourcePortModuleAvailable:!!root.GundamDirectorSourcePortsCP176?.OriginalHandlerBridge176,
  recoveredOriginalScriptCount:root.GundamDirector7SourceCatalogCP175?.scripts?.length??null,
  originalSprite15:root.SOURCE_BEHAVIORS85?.bindings?.['114']?.filter(x=>x.script_member===15&&[30,31,32].includes(x.slot)).map(x=>({slot:x.slot,script:x.script_member}))??[],
  originalSprite17:root.SOURCE_BEHAVIORS85?.bindings?.['130']?.filter(x=>x.script_member===17&&[31,32].includes(x.slot)).map(x=>({slot:x.slot,script:x.script_member}))??[],
  existingCP170OriginalEncounterActive:!!b?.opened&&!b?.committed,
  priorOriginalCombatPhase:b?.combat?.phase??null,
  legacyAndroidGameplayControlsReplaced:false,
  originalStageEffectsExecutedByCP176:false,
  originalDirectorRuntimeFullyEmulated:false,
  note:'Source handler integration tested independently using actual CP86 collision and CP168/169/170. This panel is read-only.'
 },null,2);
});
})(typeof window!=='undefined'?window:globalThis);
