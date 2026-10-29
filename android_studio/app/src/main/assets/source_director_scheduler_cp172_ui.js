/* CP172 opt-in event/score bridge; shares the existing CP170 encounter.
 * Never starts a competing grid or combat instance, audio player, or RNG.
 */
(function(root){'use strict';
const doc=root.document,lab=root.CP170_SOURCE_LAB;if(!doc||!lab||!root.GundamDirectorSchedulerCP172)return;
const container=doc.getElementById('cp170SourceEncounter');if(!container)return;
const section=doc.createElement('section');section.id='cp172SchedulerLab';section.style.cssText='margin-top:18px;border-top:2px solid #4c7082;padding-top:14px';
section.innerHTML='<h2>CP172 · Source-score event scheduler</h2>'+ 
 '<p class="stage-note">Uses the SAME CP170 encounter and the ORIGINAL CP84/85 sprite lifespans. Director control transfers from translated weapon and attack scripts are queued and applied in order. <strong>Authentic Director frame timing, the tie exitFrame callback, sprites’ lifecycle callbacks, and return-to-grid are not yet verified.</strong></p>'+
 '<label style="display:block;margin:8px 0"><input type="checkbox" id="cp172ResearchAdvance"> Enable experimental sequential-score advancement (NOT certified Director playback)</label>'+
 '<div id="cp172Actions" style="display:flex;flex-wrap:wrap;gap:8px;margin:10px 0"><button id="cp172Attach" type="button">Attach to OPEN CP170 encounter</button><button id="cp172Tick" type="button">Process next queued event</button><button id="cp172ToStance" type="button">Advance up to stance frame (research only)</button><button id="cp172Commit" type="button">Commit checked damage once</button><button id="cp172Inspect" type="button">Inspect event log</button></div>'+
 '<div id="cp172Targets" style="display:flex;flex-wrap:wrap;gap:8px"></div><pre id="cp172Result" role="status" aria-live="polite" style="background:#081625;border:1px solid #4c7082;padding:10px;max-height:360px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.45 monospace">Attach only after the existing CP170 native collision has been opened.</pre>';
container.appendChild(section);
const el=id=>doc.getElementById(id);let scheduler=null,reported=null;
const bank=()=>root.SourceAudio90_UI?.bank;
function show(r){reported=r;const target=el('cp172Targets');target.replaceChildren();
 if(scheduler){let phase=scheduler.state;for(const entry of scheduler.inspectBindings().filter(x=>phase==='WEAPON_INPUT'&&x.script===15||phase==='STANCE_INPUT'&&x.script===17)){
  const b=doc.createElement('button');b.type='button';b.style.minHeight='48px';const name=root.SOURCE_84.member_types[String(entry.cast)]?.name||'unknown';b.textContent=name+' · source sprite '+entry.slot;
  b.addEventListener('click',()=>{
   const result=phase==='WEAPON_INPUT'?scheduler.weapon(entry.slot,Number(el('cp170Random').value)):scheduler.attack(entry.slot);
   if(['SOURCE_WEAPON_DISPATCHED','SOURCE_ATTACK_RESOLVED'].includes(result.status)&&bank()?.enabled&&bank()?.sourceCandidate)
    bank().sourceCandidate(phase==='WEAPON_INPUT'?15:17,'mouseDown',result,{userGesture:true});
   show(result);
  });target.append(b);
 }}
 const s=scheduler?.inspect();el('cp172Result').textContent=JSON.stringify({result:r||{status:'READY'},state:s?{frame:s.frame,state:s.state,pending:s.pending,active:s.active,
  allowScorePlayback:s.allowScorePlayback,damageCommitted:s.damageCommitted,traceTail:s.trace.slice(-18)}:null,
  original_Director_execution:false,full_gameplay_cycle_complete:false},null,2);
}
function safe(fn){try{show(fn());}catch(e){show({status:'BLOCKED',code:'SOURCE_SCHEDULER_EXCEPTION',message:String(e.message||e)})}}
el('cp172Attach').addEventListener('click',()=>safe(()=>{
 if(scheduler&&scheduler.bridge===lab.getBridge())return {status:'ALREADY_ATTACHED'};
 const b=lab.getBridge();if(!b?.opened||b.committed||b.combat.phase!=='WEAPON')return {status:'BLOCKED',code:'OPEN_NEW_NATIVE_CP170_ENCOUNTER_FIRST'};
 scheduler=new root.GundamDirectorSchedulerCP172.DirectorScoreScheduler172(b,root.SOURCE_84,root.SOURCE_BEHAVIORS85,{allowScorePlayback:el('cp172ResearchAdvance').checked});
 root.CP172_SOURCE_SCHEDULER={getScheduler:()=>scheduler};return {status:'SINGLE_BRIDGE_ATTACHED',native_frame:114};
}));
el('cp172Tick').addEventListener('click',()=>safe(()=>scheduler?scheduler.tick():{status:'BLOCKED',code:'ATTACH_FIRST'}));
el('cp172ToStance').addEventListener('click',()=>safe(()=>{
 if(!scheduler)return {status:'BLOCKED',code:'ATTACH_FIRST'};
 let last=null,n=0;for(;n<20;n++){last=scheduler.tick();if(['RESEARCH_SCORE_FRAME_ADVANCED','SOURCE_GO_APPLIED_TO_SCORE'].includes(last.status))continue;break;}
 return {status:'BOUNDED_SOURCE_STEPS_FINISHED',ticks:n+1,last,frame:scheduler.frame,
  original_frame_timing_verified:false};
}));
el('cp172Commit').addEventListener('click',()=>safe(()=>scheduler?scheduler.commit():{status:'BLOCKED',code:'ATTACH_FIRST'}));
el('cp172Inspect').addEventListener('click',()=>safe(()=>scheduler?scheduler.inspect():{status:'BLOCKED',code:'ATTACH_FIRST'}));
el('cp172ResearchAdvance').addEventListener('change',()=>safe(()=>{
 if(!scheduler)return {status:'RESEARCH_MODE_SELECTED_FOR_NEXT_ATTACH'};
 if(scheduler.tickCount>0||scheduler.bridge.combat.phase!=='WEAPON')return {status:'BLOCKED',code:'REATTACH_FRESH_ENCOUNTER_TO_CHANGE_MODE'};
 scheduler.allowScorePlayback=el('cp172ResearchAdvance').checked;
 return {status:'EXPERIMENTAL_MODE_UPDATED',value:scheduler.allowScorePlayback};
}));
root.addEventListener?.('gundam:cp170-source-state',()=>{if(scheduler&&scheduler.bridge!==lab.getBridge()){scheduler=null;show({status:'BRIDGE_CHANGED_REATTACH_REQUIRED'});}});
show(null);
})(typeof window!=='undefined'?window:globalThis);
