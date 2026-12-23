/* Checkpoint 87 manual source AI decision panel. No AI RNG chosen without user input. */
(function(){'use strict';
const q=id=>document.getElementById(id),g=window.CP86_UI.model;
const ai=new SourceAI87.SourceAI87(g,window.SOURCE_STRATEGY86);
let choice=null;const out=q('aiStatus87'),log=q('aiTrace87'),planOut=q('aiPostBattle87');
function show(x){const data=ai.snapshot();out.textContent=JSON.stringify(x||data.pending||{status:'NO_CANDIDATE'},null,2);log.textContent=data.history.slice(-18).map(e=>JSON.stringify(e)).join('\n');q('aiCycle87').textContent='Source strategy cycle: '+data.cycle+(data.strategy?' · Stratagy'+data.strategy:' · strategy not selected');window.CP86_UI.renderUI();}
const optional=id=>q(id).value===''?null:Number(q(id).value);
q('aiSelectStrategy87').onclick=()=>show(ai.chooseStrategy(optional('aiStrategy87')));
q('aiDecide87').onclick=()=>{choice=ai.choose({guardDraw:optional('aiGuardDraw87'),fallbackDraw:optional('aiFallbackDraw87')});show(choice);};
q('aiCommit87').onclick=()=>{choice=ai.apply();show(choice);};
q('aiCancel87').onclick=()=>{choice=ai.clearCandidate();show(choice);};
q('aiFinish87').onclick=()=>{let result={status:'BLOCKED',reason:'No active bot movement'};let ticks=0;while(g.motion&&ticks++<80)result=g.tick();show({status:'MANUAL_SOURCE_MOVEMENT_STEPPED',ticks,result,warning:'Manual ticks are not Director scheduled frames'});};
q('aiPlan87').onclick=()=>{const committed=g.events.slice().reverse().find(x=>x.event==='COMBAT_MODEL_COMMITTED');const pending=g.encounter||committed?.encounter;
 const v=SourceContinuation87.plan({turn:Number(q('aiAssumedTurn87').value),encounter:pending,armor:g.armor});
 planOut.textContent=JSON.stringify(v,null,2);};
q('aiCheckbox87').onclick=()=>{const e=g.encounter||g.events.slice().reverse().find(x=>x.event==='COMBAT_MODEL_COMMITTED')?.encounter;
 planOut.textContent=JSON.stringify(SourceContinuation87.checkbox3({turn:Number(q('aiAssumedTurn87').value),encounter:e}),null,2);};
q('aiExport87').onclick=()=>{const content=JSON.stringify({checkpoint:87,kind:'USER_DRIVEN_RESEARCH_TRACE',original_director_runtime:false,grid:g.snapshot(),ai:ai.snapshot(),source_source:'Original recovered compiled Lingo handlers'},null,2),b=new Blob([content],{type:'application/json'}),url=URL.createObjectURL(b),a=document.createElement('a');a.href=url;a.download='WingAssault_CP87_AI_Trace.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
window.CP87_UI={ai,show};show({status:'READY',instruction:'Reach a bot turn by completing a player move, or use the explicit CP86 test override. Supply startit random(7), then inspect and apply one source decision'});
})();
