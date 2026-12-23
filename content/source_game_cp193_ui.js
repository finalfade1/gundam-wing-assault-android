/* Source visual/audio shell. Uses CP84 drawLayer/CP184 verified-source
 * research images, and the SINGLE CP191 coordinating event runtime.
 * All native Director palette, ink, animation, hit testing and clock parity
 * remain explicitly uncertified. Never invent a unit movement or combat result.
 */
(function(root){'use strict';
const byId=id=>document.getElementById(id),canvas=byId('stage'),ctx=canvas.getContext('2d');
const consent=byId('researchConsent'),start=byId('startGame'),setup=byId('setup'),controls=byId('gameControls');
const phase=byId('phaseBadge'),badge=byId('frameBadge'),buttons=byId('buttons'),log=byId('trace');
const status=byId('gameState'),note=byId('instruction'),err=byId('err');
let ctrl=null,paused=false,started=false,previousTickError='',eventHandle=null;
let failure=null;
let bank=null,audio=null;
const originalRender=root.SourceEngine84.Engine84.prototype.render;
const renderer=new root.SourceEngine84.Engine84(root.SOURCE_84,canvas,()=>{});
// Preserve CP84's asset-loading callback but redraw the live stage, not stale score.
renderer.render=function(){if(started)draw();else originalRender.call(renderer);};
// Prefer a known CP84 source-mask candidate to a manually recolored version.
renderer.key='0';renderer.geometry='scale';renderer.unknown=false;
const color=root.GundamSourceColorCP193.install(renderer);
const runtimeErrors=[];
root.addEventListener('error',event=>{runtimeErrors.push({type:'error',message:String(event.message||''),
 source:String(event.filename||'').split('/').pop(),line:Number(event.lineno)||0});
 if(runtimeErrors.length>25)runtimeErrors.shift();});
root.addEventListener('unhandledrejection',event=>{runtimeErrors.push({type:'unhandledrejection',
 message:String(event.reason?.message||event.reason||'').slice(0,500)});
 if(runtimeErrors.length>25)runtimeErrors.shift();});
const FRAME_MS=85; // UI-only: not Director 7 original tempo.
const SWF_PICTURES=new Map();
function fail(message){
 const halt=ctrl?.runtime?.halted||null;
 failure={message:String(message),handler:halt?.name??null,script:halt?.id??null,
  exception:halt?.error??null,kind:halt?.kind??null,atFrame:ctrl?.runtime?.frame??null,
  lastEvents:ctrl?.events?.slice(-15)??[]};
 err.hidden=false;err.textContent=String(message)+(halt?.error?'\n'+String(halt.error).slice(0,1600):'');
 paused=true;if(audio){audio.bank.stopAll();audio.scene='UNSTARTED';}byId('pauseButton').textContent='Resume source clock';
}
function runInput(callback,script){if(!ctrl)return;try{const r=callback();if(r?.status==='BLOCKED')fail(r.code||r.reason||'Original source handler blocked');
 if(script&&bank?.enabled)bank.sourceCandidate(script,'mouseDown',r,{userGesture:true});draw();return r;
 }catch(e){fail(e.message||e);draw();}}
function point(ev){const r=canvas.getBoundingClientRect();return {x:(ev.clientX-r.left)*432/r.width,y:(ev.clientY-r.top)*330/r.height};}
function draw(){
 if(!ctrl||!started){renderer.setFrame(89);ctx.save();ctx.fillStyle='#f8dfab';ctx.font='bold 18px system-ui';ctx.fillText('GUNDAM WING ASSAULT',18,42);ctx.restore();return;}
 const s=ctrl.state();renderer.frame=s.frame;
 if(audio&&!paused)audio.update(s.frame);
 if(s.frame===89){
  const stage=ctrl.field.stage,source=root.SOURCE_84.frames['89'];
  ctx.fillStyle='#182738';ctx.fillRect(0,0,432,330);
  // CP84 is the ONE original-media compositor. Only replace its score source
  // layer coordinates with positions produced by CP86/CP178, never redo ink.
  const units=new Map(s.units.map(u=>[u.slot,u]));
  for(const row of source){
   const layer=stage?.layers.get(row.slot);if(layer?.visible===0)continue;
   const u=units.get(row.slot);if(u&&!u.alive)continue;
   const target={...row,member:layer?.member??row.member,
    cx:u?.x??layer?.cx??row.cx,cy:u?.y??layer?.cy??row.cy};
   renderer.drawLayer(target,0,'CP191 reused CP84 stage renderer');
  }
  const legal=new Set(s.legal);
  for(const hex of legal){const r=ctrl.boot.grid.grid[hex];if(!r)continue;
   ctx.fillStyle='rgba(57,241,133,.36)';ctx.strokeStyle='#96ffbf';ctx.lineWidth=1.6;
   ctx.beginPath();ctx.ellipse(r.x,r.y,19,12,0,0,Math.PI*2);ctx.fill();ctx.stroke();}
  for(const u of s.units){if(!u.alive)continue;
   if(s.selected===u.slot){ctx.strokeStyle='#ffe5a1';ctx.lineWidth=2.8;
    ctx.beginPath();ctx.arc(u.x,u.y,21,0,Math.PI*2);ctx.stroke();}
   ctx.fillStyle=u.side==='player'?'#c2ffe2':'#ffb6b0';ctx.fillRect(u.x-2,u.y-2,4,4);
  }
 } else if(s.frame===103||s.frame===104){
  // Original s1/s2 SWF source vectors, rendered with labeled #showAll
  // research-mode scaling. Native FLSH scaleMode is still undecoded.
  if(!SWF_PICTURES.has(s.frame))SWF_PICTURES.set(s.frame,root.GundamDirectorStageCP184.decode(s.frame));
  const pix=SWF_PICTURES.get(s.frame);
  const image=ctx.createImageData(432,330);image.data.set(pix);ctx.putImageData(image,0,0);
 } else {
  const score=root.SOURCE_84.frames[String(s.frame)]||[];
  const strobe=score.find(l=>l.slot===1&&(l.member===140||l.member===141));
  const slot=strobe?.member===140?1:strobe?.member===141?2:null;
  const capture=slot!==null?ctrl.transition?.stageCast?.slots?.get(slot):null;
  if(capture&&capture.length===432*330*4){
   // CP182 recovered original Strobes cast lifecycle. Reuse its actual
   // source-derived CP184 capture bytes rather than drawing a missing-bitmap
   // placeholder. Captures are still #showAll research-mode candidates.
   const img=ctx.createImageData(432,330);img.data.set(capture);ctx.putImageData(img,0,0);
   for(const layer of score){if(layer.slot===1)continue;renderer.drawLayer(layer,0,'CP193 CP182 Strobes stage composite');}
  }else originalRender.call(renderer);
 }
 if(s.frame!==89&&s.frame!==103&&s.frame!==104){
  // Keep the original source artwork unobstructed; debugging labels live in diagnostics.
 }
 badge.textContent='SOURCE FRAME '+s.frame;phase.textContent=s.mode;
 let turn=s.turn===1?'GUNDAM':s.turn===-1?'OZ':'SOURCE TRANSITION';
 status.textContent=`Turn: ${turn}  |  Frame: ${s.frame}\n`+
  `Selected: ${s.selected??'none'}  |  Moves: ${s.legal.length}\n`+
  `Battle applied: ${s.damageCommitted?'yes (once)':'no'}\n`+
  `Completed source battles: ${s.completedBattles}  |  Battles opened: ${s.battlesOpened}`;
 // Explicit source-mode UI: never bypass the original action channel.
 buttons.replaceChildren();let instruction='';
 function add(label,call,{wide=false}={}){const b=document.createElement('button');b.textContent=label;
  b.className=wide?'primary full':'';b.onclick=()=>runInput(call);buttons.appendChild(b);}
 if(s.mode==='GRID')instruction='Tap a friendly unit, then a highlighted legal hex. Original AI automatically responds.';
 else if(s.mode==='MOVING')instruction='Original source movement/AI is executing. Touch is temporarily locked.';
 else if(s.mode==='WEAPON'){
  instruction='Choose the original authored weapon (LASER, SWORD, or GUN).';
  for(const name of ['LASER','SWORD','GUN'])add(name,()=>ctrl.weapon(name));
 }else if(s.mode==='STANCE'){
  instruction='Original battle: select ATTACK or DEFEND.';
  for(const name of ['ATTACK','DEFEND'])add(name,()=>ctrl.stance(name));
 }else if(s.mode==='RESULT_CHOICE'){
  instruction='Original continue/end-fight results; select END FIGHT or let the recovered lethal-case timer run.';
  add('END FIGHT',()=>ctrl.endFight(),{wide:true});
 }else if(s.mode==='RETURN_AWAITING_RETREAT'){
  instruction='The source frame-165 return committed damage once. The source retreat tail is provisional.';
  add('Execute source retreat',()=>ctrl.resumeRetreat(),{wide:true});
 }else if(s.mode==='TERMINAL'){
  instruction=`The recovered original ${s.terminalSourceLabel} label was reached (frame ${s.terminalSourceFrame}). Visual and Director 7 parity remain experimental.`;
 }else if(s.mode==='NO_RETREAT_SOURCE_TAIL'){
  instruction='Original lethal-result branch: no retreat request. Continue recovered Ozmove/terminal score tail (research compatibility).';
  add('Continue original lethal tail',()=>ctrl.startSourceNoRetreatTail(),{wide:true});
 }else if(s.mode==='BLOCKED')instruction='The source runtime stopped on an unimplemented or uncertain native behavior. Export the trace.';
 else instruction='Original source timeline advancing. Event cadence is provisional.';
 note.textContent=instruction;
 const e=ctrl.events.slice(-9).map(v=>`${v.event}  frame=${v.frame??'-'}  ${v.status??''} ${v.code??''}`);
 log.textContent=e.reverse().join('\n')||'No source events';
 if(s.halted){fail('Original Lingo runtime halted: '+s.halted);}
}
function chooseSlot(e){if(!started||!ctrl||paused)return;
 const state=ctrl.state();if(state.frame!==89||state.motion||state.encounter||state.mode!=='GRID')return;
 const {x,y}=point(e);
 const player=state.units.filter(u=>u.side==='player'&&u.alive)
  .map(u=>({u,d:Math.hypot(u.x-x,u.y-y)})).filter(o=>o.d<19).sort((a,b)=>a.d-b.d)[0];
 if(player){runInput(()=>ctrl.select(player.u.slot),13);return;}
 const target=state.legal.map(n=>ctrl.boot.grid.grid[n]).filter(Boolean)
  .map(h=>({h,d:Math.hypot(h.x-x,h.y-y)})).filter(o=>o.d<21).sort((a,b)=>a.d-b.d)[0];
 if(target)runInput(()=>ctrl.move(target.h.slot),13);
}
canvas.addEventListener('pointerdown',chooseSlot);
consent.addEventListener('change',()=>start.disabled=!consent.checked);
start.addEventListener('click',()=>{try{
 // Explicit research draw stream, rather than a claimed native Mac random seed.
 const rng=n=>Math.floor(Math.random()*n)+1;
 ctrl=new root.GundamSourceGameCP191.SourceGame191({researchCompatibility:true,
  random7:()=>rng(7),random3:()=>rng(3),guardDraw:()=>rng(3),fallbackDraw:()=>rng(3)});
 ctrl.start();started=true;setup.hidden=true;controls.hidden=false;paused=false;
 try{bank=new root.SourceAudio90.SoundBank90(root.SOURCE_AUDIO89,root.SOURCE_PCM90);
  audio=new root.GundamSourceAudioCP193.SourceAudio193(bank);
  audio.unlockOnUserStart();byId('soundEnabled').checked=true;}catch(e){
  // Gameplay must remain usable without audio initialization.
  log.textContent='Source PCM optional: '+String(e);}
 draw();schedule();
 }catch(e){fail(e.stack||e);}});
byId('soundEnabled').addEventListener('change',e=>{
 if(audio)audio.setMuted(!e.target.checked);
});
byId('pauseButton').addEventListener('click',()=>{paused=!paused;byId('pauseButton').textContent=paused?'Resume source clock':'Pause event clock';if(!paused){err.hidden=true;if(audio&&!audio.unlocked)audio.unlockOnUserStart();schedule();}});
byId('stepButton').addEventListener('click',()=>{if(ctrl)runInput(()=>ctrl.tick());});
byId('exportButton').addEventListener('click',()=>{if(!ctrl)return;
 try{
  const payload={format:'FINALFADE1_WINGASSAULT_SOURCE_TRACE_CP192',checkpoint:192,
   researchMode:true,directorRuntimeCertified:false,exportedAtUTC:new Date().toISOString(),
   viewport:{width:root.innerWidth,height:root.innerHeight,devicePixelRatio:root.devicePixelRatio||1},
   userAgent:navigator.userAgent.slice(0,350),sourceState:ctrl.state(),audit:ctrl.audit(),
   sourceRuntimeHalt:ctrl.runtime?.halted??null,sourceRuntimeLastLog:ctrl.runtime?.log?.slice(-90)??[],
   capturedFailure:failure,originalColorCalibration:color,originalAudio:audio?.audit()??null,
   webErrors:runtimeErrors.slice()};
  const trace=JSON.stringify(payload,null,2);
  if(root.LocalDiagnosticExport&&typeof root.LocalDiagnosticExport.exportSourceTrace==='function'){
   if(!root.LocalDiagnosticExport.exportSourceTrace(trace))fail('Native Android trace export rejected. Check size and diagnostics.');
   else note.textContent='Select a destination in Android’s Save dialog, then share the JSON trace.';
  }else{
   const blob=new Blob([trace],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
   a.href=url;a.download='Gundam_CP193_Integrated_Source_Trace.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
   note.textContent='Browser trace requested. Check your Downloads folder.';
  }
 }catch(e){fail('Trace export error: '+(e?.message||e));}
});
function autoTick(){if(!ctrl||paused)return;const s=ctrl.state();
 if(s.mode==='MOVING'||['BATTLE_TRANSITION','WEAPON_TRANSITION','RESULT_TRANSITION','SOURCE_TIMELINE','RETURN'].includes(s.mode)){
  runInput(()=>ctrl.tick());return;
 }
 if(s.mode==='RETURN_AWAITING_RETREAT'){
  // An explicit start consent enabled the separately labeled research tail.
  // Never continue a neutralized initiator under guessed Director semantics.
  if(ctrl.return189.sourceReturn?.authoredRetreatTargetsDeadActor){fail('Source requested neutralized-unit retreat. Original Director behavior unknown; no fabricated movement.');return;}
  runInput(()=>ctrl.resumeRetreat());return;
 }
 if(s.mode==='NO_RETREAT_SOURCE_TAIL'){runInput(()=>ctrl.startSourceNoRetreatTail());return;}
 if(ctrl.lethalTailStarted&&ctrl.return189?.tailStarted&&!ctrl.return189.tailFinished&&
  !ctrl.boot.grid.motion&&s.frame===89){runInput(()=>ctrl.completeSourceNoRetreatTail());return;}
 if(ctrl.return189?.tailStarted&&!ctrl.return189.tailFinished&&!ctrl.boot.grid.motion&&s.frame===89)
  runInput(()=>ctrl.completeRetreat());
}
function schedule(){if(eventHandle!==null)clearTimeout(eventHandle);
 if(!started||paused)return;
 eventHandle=setTimeout(()=>{try{autoTick();draw();}catch(e){fail(e.stack||e);}schedule();},FRAME_MS);
}
root.addEventListener('blur',()=>{paused=true;if(audio)audio.stopForBackground();if(started)byId('pauseButton').textContent='Resume source clock';});
root.addEventListener('pagehide',()=>{paused=true;if(audio)audio.stopForBackground();});
root.GundamSourceGameCP192_UI={diagnose(){return {halt:ctrl?.runtime?.halted,log:ctrl?.runtime?.log?.slice(-90),failure,colors:color,audio:audio?.audit()}},suspend(){paused=true;if(audio)audio.stopForBackground();},state(){return ctrl?.state()??null;}};
draw();
})(window);
