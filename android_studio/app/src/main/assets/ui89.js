/* Native sound research controls: local playback only. No synthetic audio or timers. */
(function(){'use strict';
const q=id=>document.getElementById(id);
const bank=new SourceAudio90.SoundBank90(window.SOURCE_AUDIO89,window.SOURCE_PCM90);
const enabled=q('sndEnabled89'),loop=q('sndLoop89'),choice=q('sndName89'),status=q('sndStatus89'),trace=q('sndTrace89');
for(const s of bank.sounds){const op=document.createElement('option');op.value=s.name_exact;op.textContent=`${s.member}. ${s.name_exact.trim()} — ${(s.sample_count/s.sample_rate).toFixed(3)}s`;choice.append(op);}
const update=x=>{if(x)status.textContent=JSON.stringify(x);trace.textContent=bank.trace.slice(-8).map(e=>`${e.seq} ${e.type}: ${e.name_exact||e.cast||e.reason||''}`).join('\n');};
enabled.addEventListener('change',()=>{bank.enabled=enabled.checked;if(!bank.enabled)bank.stopAll();update({status:bank.enabled?'MANUAL_AUDIO_ENABLED':'AUDIO_MUTED'});});
loop.addEventListener('change',()=>{bank.allowLoop=loop.checked;});
q('sndPlay89').addEventListener('click',()=>update(bank.play(choice.value,{channel:1,userGesture:true,loop:loop.checked})));
q('sndStop89').addEventListener('click',()=>update(bank.stopAll()));
q('sndExport90').addEventListener('click',()=>{const raw=JSON.stringify(bank.export(),null,2),blob=new Blob([raw],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='WingAssault_CP89_Original_Sound_Trace.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),500);});
// Layered sound observations: no changes to source Lingo state or dispatcher return values.
const bridge=window.CP85_UI?.bridge;
if(bridge){const old=bridge.dispatch.bind(bridge);bridge.dispatch=(frame,slot,event,opts)=>{
 const r=old(frame,slot,event,opts);
 const candidate=bank.sourceCandidate(r?.script,event,r,{userGesture:true});
 if(candidate.status!=='NO_VERIFIED_SOURCE_AUDIO_CALL')update(candidate);
 return r;
};}
// All model movement calls pass through one startMove method. Trigger samples only
// under an opt-in human action. Native event scheduling not certified.
const grid=window.CP86_UI?.model;
if(grid){const old=grid.startMove.bind(grid);grid.startMove=(slot,dest,mode,options)=>{
 const r=old(slot,dest,mode,options);
 if(r?.event==='START_MOVEMENT'&&!options?.sourceRetreat){
  const name=mode==='bot'?'BotMove':'gundam_move';
  bank.log('MOVE_SOUND_CANDIDATE',{cast:name,mode,source_unit:slot,scheduling_certified:false});
  if(bank.enabled)bank.play(name,{channel:1,userGesture:true});
 }
 return r;
};}
window.SourceAudio90_UI={bank,stopAll:()=>bank.stopAll(),suspend:()=>bank.suspend()};
window.SourceAudio89_UI=window.SourceAudio90_UI;
document.addEventListener('visibilitychange',()=>{if(document.hidden)bank.suspend();});
})();
