/* CP188 is a READ-ONLY source-reuse gate, not an Android playable-mode toggle. */
(function(root){'use strict';
const doc=root.document;if(!doc)return;
const b=doc.getElementById('cp188Audit'),out=doc.getElementById('cp188Trace');
if(!b||!out)return;
b.addEventListener('click',()=>{
 const actions=root.GundamCP175OriginalScoreActions?.score_frame_actions||{};
 const entry=actions['165']||{};
 out.textContent=JSON.stringify({checkpoint:188,adapterLoaded:!!root.GundamSourceGridReturnCP188,
  originalFrame165Script:entry.script_file||null,originalScoreMember:entry.script_member||null,
  originalCastLibrary:entry.cast_lib||null,
  existingCommit:'CP170 single-use source damage record',
  originalReentry:'MovieState=1 source new, 90 original native behaviors',
  originalBotRetreat:'CP179 startmoving + CP86 MOVEIT, opt-in research mode only',
  nativeDirector7PostGoTail:'NOT CERTIFIED',
  originalInvisibleDeadUnitEvent:'BLOCKED until native semantics recovered',
  stagePixelsRendered:false,newAndroidApkBuilt:false},null,2);
});
})(typeof window!=='undefined'?window:globalThis);
