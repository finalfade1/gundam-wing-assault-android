/* CP202: CP201 original Score playback with observational callback witness.
 * No native Director 7 event or Flash Xtra certification claimed. */
/* CP201 source-verified native movie cadence and Score sound channels.
 * CP194 user-facing game. One input controller, one canvas, one sound bank.
 * Developer diagnostics can be opened separately and never overlay play.
 */
(function(root){'use strict';
const el=id=>document.getElementById(id),canvas=el('game');
let stage=new root.GundamWingStage200.WingPresentation200(canvas);
let audio=null,bank=null,paused=false,blocked=null,sourceErrors=[];
let eventClock=null;
let callbackWitness=new root.GundamWingCallbackWitness202.CallbackWitness202();
const rng=n=>1+Math.floor(Math.random()*n);
let controller=new root.GundamWingUnified197.UnifiedWing197({random7:()=>rng(7),random3:()=>rng(3),guardDraw:rng,fallbackDraw:rng});
root.addEventListener('error',e=>{sourceErrors.push({message:String(e.message),source:e.filename,line:e.lineno});});
root.addEventListener('unhandledrejection',e=>{sourceErrors.push({message:String(e.reason?.stack||e.reason)});});
const diagnostics=el('diagnostics');
function retreatChecks(){
 try{const g=controller.game?.boot?.grid,t=controller.game?.return189,n=t?.sourceReturn?.encounter;
  if(!g||!n)return null;
  const armor=t.sourceReturn?.armor||[];
  return {initiator:n.initiator,defender:n.defender,entryFrom:n.entryFrom,target:n.target,
   predicates:{indexRestoredDuringAI:!!t.indexRestoredDuringAI,
    initiatorAtEntry:g.units[n.initiator]?.grid===n.entryFrom,
    defenderAtTarget:g.units[n.defender]?.grid===n.target,
    targetOccupancy:g.grid[n.target]?.occupant===n.defender,
    entryOccupancy:g.grid[n.entryFrom]?.occupant===n.initiator,
    sourceGridList:controller.game.boot.globals.gGridList[n.initiator-91]===n.entryFrom,
    armorPreserved:g.armor.every((v,i)=>v===armor[i]),damageCommitted:!!controller.game.bridge?.committed},
   actual:{initiatorGrid:g.units[n.initiator]?.grid,defenderGrid:g.units[n.defender]?.grid,
    targetOccupant:g.grid[n.target]?.occupant,entryOccupant:g.grid[n.entryFrom]?.occupant,
    sourceGridList:controller.game.boot.globals.gGridList[n.initiator-91]},
   expected:{initiatorGrid:n.entryFrom,defenderGrid:n.target,targetOccupant:n.defender,entryOccupant:n.initiator}};
 }catch(e){return {error:String(e)};}
}
function exportTrace(){const trace=JSON.stringify({checkpoint:202,at:new Date().toISOString(),controller:controller.audit(),callbackWitness:callbackWitness.audit(),retreatInvariants:retreatChecks(),presentation:stage.audit(),eventClock:eventClock?.audit(),audio:audio?.audit(),
 errors:sourceErrors,viewport:{width:root.innerWidth,height:root.innerHeight,devicePixelRatio:root.devicePixelRatio}},null,2);
 if(root.LocalDiagnosticExport?.exportSourceTrace)root.LocalDiagnosticExport.exportSourceTrace(trace);
 else {const blob=new Blob([trace],{type:'application/json'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='Gundam_CP201_Trace.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
}
function ensureAudio(){if(bank)return;try{bank=new root.GundamWingAudioBank200.SoundBank200(root.SOURCE_AUDIO89,root.SOURCE_PCM90);audio=new root.GundamWingAudio201.WingSound201(bank);}catch(e){sourceErrors.push({message:'Audio init failed: '+String(e)});}}
function dispatch(type,value){let result;
 try{
  if(type==='RESTART'){
   controller.restart();
   // The next game's effects journals start at zero. Keep the audio
   // context and mute preference, discard the old voices and cursors.
   const previous=stage;
   stage=new root.GundamWingStage200.WingPresentation200(canvas);
   stage.images=previous.images;stage.extra=previous.extra;
   callbackWitness=new root.GundamWingCallbackWitness202.CallbackWitness202();
   sourceErrors=[];
   if(audio){
    const muted=audio.muted;
    bank.stopAll();
    audio=new root.GundamWingAudio201.WingSound201(bank);
    audio.startOnGesture();audio.mute(muted);
   }
   result={status:'RESTARTED'};
  }
  else {
   if(type==='INTRO_NEXT'&&!audio){ensureAudio();audio?.startOnGesture();}
   if(audio&&!audio.unlocked){audio.resumeGesture();audio.change(controller.game?'GRID':'INTRO');}
   result=controller.dispatch(type,value);
   if(type==='PLAY'&&controller.game)stage.prepareBattle(controller.game);
   if(result.status!=='IGNORED_LOCKED'&&result.status!=='IGNORED_TRANSITION_OR_NONINTERACTIVE')audio?.action(type);
  }
 }catch(e){blocked={message:String(e.message),stack:String(e.stack||e)};sourceErrors.push(blocked);}
 callbackWitness.observe(controller.game,'DISPATCH');
 if(controller.game)audio?.update(controller.snapshot(),controller.game);
 // A Score channel becomes active on a newly entered frame, not on redraw.
 audio?.onScoreFrame(stage.scoreFrame(controller.snapshot()));
 render();return result;
}
let lastPaintTick=-1,lastScene='',stepScene='';
function render(now=eventClock?.visualTime??0){const snap=controller.snapshot();stage.draw(snap,controller.game,now);
 lastPaintTick=eventClock?.ticks??-1;lastScene=stepScene=snap.scene;
 // Score audio is updated by source game events, never by redraw.
 if(snap.error||blocked){
  const cause=snap.error?.runtime?.error?.split('\n')[0];
  el('devError').hidden=false;
  el('devError').textContent=(cause||snap.error?.message||blocked?.message||'Unknown error').slice(0,400);
 }
 else el('devError').hidden=true;
 el('phase').textContent=['TITLE','BRIEFING','INSTRUCTIONS','BATTLE_KEY'].includes(snap.scene)?'':snap.scene;
 if(!diagnostics.hidden){el('debugText').textContent=`${snap.scene}  ·  frame ${snap.frame}  ·  ${snap.phase}\n${snap.error?.stack||''}\n${controller.history.slice(-6).map(v=>v.name+' '+v.frame).join('\n')}`;}
}
function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*432/r.width,y:(e.clientY-r.top)*330/r.height};}
function onPoint(e){if(paused||blocked)return;
 if(audio&&!audio.unlocked){audio.resumeGesture();audio.onScoreFrame(stage.scoreFrame(controller.snapshot()));}const p=point(e),hit=stage.hit(p.x,p.y);
 if(hit){dispatch(hit.type,hit.value);return;}
 const s=controller.snapshot();if(s.scene!=='GRID'||s.locked||s.control!=='GRID')return;
 const g=s.state;
 // Original CP86 gives all legal move cells. Never synthesize a new route.
 const unit=g.units.filter(u=>u.alive&&u.side==='player').map(u=>({u,d:Math.hypot(u.x-p.x,u.y-p.y)})).sort((a,b)=>a.d-b.d)[0];
 if(unit&&unit.d<19){dispatch('SELECT',unit.u.slot);return;}
 const target=(g.legal||[]).map(n=>controller.game.boot.grid.grid[n]).filter(Boolean)
  .map(h=>({h,d:Math.hypot(h.x-p.x,h.y-p.y)})).sort((a,b)=>a.d-b.d)[0];
 if(target&&target.d<22)dispatch('MOVE',target.h.slot);
}
canvas.addEventListener('pointerdown',e=>{e.preventDefault();onPoint(e);});
el('menu').addEventListener('click',()=>{diagnostics.hidden=!diagnostics.hidden;render();});
el('export').addEventListener('click',exportTrace);
el('pause').addEventListener('click',()=>{paused=!paused;el('pause').textContent=paused?'Resume':'Pause';if(paused){audio?.suspend();eventClock?.pause();}else {eventClock?.resume();audio?.resumeGesture();audio?.change(controller.game?'GRID':'INTRO');}render();});
el('mute').addEventListener('click',()=>{ensureAudio();audio?.mute(!audio.muted);el('mute').textContent=audio?.muted?'Sound on':'Mute';});
root.addEventListener('blur',()=>{paused=true;eventClock?.pause();audio?.suspend();});
root.addEventListener('pagehide',()=>{paused=true;eventClock?.pause();audio?.suspend();});
root.addEventListener('focus',()=>{if(paused){el('resumeHint').hidden=false;}});
el('resumeHint').addEventListener('click',()=>{paused=false;eventClock?.resume();audio?.resumeGesture();audio?.change(controller.game?'GRID':'INTRO');el('resumeHint').hidden=true;render();});
function sourceStep(){if(paused||blocked)return {status:'PAUSED'};
 const scene=stepScene;
 if(scene==='WIN'||scene==='LOSE')stage.endTick++;
 const r=controller.step();callbackWitness.observe(controller.game,'SOURCE_STEP');
 const snap=controller.snapshot();stepScene=snap.scene;if(controller.game)audio?.update(snap,controller.game);
 audio?.onScoreFrame(stage.scoreFrame(snap));
 if(r?.status==='BLOCKED')sourceErrors.push({event:'game blocked',snapshot:controller.snapshot()});return r;}
function frameDraw(now){
 if(paused||blocked)return;
 // 90/120 Hz displays otherwise paint the same 20 Hz combat frame up to
 // six times. Pointer actions always paint immediately in dispatch().
 if((lastScene==='BATTLE'||lastScene==='WIN'||lastScene==='LOSE')&&eventClock.ticks===lastPaintTick)return;
 render(eventClock?.visualTime??now);
}
function requestFrame(cb){
 return requestAnimationFrame(t=>{
  cb(t);
  if(!eventClock.running&&eventClock.errors.length){
   blocked={message:eventClock.errors.at(-1)};sourceErrors.push(blocked);
   el('devError').textContent=blocked.message.slice(0,400);el('devError').hidden=false;
  }
 });
}
eventClock=new root.GundamWingEventClock201.WingEventClock201({
 step:sourceStep,draw:frameDraw,readFrame:()=>controller.game?.runtime?.frame??controller.snapshot().frame,requestFrame,
 cancelFrame:id=>cancelAnimationFrame(id),now:()=>performance.now(),
 // Original VWSC Score specifies 246/20 through frame 259, then inherited.
 ticksPerSecond:20,maxCatchup:3,
 onDirectorFrameExit:frame=>audio?.onDirectorExitFrame(frame)});
root.GundamWingApp202={state:()=>controller.snapshot(),dispatch,step:()=>controller.step(),audit:()=>({...controller.audit(),callbackWitness:callbackWitness.audit()}),exportTrace,
 suspend:()=>{paused=true;eventClock?.pause();audio?.suspend();}};
// The CP192 compiled WebView host remains compatible; no CP200 APK is assumed.
// Its native onPause() already calls this legacy bridge by name.
root.GundamSourceGameCP192_UI={suspend:()=>root.GundamWingApp202.suspend(),state:()=>controller.snapshot()};
render();eventClock.start();
// CP203: request the original first title music cue from CP203 compatibility layer.
// WebView permits playback without a gesture; the first pointer is a fallback.
ensureAudio();audio?.startOnGesture();audio?.onScoreFrame(stage.scoreFrame(controller.snapshot()));
})(window);
