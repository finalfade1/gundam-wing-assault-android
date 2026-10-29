/* CP173 RESEARCH continuation, attached ONLY to the CP172 scheduler belonging
 * to the already-open CP170 native collision. No new grid, engine, or audio.
 */
(function(root){'use strict';
const doc=root.document,source=root.GundamSourceContinuationCP173;
if(!doc||!source)return;
const parent=doc.getElementById('cp172SchedulerLab');if(!parent)return;
const section=doc.createElement('section');section.id='cp173ContinuationLab';section.style.cssText='margin-top:14px;padding-top:12px;border-top:2px solid #597888';
section.innerHTML='<h2>CP173 · Source Lingo continuation (research only)</h2>'+
 '<p class="stage-note">Preserves the CP172 event queue, original 149 sprite/handler bindings, CP168 source calculations and CP86 original retreat movement. <b>This is not a complete Director runtime.</b> Native exitFrame timing, go() resumption and subsequent enemy AI are still unverified, so the continuation is opt-in and stops before pretending to run the AI.</p>'+
 '<label><input type="checkbox" id="cp173Research"> Explicitly permit unverified score-frame and Director-callback research</label>'+
 '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px" id="cp173Actions">'+
 '<button type="button" id="cp173Attach">Attach existing CP172 scheduler</button>'+
 '<button type="button" id="cp173Tie">Research: invoke original Tie Tester.exitFrame</button>'+
 '<button type="button" id="cp173Reach">Research: inspect original result frame 149</button>'+
 '<button type="button" id="cp173Checkbox2">Original Checkbox2 (fight again)</button>'+
 '<button type="button" id="cp173Checkbox3">Original Checkbox3 (end fight)</button>'+
 '<button type="button" id="cp173Plan">Verify native Back to Grid plan</button>'+
 '<button type="button" id="cp173Return">Research: apply checked return</button>'+
 '<button type="button" id="cp173Move">Advance one source MOVEIT step</button>'+
 '<button type="button" id="cp173MoveAll">Complete source MOVEIT (max 100 steps)</button>'+
 '<button type="button" id="cp173Status">Inspect source trace</button></div>'+
 '<pre role="status" aria-live="polite" id="cp173Output" style="font:12px/1.4 monospace;background:#07182a;border:1px solid #556779;padding:10px;overflow-wrap:anywhere;white-space:pre-wrap;max-height:400px;overflow:auto">Attach after opening CP170 and attaching CP172. Source gTurn must match CP86 grid.turn at collision.</pre>';
parent.appendChild(section);
const el=id=>doc.getElementById(id);let controller=null,attached=null;
function status(result){el('cp173Output').textContent=JSON.stringify({result,continuation:controller?.inspect()||null},null,2);
 root.CP86_UI?.renderUI?.();}
function safe(fn){try{status(fn())}catch(e){status({status:'BLOCKED',code:'CP173_SOURCE_ERROR',message:String(e.message||e)})}}
function active(){const existing=root.CP172_SOURCE_SCHEDULER?.getScheduler?.();
 if(controller&&existing!==attached){controller=null;attached=null;return null}return controller;}
function action(fn){safe(()=>{const k=active();return k?fn(k):{status:'BLOCKED',code:'ATTACH_CP172_FIRST'}})}
el('cp173Attach').addEventListener('click',()=>safe(()=>{
 const s=root.CP172_SOURCE_SCHEDULER?.getScheduler?.();if(!s)return {status:'BLOCKED',code:'ATTACH_CP172_FIRST'};
 if(!el('cp173Research').checked)return {status:'BLOCKED',code:'RESEARCH_OPT_IN_REQUIRED'};
 if(!s.allowScorePlayback)return {status:'BLOCKED',code:'ENABLE_CP172_EXPERIMENTAL_SCORE_ADVANCE'};
 if(controller&&attached===s)return {status:'ALREADY_ATTACHED'};
 const candidate=new source.SourceContinuation173(s,{researchDispatch:true});controller=candidate;attached=s;
 return {status:'CP173_SHARED_SOURCE_ATTACHED',original_collision_grid_turn:s.bridge.baseline.gridTurn,
 original_source_turn:s.bridge.combat.session.gTurn,native_Director_event_clock_verified:false};
}));
el('cp173Tie').addEventListener('click',()=>action(k=>k.researchTieExitFrame()));
el('cp173Reach').addEventListener('click',()=>action(k=>k.researchReachContinueScreen()));
el('cp173Checkbox2').addEventListener('click',()=>action(k=>k.continueChoice(50)));
el('cp173Checkbox3').addEventListener('click',()=>action(k=>k.continueChoice(51)));
el('cp173Plan').addEventListener('click',()=>action(k=>k.planReturn()));
el('cp173Return').addEventListener('click',()=>action(k=>k.researchApplyReturn()));
el('cp173Move').addEventListener('click',()=>action(k=>k.tickRetreat()));
el('cp173MoveAll').addEventListener('click',()=>action(k=>{
 let r={status:'NO_SOURCE_MOVEMENT'};for(let i=0;i<100;i++){r=k.tickRetreat();if(r.status!=='SOURCE_RETREAT_MOVING')return r;}
 return {status:'BLOCKED',code:'SOURCE_MOVEIT_100_TICK_LIMIT',last:r};}));
el('cp173Status').addEventListener('click',()=>action(k=>k.inspect()));
el('cp173Research').addEventListener('change',()=>{if(!el('cp173Research').checked){controller=null;attached=null;status({status:'RESEARCH_CONTROLLER_DETACHED'});}});
root.addEventListener?.('gundam:cp170-source-state',()=>{if(controller&&root.CP172_SOURCE_SCHEDULER?.getScheduler?.()!==attached){controller=null;attached=null;status({status:'SOURCE_ENCOUNTER_CHANGED'});}});
root.CP173_SOURCE_CONTINUATION={getController:()=>active()};
})(typeof window!=='undefined'?window:globalThis);
