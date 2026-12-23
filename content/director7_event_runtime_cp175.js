/* CP175: Original-source-indexed Director 7 EVENT RUNTIME CORE (not a complete
 * Macromedia Director virtual machine). The runtime does not invent the five
 * missing Lingo handlers, stage timing, movie score scripts, 32-bit colors,
 * film loops or Xtra behavior. Undeveloped original handlers STOP the runtime.
 * Frame/event ordering is informed by Adobe's scripting reference and the
 * ScummVM Director score implementation; exact D7 parity REQUIRES replay
 * against authentic original runtime traces.
 * The existing CP86 grid, CP87 AI, CP168 combat, CP170–174 integration are
 * NEVER reimplemented by this runtime. Supply their real ported handler
 * functions via register(); only registered callbacks execute gameplay.
 */
(function(root){'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
const norm=x=>String(x).toLowerCase();
const blocked=(code,extra={})=>({status:'BLOCKED',code,...extra});
function key(kind,id,name){return `${norm(kind)}:${Number(id)}:${norm(name)}`;}
class Director7EventRuntime175 {
 constructor({score,bindings,catalog,startFrame=1,render=null,dispatchLimit=20000,frameRate=null,tempoEvidence=null,scoreActions=null,frameScriptEvidence=null}={}){
  if(!score?.frames||!bindings?.bindings||!catalog?.scripts)throw Error('CP175 requires CP84 original score, CP85 binding metadata and recovered CP175 handler catalog');
  if(catalog.scripts.length!==38||catalog.handler_count!==118)throw Error('Original script count changed');
  if(!scoreActions?.score_frame_actions||scoreActions.count!==21||scoreActions.interval_count!==20)throw Error('CP175 requires PREVIOUSLY RECOVERED CP55/CP93 original score-script action map');
  if(!Number.isInteger(startFrame)||startFrame<1||!score.frames[String(startFrame)])throw Error('Start frame absent in original score');
  if(render!==null&&typeof render!=='function')throw Error('Invalid rendering hook');
  if(!Number.isInteger(dispatchLimit)||dispatchLimit<10||dispatchLimit>1000000)throw Error('Invalid bounded dispatch limit');
  this.score=score;this.bindings=bindings;this.catalog=catalog;
  this.originalScriptMap=new Map();this.origins=[];
  for(const s of catalog.scripts){
   const identity=`${norm(s.kind)}:${s.member}`;
   // The internal extracted behavior 30 is distinct from main behavior 30.
   if(s.kind==='BehaviorScript'&&!s.file.startsWith('Scripts/'))continue;
   if(!this.originalScriptMap.has(identity))this.originalScriptMap.set(identity,s);
  }

  for(const a of Object.values(scoreActions.score_frame_actions)){
   const s=catalog.scripts.find(s=>s.file===a.script_file);
   if(!s||s.sha256!==a.source_sha256||s.member!==a.script_member)
    throw Error('CP55 original score-script provenance drift: '+a.script_file);
  }
  this.ports=new Map();this.active=new Map();this.input=[];this.over=null;
  this.started=false;this.stopped=false;this.frame=startFrame;this.startFrame=startFrame;
  this.frameRate=frameRate;this.tempoEvidence=tempoEvidence;
  this.scoreActions=scoreActions;this.frameScriptEvidence=frameScriptEvidence;this.scoreInstance=null;
  this.frameMs=Number.isFinite(frameRate)&&frameRate>0&&frameRate<=120?1000/frameRate:null;
  this.wallClockMs=0;this.accumulatorMs=0;this.render=render;
  this.dispatchLimit=dispatchLimit;this.dispatched=0;this.guard=0;this.serial=0;
  this.pendingGo=null;this.halted=null;this.log=[];this.maxLog=2000;
  this.startedSpanCounter=0;
 }
 entry(kind,detail={}){const item={n:++this.serial,frame:this.frame,kind,...clone(detail)};this.log.push(item);if(this.log.length>this.maxLog)this.log.shift();return item;}
 _block(code,detail={}){if(!this.halted){this.halted=blocked(code,detail);this.entry('STOP_MISSING_FIDELITY',{code,...detail});}return this.halted;}
 _cat(kind,id){return this.originalScriptMap.get(`${norm(kind)}:${Number(id)}`)||null;}
 /** Only native decompiled source handlers may be registered. A JS port is not proof of parity. */
 register(kind,id,name,implementation,{sourceSha256}={}){
  const s=this._cat(kind,id);
  if(!s||!s.handlers.some(h=>norm(h)===norm(name)))throw Error(`No original source handler: ${kind} ${id} ${name}`);
  if(sourceSha256!==undefined&&sourceSha256!==s.sha256)throw Error(`Source fingerprint changed: ${s.file}`);
  if(typeof implementation!=='function')throw Error('Executable function required');
  this.ports.set(key(kind,id,name),implementation);
  return this;
 }
 /** Frame-script message routing is a DIFFERENT dispatch origin from sprites. */
 registerFrameScript(castLib,member,name,implementation,{sourceSha256}={}){
  const acts=Object.values(this.scoreActions.score_frame_actions)
   .filter(x=>x.cast_lib===castLib&&x.script_member===member);
  if(!acts.length||!acts.some(a=>a.available_handlers.some(h=>norm(h)===norm(name))))
   throw Error(`No recovered frame-script handler ${castLib}:${member}.${name}`);
  const a=acts[0];
  if(sourceSha256!==undefined&&sourceSha256!==a.source_sha256)throw Error('Original frame script changed');
  if(typeof implementation!=='function')throw Error('Frame handler executable required');
  this.ports.set(`score:${castLib}:${member}:${norm(name)}`,implementation);
  return this;
 }
 _frameAction(frame){return this.scoreActions.score_frame_actions[String(frame)]||null;}
 _newFrameScript(frame){
  const a=this._frameAction(frame);
  if(!a){this.scoreInstance=null;return {status:'NO_FRAME_SCRIPT'};}
  const old=this.scoreInstance;
  if(old&&old.entry.script_detail_index===a.script_detail_index&&old.entry.source_sha256===a.source_sha256)
   return {status:'FRAME_SCRIPT_PERSISTENT'};
  this.scoreInstance={entry:a,state:{},createdAt:frame};
  this.entry('AUTHORED_FRAME_SCRIPT_CREATED',{frame,script:a.script_file,member:a.script_member});
  return this._frameInvoke('new');
 }
 _frameInvoke(name,payload={}){
  const instance=this.scoreInstance;if(!instance)return {status:'NO_FRAME_SCRIPT'};
  const a=instance.entry;
  if(!a.available_handlers.some(h=>norm(h)===norm(name)))return {status:'NO_AUTHORED_HANDLER'};
  const f=this.ports.get(`score:${a.cast_lib}:${a.script_member}:${norm(name)}`);
  if(!f)return this._block('ORIGINAL_SCORE_HANDLER_NOT_YET_PORTED',{
   frame:this.frame,cast_lib:a.cast_lib,script_member:a.script_member,
   source_file:a.script_file,source_sha256:a.source_sha256,name});
  if(++this.dispatched>this.dispatchLimit)return this._block('EVENT_DISPATCH_BUDGET_EXCEEDED');
  this.entry('AUTHORED_SCORE_HANDLER_CALL',{script:a.script_file,name});
  try{
   const binding={slot:null,script:a.script_member,state:instance.state};
   const result=f(this._context(binding,name,payload),instance.state,payload);
   if(result&&typeof result.then==='function')return this._block('ASYNC_SCORE_HANDLER_UNSUPPORTED');
   if(this.halted)return this.halted;
   this.entry('AUTHORED_SCORE_HANDLER_RETURN',{name,controlTransfer:!!this.pendingGo});
   return {status:'FRAME_HANDLER_EXECUTED',result};
  }catch(e){return this._block('ORIGINAL_FRAME_SCRIPT_THROW',{source:a.script_file,name,error:String(e?.stack||e)});}
 }
 audit(){let implemented=0;const missing=[];
  for(const s of this.catalog.scripts)for(const h of s.handlers){
   const k=key(s.kind,s.member,h);
   if(this.ports.has(k))implemented++;else missing.push({script:s.file,member:s.member,handler:h});
  }
  const framePorts=[...this.ports.keys()].filter(x=>x.startsWith('score:'));
  const demandedScoreHandlers=[];
  const visited=new Set();
  for(const a of Object.values(this.scoreActions.score_frame_actions))for(const h of a.available_handlers){
   const k=`score:${a.cast_lib}:${a.script_member}:${norm(h)}`;
   if(!visited.has(k)){visited.add(k);if(!this.ports.has(k))demandedScoreHandlers.push({frame:a.frame,script:a.script_file,handler:h});}
  }
  return {original_scripts:this.catalog.scripts.length,source_handlers:this.catalog.handler_count,
   identifiedOriginalScoreFrameHandlers:visited.size,implementedOriginalScoreFrameHandlerPorts:framePorts.length,
   unimplementedOriginalScoreFrameHandlers:demandedScoreHandlers,
   ported:implemented,missing:missing.length,unported:missing,
   nativeDirector7EquivalenceProven:false,
   nativeScoreFrameActionsRecovered:Object.keys(this.scoreActions.score_frame_actions).length,
   originalScoreActionIntervals:this.scoreActions.interval_count,
   frameScriptsVerified:false,cp166ObservedFrameActions:this.frameScriptEvidence?.activeExitFrame??[],
   sourceRenderingVerified:false,originalRNGReproduced:false};
 }
 _bindings(frame){const layers=this.score.frames[String(frame)]||[];
  const bySlot=new Map(layers.map(x=>[x.slot,x]));
  const arr=[];
  for(const b of (this.bindings.bindings[String(frame)]||[])){
   if(!b.dispatch_eligible)continue;
   if(!bySlot.has(b.slot)||bySlot.get(b.slot).member!==b.sprite_cast_member)throw Error(`CP84/85 source mismatch at frame=${frame} slot=${b.slot}`);
   const s=this._cat('BehaviorScript',b.script_member);
   if(!s||s.sha256!==b.source_sha256)throw Error(`Behavior source sha drift at frame=${frame} slot=${b.slot}`);
   arr.push({slot:b.slot,script:b.script_member,cast:b.sprite_cast_member,
    sha:s.sha256,source:s.file});
  }
  arr.sort((a,b)=>a.slot-b.slot);
  return arr;
 }
 _context(binding,event,payload){const engine=this;
  return {frame:this.frame,slot:binding?.slot??null,spriteNum:binding?.slot??null,
   script:binding?.script??1,event,payload:clone(payload),instance:binding?.state??null,
   go(target){return engine.go(target);},sendSprite(slot,name,args={}){return engine.sendSprite(slot,name,args);},
   sendAllSprites(name,args={}){return engine.sendAllSprites(name,args);},
   stopMovie(){engine.stopRequested=true;},
   // Application runtime owns these: the Director event loop does not invent them.
   sourceScore:engine.score,sourceBindings:engine.bindings};
 }
 _invoke(kind,id,name,binding=null,payload={}){
  if(this.halted)return this.halted;
  const s=this._cat(kind,id);
  if(!s||!s.handlers.some(h=>norm(h)===norm(name)))return {status:'NO_AUTHORED_HANDLER'};
  const k=key(kind,id,name),fn=this.ports.get(k);
  if(!fn)return this._block('ORIGINAL_LINGO_HANDLER_UNPORTABLE_OR_UNIMPLEMENTED',
   {kind,id,name,original_file:s.file,sha256:s.sha256});
  if(++this.dispatched>this.dispatchLimit)return this._block('EVENT_DISPATCH_BUDGET_EXCEEDED');
  this.entry('CALL',{script:s.file,id,handler:name,slot:binding?.slot??null});
  try{
   const result=fn(this._context(binding,name,payload),binding?.state??null,payload);
   if(result&&typeof result.then==='function')return this._block('ASYNC_HANDLER_UNSUPPORTED',{kind,id,name});
   if(this.halted)return this.halted;
   this.entry('RETURN',{id,handler:name,slot:binding?.slot??null,pending:!!this.pendingGo});
   return {status:'EXECUTED',result};
  }catch(e){return this._block('SOURCE_HANDLER_THROW',{kind,id,name,error:String(e?.stack||e)});}
 }
 _movie(name,payload={}){return this._invoke('MovieScript',1,name,null,payload);}
 _deliver(name,payload={}, {movie=true,sprites=true}={}){
  // CP55/CP93 recovered 20 exact original source script intervals, including
  // the frame114/126/130/149 scripts CP166 saw as anonymous score member 0.
  if(this.halted)return this.halted;
  if(['exitFrame','prepareFrame','enterFrame'].includes(name)){
   const r=this._frameInvoke(name,payload);
   if(r.status==='BLOCKED'||this.pendingGo||this.stopRequested)return r;
  }
  if(sprites){for(const b of [...this.active.values()].sort((a,b)=>a.slot-b.slot)){
   const r=this._invoke('BehaviorScript',b.script,name,b,payload);
   if(r.status==='BLOCKED'||this.pendingGo||this.stopRequested)return r;
  }}
  if(movie&&!this.pendingGo&&!this.stopRequested)return this._movie(name,payload);
  return {status:'DELIVERED'};
 }
 _create(frame){for(const b of this._bindings(frame)){
   b.state={spriteNum:b.slot};b.instanceId=++this.startedSpanCounter;
   this.active.set(b.slot,b);
   this.entry('SPRITE_CREATED',{slot:b.slot,cast:b.cast,script:b.script,instanceId:b.instanceId});
   const r=this._invoke('BehaviorScript',b.script,'new',b);
   if(r.status==='BLOCKED'||this.pendingGo)return r;
  }return {status:'CREATED'};}
 _beginAll(){for(const b of [...this.active.values()].sort((a,b)=>a.slot-b.slot)){
   const r=this._invoke('BehaviorScript',b.script,'beginSprite',b);
   if(r.status==='BLOCKED'||this.pendingGo)return r;
  }return {status:'BEGUN'};}
 start(){if(this.started)return blocked('MOVIE_ALREADY_STARTED');if(this.halted)return this.halted;
  this.started=true;this.entry('PREPARE_MOVIE');let r=this._movie('prepareMovie');if(r.status==='BLOCKED')return r;
  // Startup order from the recovered Director documentation: prepareMovie,
  // prepareFrame, beginSprite, startMovie. D7 implementation beyond this order
  // must still be verified in an authentic execution trace.
  this.entry('INITIAL_PREPARE_FRAME');r=this._movie('prepareFrame');if(r.status==='BLOCKED')return r;
  if(this.pendingGo)return this._block('STARTUP_GO_ORDER_UNVERIFIED');
  r=this._newFrameScript(this.frame);if(r.status==='BLOCKED')return r;
  r=this._create(this.frame);if(r.status==='BLOCKED')return r;
  r=this._beginAll();if(r.status==='BLOCKED')return r;
  r=this._movie('startMovie');if(r.status==='BLOCKED')return r;
  r=this._draw();if(r.status==='BLOCKED')return r;
  r=this._deliver('enterFrame');if(r.status==='BLOCKED')return r;
  this.entry('MOVIE_STARTED');return {status:'STARTED',frame:this.frame};
 }
 _draw(){this.entry('DRAW_BETWEEN_PREPARE_AND_ENTER',{nativeRenderer:false});if(!this.render)return {status:'DRAW_NOT_PROVIDED'};
  try{this.render({frame:this.frame,active:this.inspectActive(),score:this.score});return {status:'DRAW_CALLED'};}
  catch(e){return this._block('DRAW_HOOK_FAILED',{error:String(e)});}}
 go(target){if(!this.started)return this._block('GO_BEFORE_START');
  if(this.pendingGo)return this._block('MULTIPLE_CONTROL_TRANSFER_IN_ONE_EVENT',{old:this.pendingGo,target});
  let dest;
  if(typeof target==='number'&&Number.isInteger(target))dest=target;
  else if(typeof target==='string'&&/^(the frame|current)$/i.test(target.trim()))dest=this.frame;
  else if(typeof target==='string'&&/^the frame\s*\+\s*1$/i.test(target.trim()))dest=this.frame+1;
  else if(typeof target==='string')dest=this.bindings.labels[norm(target)];
  if(!Number.isInteger(dest)||!this.score.frames[String(dest)])return this._block('UNRESOLVED_ORIGINAL_GO_DESTINATION',{target});
  this.pendingGo={from:this.frame,to:dest,expression:target,source:'registered original Lingo handler'};
  this.entry('CONTROL_TRANSFER_QUEUED',this.pendingGo);return {status:'GO_QUEUED',to:dest};
 }
 _changeFrame(dest,skippedExit){
  const future=this._bindings(dest);const newMap=new Map();const newlyCreated=new Set();
  // Original Director bindings and cast do not prove span continuity if a
  // same-cast replacement occurs at a keyframe. CP85 only holds frame snapshots.
  // This conservative identity is explicit and checked against CP161 logs.
  for(const b of future){const old=this.active.get(b.slot);
   if(old&&old.script===b.script&&old.cast===b.cast&&old.sha===b.sha){newMap.set(b.slot,old);}
   else{b.state={spriteNum:b.slot};b.instanceId=++this.startedSpanCounter;newMap.set(b.slot,b);newlyCreated.add(b.slot);}}
  for(const old of [...this.active.values()].sort((a,b)=>a.slot-b.slot)){
   if(newMap.get(old.slot)!==old){const r=this._invoke('BehaviorScript',old.script,'endSprite',old);
    if(r.status==='BLOCKED')return r;if(this.pendingGo)return this._block('GO_DURING_ENDSPRITE_ORDER_UNVERIFIED');this.entry('SPRITE_EXPIRED',{slot:old.slot,instanceId:old.instanceId});}
  }
  if(this.over!==null&&!newMap.has(this.over))this.over=null;
  this.active=newMap;this.frame=dest;
  const frameScriptReady=this._newFrameScript(dest);if(frameScriptReady.status==='BLOCKED')return frameScriptReady;
  for(const b of [...this.active.values()].sort((a,b)=>a.slot-b.slot)){
   if(!newlyCreated.has(b.slot))continue;
   this.entry('SPRITE_CREATED',{slot:b.slot,instanceId:b.instanceId,cast:b.cast,script:b.script});
   let r=this._invoke('BehaviorScript',b.script,'new',b);if(r.status==='BLOCKED')return r;if(this.pendingGo)return this._block('GO_DURING_NEW_ORDER_UNVERIFIED');
   r=this._invoke('BehaviorScript',b.script,'beginSprite',b);if(r.status==='BLOCKED')return r;if(this.pendingGo)return this._block('GO_DURING_BEGINSPRITE_ORDER_UNVERIFIED');
  }
  if(skippedExit)this.entry('EXIT_FRAME_BYPASSED_AFTER_GO');
  this.entry('STEP_FRAME');let r=this._movie('stepFrame');if(r.status==='BLOCKED')return r;
  r=this._deliver('prepareFrame');if(r.status==='BLOCKED')return r;
  r=this._draw();if(r.status==='BLOCKED')return r;
  r=this._deliver('enterFrame');if(r.status==='BLOCKED')return r;
  return {status:'FRAME_ENTERED',frame:this.frame};
 }
 _applyPending(){const p=this.pendingGo;this.pendingGo=null;
  // Native go interrupts the current event dispatch and does not send the
  // interrupted frame another exitFrame before switching (ScummVM Score).
  const r=this._changeFrame(p.to,true);
  if(r.status==='BLOCKED')return r;
  this.entry('CONTROL_TRANSFER_APPLIED',p);return {status:'GO_APPLIED',frame:this.frame,from:p.from};
 }
 /** Native elapsed wall clock does not imply a certified original movie tempo. */
 advanceTime(deltaMs){if(!this.frameMs||!this.tempoEvidence)return blocked('ORIGINAL_TEMPO_METADATA_NOT_VERIFIED');
  if(!Number.isFinite(deltaMs)||deltaMs<0||deltaMs>60000)return blocked('INVALID_ELAPSED_TIME');
  this.accumulatorMs+=deltaMs;let ticks=0,last;
  while(this.accumulatorMs>=this.frameMs&&ticks<240){this.accumulatorMs-=this.frameMs;last=this.step();ticks++;if(last.status==='BLOCKED')return last;}
  return {status:'TIMED_ADVANCED',ticks,last};
 }
 step(){if(!this.started)return blocked('MOVIE_NOT_STARTED');if(this.halted)return this.halted;
  if(this.stopped)return blocked('MOVIE_STOPPED');if(++this.guard>this.dispatchLimit)return this._block('FRAME_CYCLE_BUDGET_EXCEEDED');
  if(this.pendingGo)return this._applyPending();
  let r=this._deliver('exitFrame');if(r.status==='BLOCKED')return r;
  if(this.stopRequested)return this.stop();
  if(this.pendingGo)return this._applyPending();
  const next=this.frame+1;
  if(!this.score.frames[String(next)])return this.stop();
  this._arrivalIds=null;
  // Here the exitFrame event has already run, so this transition is not go().
  // _changeFrame will reuse contiguous active sprite instances.
  return this._changeFrame(next,false);
 }
 inspectActive(){return [...this.active.values()].sort((a,b)=>a.slot-b.slot).map(b=>({slot:b.slot,script:b.script,cast:b.cast,instanceId:b.instanceId}));}
 sendSprite(slot,name,payload={}){const b=this.active.get(Number(slot));if(!b)return blocked('NO_ACTIVE_SPRITE',{slot});return this._invoke('BehaviorScript',b.script,name,b,payload);}
 sendAllSprites(name,payload={}){return this._deliver(name,payload,{sprites:true,movie:false});}
 dispatchMouse(type,slot,payload={}){
  if(!this.started||this.halted||this.stopped)return blocked('RUNTIME_NOT_READY');
  const names=new Set(['mouseDown','mouseUp','rightMouseDown','rightMouseUp']);
  if(!names.has(type))return blocked('UNKNOWN_MOUSE_EVENT',{type});
  if(slot!==null&&!this.active.has(slot))return blocked('NO_AUTHORED_SPRITE_HIT',{slot,frame:this.frame});
  const b=slot===null?null:this.active.get(slot);
  let result=b?this._invoke('BehaviorScript',b.script,type,b,payload):{status:'NO_AUTHORED_HANDLER'};
  if(result.status==='BLOCKED'||this.pendingGo)return result;
  const movieResult=this._movie(type,payload);
  if(movieResult.status==='BLOCKED')return movieResult;
  this.entry('INPUT_DISPATCHED',{type,slot});
  return {status:'INPUT_DISPATCHED',spriteResult:result.status,movieResult:movieResult.status};
 }
 mouseDown(slot,payload={}){return this.dispatchMouse('mouseDown',slot,payload);}
 mouseUp(slot,payload={}){return this.dispatchMouse('mouseUp',slot,payload);}
 keyboard(type,payload={}){if(!['keyDown','keyUp'].includes(type))return blocked('UNKNOWN_KEY_EVENT');
  if(!this.started||this.halted)return blocked('RUNTIME_NOT_READY');
  return this._deliver(type,payload,{sprites:false,movie:true});}
 idle(){if(!this.started||this.halted)return blocked('RUNTIME_NOT_READY');
  return this._deliver('idle');}
 timeOut(){if(!this.started||this.halted)return blocked('RUNTIME_NOT_READY');
  return this._movie('timeOut');}
 movieMessage(name,payload={}){if(!this.started||this.halted)return blocked('RUNTIME_NOT_READY');
  return this._movie(name,payload);}
 mouseMove(slot){if(!this.started||this.halted)return blocked('RUNTIME_NOT_READY');
  if(slot!==null&&!this.active.has(slot))return blocked('MOUSE_HITTEST_REQUIRES_SOURCE_SPRITE',{slot});
  if(this.over!==slot){if(this.over!==null){let r=this.sendSprite(this.over,'mouseLeave');if(r.status==='BLOCKED')return r;}
   this.over=slot;if(slot!==null){const r=this.sendSprite(slot,'mouseEnter');if(r.status==='BLOCKED')return r;}}
  return slot===null?{status:'MOUSE_OUTSIDE'}:this.sendSprite(slot,'mouseWithin');
 }
 stop(){if(!this.started||this.stopped)return blocked('NO_RUNNING_MOVIE');
  for(const b of [...this.active.values()].sort((a,b)=>a.slot-b.slot)){
   const r=this._invoke('BehaviorScript',b.script,'endSprite',b);if(r.status==='BLOCKED')return r;
  }
  const r=this._movie('stopMovie');if(r.status==='BLOCKED')return r;
  this.active.clear();this.stopped=true;this.entry('STOP_MOVIE');return {status:'STOPPED'};
 }
 getState(){return {frame:this.frame,started:this.started,stopped:this.stopped,
  pendingGo:this.pendingGo,halted:this.halted,ports:this.ports.size,
  sourceScripts:this.catalog.scripts.length,sourceHandlers:this.catalog.handler_count,
  active:this.inspectActive(),trace:this.log.slice()};}
}
root.GundamDirector7RuntimeCP175={Director7EventRuntime175};
})(typeof window!=='undefined'?window:globalThis);
