/* CP169 opt-in visual inspection of source projections, NEVER original gameplay. */
(function(){'use strict';
const output=document.getElementById('cp169Projection'),button=document.getElementById('cp169Project');
const source=window.CP168_SourceHandler_UI;
const bridge=new window.GundamStageBridgeCP169.StageProjection169(window.SOURCE_84);
const canvas=document.getElementById('cp169Stage'),ctx=canvas.getContext('2d');
let last=null;
function show(){
 if(!last || !Array.isArray(last.stage_effects_NOT_executed)){output.textContent='No source stage effects in the latest CP168 action (reset/inspection).';ctx.clearRect(0,0,432,330);return;}
 const p=bridge.project(last,Number(document.getElementById('cp169Frame').value));
 output.textContent=JSON.stringify({status:p.status,handler:p.handler,applied:p.applied,pending:p.pending,barrier:p.barrier,cast_text_data_only:p.cast_text_data_only,
  original_score_mutated:false,game_playback:false,historical_pixels_verified:false},null,2);
 // The separate preview is rendered ONLY if at least one name-verified change exists.
 // Overlay never writes into window.SOURCE_84 or the real CP84 research canvas.
 ctx.clearRect(0,0,432,330);
 ctx.fillStyle='#111f30';ctx.fillRect(0,0,432,330);
 ctx.font='13px monospace';ctx.fillStyle='#f5d69b';
 ctx.fillText('SOURCE LAYER PROJECTION (NOT GAME)',10,22);
 ctx.font='12px monospace';ctx.fillStyle='#e2f1f4';
 ctx.fillText('Frame '+p.frame+'   '+p.status,10,46);
 let y=72;
 for(const entry of p.applied.slice(0,10)){
  const label=entry.op+' #'+(entry.sprite??entry.member)+' '+(entry.value??'');
  ctx.fillText(label.slice(0,59),12,y);y+=20;
 }
 if(p.barrier){ctx.fillStyle='#fbb387';ctx.fillText('Blocked: '+p.barrier.reason.slice(0,37),12,318)}
 else {ctx.fillStyle='#8ee3d4';ctx.fillText('Projection only: no game state changed.',12,318)}
}
window.addEventListener('cp168-source-record',e=>{last=e.detail?.record||null;show();});
button.addEventListener('click',show);
// Explicit SOURCE BINDING path, not a fabricated live Director mouseDown.
const bind=new window.GundamEventBindingCP169.OriginalEventBinding169(
 window.SOURCE_84,window.SOURCE_BEHAVIORS85,source.game);
function dispatchBound(kind){
 try{
  const result=kind==='weapon'?bind.dispatchWeapon(114,30,Number(document.getElementById('cp168Roll').value)):
    bind.dispatchAttack(130,31);
  if(result.record){last=result.record;show();}
  output.textContent=JSON.stringify({binding_execution:result,
    projection:last?.stage_effects_NOT_executed?bridge.project(last,Number(document.getElementById('cp169Frame').value)).status:null},null,2);
 }catch(err){output.textContent=JSON.stringify({status:'BLOCKED',error:err.message},null,2)}
}
document.getElementById('cp169BoundLaser').addEventListener('click',()=>dispatchBound('weapon'));
document.getElementById('cp169BoundAttack').addEventListener('click',()=>dispatchBound('attack'));

window.CP169_SourceStageInspection={bridge,show};
})();
