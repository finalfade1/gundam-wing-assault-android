/* CP174 research-only UI: reuses existing CP173 continuation and SourceAI87. */
(function(root){'use strict';
const d=root.document,lib=root.GundamSourceAITurnBridgeCP174;
if(!d||!lib)return;
const parent=d.getElementById('cp173ContinuationLab');if(!parent)return;
const section=d.createElement('section');section.id='cp174AIBridgeLab';
section.style.cssText='margin-top:14px;padding-top:12px;border-top:2px solid #597888';
section.innerHTML='<h2>CP174 · Source-based next turn (RESEARCH)</h2>'+
 '<p class="stage-note"><b>Experimental only.</b> This does NOT reproduce the Adobe Director frame clock or RNG. Supply a recorded/explicit 1–7 startit draw and any requested guard/fallback random draws; no hidden randomization. Existing CP86 movement and CP87 AI are used without replacement. Attach only after the previous CP173 battle returned to the grid.</p>'+
 '<label><input type="checkbox" id="cp174Research"> Authorize source-turn research with unverified Director event dispatch</label>'+
 '<div style="display:flex;gap:10px;flex-wrap:wrap;margin:10px 0">'+
 '<label>startit random(7) <input id="cp174Strategy" type="number" min="1" max="7" value="1" style="width:65px;font-size:16px"></label>'+
 '<label>Guard random draw (optional) <input id="cp174Guard" type="number" min="1" placeholder="none" style="width:80px;font-size:16px"></label>'+
 '<label>Fallback random draw (optional) <input id="cp174Fallback" type="number" min="1" placeholder="none" style="width:90px;font-size:16px"></label></div>'+
 '<div style="display:flex;gap:8px;flex-wrap:wrap" id="cp174Controls">'+
 '<button type="button" id="cp174Attach">Attach existing returned battle</button>'+
 '<button type="button" id="cp174StrategyApply">Restore strategy and source cycle</button>'+
 '<button type="button" id="cp174Candidate">Inspect original AI move candidate</button>'+
 '<button type="button" id="cp174Apply">Start CP86 bot MOVEIT</button>'+
 '<button type="button" id="cp174Tick">One MOVEIT step</button>'+
 '<button type="button" id="cp174All">Complete MOVEIT (100-step limit)</button>'+
 '<button type="button" id="cp174Inspect">Inspect</button></div>'+
 '<pre id="cp174Output" role="status" aria-live="polite" style="font:12px/1.4 monospace;background:#07182a;border:1px solid #556779;padding:10px;overflow-wrap:anywhere;white-space:pre-wrap;max-height:340px;overflow:auto">CP174 research bridge is not attached.</pre>';
parent.appendChild(section);
const e=id=>d.getElementById(id);let controller=null,attached=null;
function show(result){e('cp174Output').textContent=JSON.stringify({result,sourceState:controller?.inspect()||null},null,2);root.CP86_UI?.renderUI?.();}
function safe(fn){try{show(fn())}catch(err){show({status:'BLOCKED',code:'SOURCE_RESEARCH_ERROR',message:String(err?.message||err)})}}
function active(){let k=root.CP173_SOURCE_CONTINUATION?.getController?.();if(!controller||!k||attached!==k){controller=null;attached=null;return null;}return controller;}
function doAction(fn){safe(()=>{let a=active();return a?fn(a):{status:'BLOCKED',code:'ATTACH_RETURNED_CP173_FIRST'};});}
function optionalDraw(id){const t=String(e(id).value).trim();if(!t)return null;const n=Number(t);return Number.isSafeInteger(n)&&n>0?n:0;}
e('cp174Attach').addEventListener('click',()=>safe(()=>{
 if(!e('cp174Research').checked)return {status:'BLOCKED',code:'CP174_OPT_IN_REQUIRED'};
 const k=root.CP173_SOURCE_CONTINUATION?.getController?.();if(!k)return {status:'BLOCKED',code:'ATTACH_CP173_FIRST'};
 if(controller&&attached===k)return {status:'ALREADY_ATTACHED'};
 const ai=new root.SourceAI87.SourceAI87(k.grid,root.SOURCE_STRATEGY86);
 const next=new lib.SourceAITurnBridge174(k,ai,{researchDispatch:true});
 controller=next;attached=k;return {status:'SHARED_CP173_CP87_GRID_ATTACHED',Director_event_loop_emulated:false};
}));
e('cp174StrategyApply').addEventListener('click',()=>doAction(a=>a.attachStrategy(Number(e('cp174Strategy').value))));
e('cp174Candidate').addEventListener('click',()=>doAction(a=>a.next({guardDraw:optionalDraw('cp174Guard'),fallbackDraw:optionalDraw('cp174Fallback')})));
e('cp174Apply').addEventListener('click',()=>doAction(a=>a.apply()));
e('cp174Tick').addEventListener('click',()=>doAction(a=>a.tick()));
e('cp174All').addEventListener('click',()=>doAction(a=>{let r;for(let i=0;i<100;i++){r=a.tick();if(r.status!=='SOURCE_AI_MOVEIT_STEP')return r;}return {status:'BLOCKED',code:'MOVEIT_100_STEP_LIMIT',last:r};}));
e('cp174Inspect').addEventListener('click',()=>doAction(a=>a.inspect()));
e('cp174Research').addEventListener('change',()=>{if(!e('cp174Research').checked){controller=null;attached=null;show({status:'RESEARCH_CONTROLLER_DETACHED'});}});
root.CP174_SOURCE_AI_BRIDGE={getController:()=>active()};
})(typeof window!=='undefined'?window:globalThis);
