/* Read-only provenance panel; does not run battles or mutate global runtime. */
(function(root){'use strict';
const doc=root.document;if(!doc?.getElementById)return;
const btn=doc.getElementById('cp187Audit'),out=doc.getElementById('cp187Trace');
if(!btn||!out)return;
btn.addEventListener('click',()=>{
 const score=root.GundamCP175OriginalScoreActions?.score_frame_actions||{};
 const f149=score['149'],f150=score['150'],f165=score['165'];
 const ready=!!root.GundamSourceEventRoutingCP187?.SourceEventRouting187;
 out.textContent=JSON.stringify({adapterLoaded:ready,activeMode:'none; audit only',
  originalScore149:{member:f149?.script_member,cast:f149?.cast_lib,source:f149?.script_file},
  originalScore150:{member:f150?.script_member,cast:f150?.cast_lib,source:f150?.script_file},
  originalScore165:{member:f165?.script_member,cast:f165?.cast_lib,source:f165?.script_file},
  researchOperation:'opt-in sprite-first exitFrame in frames130..149',
  FindWinnerBattleOver:'source effect may be delivered only on neutralization',
  nativeDirector7Parity:'unverified',renderedStage:'not affected',
  gridCommit:'not performed',fullBattleReturn:'not certified'},null,2);
});
})(typeof window!=='undefined'?window:globalThis);
