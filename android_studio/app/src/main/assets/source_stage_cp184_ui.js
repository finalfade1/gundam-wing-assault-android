(function(root){'use strict';
if(typeof document==='undefined')return;
const target=document.getElementById('cp184Trace'),run=document.getElementById('cp184Audit');
if(!run||!target)return;
run.addEventListener('click',()=>{
 try{
  const C=root.GundamDirectorStageCP184.SourceStageCompositor184;
  const strict=new C({score:root.SOURCE_84}),results={checkpoint:184,originalDirectorScaleModeVerified:false,sourceOriginalScoreVerified:false};
  try{strict.snapshot({frame:103,stage:{width:432,height:330},operation:'(the stage).picture'});}catch(e){results.strictStop=String(e.message||e);}
  const experiment=new C({score:root.SOURCE_84,allowResearchCandidate:true});
  for(const frame of [103,104])experiment.snapshot({frame,stage:{width:432,height:330},operation:'(the stage).picture'});
  results.sourceCandidateAudit=experiment.audit();results.pixelMode='showAll research candidate; not real native stage.picture';
  target.textContent=JSON.stringify(results,null,2);
 }catch(e){target.textContent='CP184 validation failed: '+String(e.stack||e);}
});
})(typeof window!=='undefined'?window:globalThis);
