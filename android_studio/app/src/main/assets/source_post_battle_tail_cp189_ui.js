/* CP189 read-only provenance panel: does not activate a research emulator. */
(function(root){'use strict';const d=root.document;if(!d)return;
const b=d.getElementById('cp189Audit'),out=d.getElementById('cp189Trace');if(!b||!out)return;
b.addEventListener('click',()=>{
 const action=root.GundamCP175OriginalScoreActions?.score_frame_actions?.['165'];
 out.textContent=JSON.stringify({checkpoint:189,moduleLoaded:!!root.GundamSourcePostBattleTailCP189,
  originalGridReturn:action?.script_file||null,frame165SourceVerified:action?.script_member===18,
  recoveredNormalPlayerStartMoving:'CP178 GundamScript.startmoving (preserved)',
  originalPlayerRetreat:'CP189 source-gated CP86.startSourceRetreat, MovieState 1',
  originalOzmove:'CP179/CP180 first bot response following player MOVEIT',
  originalGameHitTestingVerified:false,originalDeadInitiatorMovement:'UNVERIFIED — BLOCKED',
  originalGoUpdateStageContinuation:'UNVERIFIED — OPT-IN ONLY',
  originalFlashScaleMode:'UNVERIFIED',newAndroidAPKBuilt:false},null,2);
});})(typeof window!=='undefined'?window:globalThis);
