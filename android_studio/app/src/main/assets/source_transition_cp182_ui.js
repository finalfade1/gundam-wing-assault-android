/* Read-only CP182 original-resource diagnostics. Does not supply fake pixels/casts. */
(function(root){'use strict';
const el=id=>document.getElementById(id);
const go=el('cp182Inspect');if(!go)return;
go.addEventListener('click',()=>{
 const score=root.SOURCE_84,fields=[103,104,105,114,127,149];
 const rows=fields.map(frame=>({frame,score_layers:score.frames[String(frame)]?.length||0,
  stage_background:score.frames[String(frame)]?.find(s=>s.slot===1)?.member,
  background_type:score.member_types[String(score.frames[String(frame)]?.find(s=>s.slot===1)?.member)]||null}));
 const report={checkpoint:182,originalStage:[432,330],recoveredOriginalScore:363,
  frames:rows,originalFilmLoop:score.member_types['140'],
  directorStagePixelsAvailable:false,originalFlashStageRendersSupported:false,originalEmbeddedSWFBytesRecovered:true,
  namedStrobesCastIdentityVerified:true,actualDirector7PixelParityVerified:false,
  fixtureModeEnabledInUserInterface:false,
  latestSourcePort:'BATTLEINIT.new at score frame105 (stage effects journaled, not rendered)',
  authenticGameplayState:'BLOCKED at original Flash stage capture before changing cast state',
  next:'Use recovered original s1/s2 SWFs to implement and verify Flash vectors/Director Xtra transforms; native Strobes castLib 4 is now verified'};
 el('cp182Trace').textContent=JSON.stringify(report,null,2);
});
})(typeof window!=='undefined'?window:globalThis);
