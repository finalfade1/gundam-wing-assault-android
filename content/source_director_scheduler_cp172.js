/* CP172 — bounded, source-indexed Director SCORE EVENT SCHEDULER.
 * Runtime source: recovered original Score CP84, authored behavior links CP85,
 * CP168 source handlers and CP170 single shared native grid/combat encounter.
 * Does not claim to emulate Adobe's event dispatch, timers, score scripts,
 * film loops, palette, or its go()/post-combat return semantics.
 * Sequential playback is EXPLICIT EXPERIMENTAL mode, not certified playback.
 * All real damage is evaluated once by unchanged CP85/CP168, checked by CP170.
 */
(function(root){'use strict';
const cp=x=>JSON.parse(JSON.stringify(x));
const fail=(code,extra={})=>({status:'BLOCKED',code,...extra});
const GOTO_NAMES=new Set(['weaponselect','winner','gridplay','gundamwin','botwin']);
class DirectorScoreScheduler172 {
 constructor(bridge,score,sourceBindings,{allowScorePlayback=false}={}){
  if(!bridge?.opened||bridge.committed||bridge.combat?.phase!=='WEAPON' || !score?.frames || !sourceBindings?.bindings || !sourceBindings?.labels)throw Error('CP172 needs a newly opened ORIGINAL CP170 encounter in WEAPON phase and CP84/85');
  if(sourceBindings.labels.weaponselect!==114||sourceBindings.labels.winner!==146||sourceBindings.labels.gridplay!==89)throw Error('CP172 native source labels mismatch');
  if(typeof allowScorePlayback!=='boolean')throw Error('CP172 experimental playback must be explicit boolean');
  this.bridge=bridge;this.score=score;this.bindings=sourceBindings;this.allowScorePlayback=allowScorePlayback;
  this.frame=114;this.tickCount=0;this.pending=null;this.trace=[];this.seq=0;
  this.state='WEAPON_INPUT';this.damageCommitted=false;this.lastError=null;
  this.expectedCombatSequence=bridge.combat.sequence;this.expectedCombatPhase='WEAPON';
  this.active=new Map();this.enterFrame(114,true);
 }
 event(kind,data={}) {const v={seq:++this.seq,kind,frame:this.frame,...cp(data)};this.trace.push(v);if(this.trace.length>600)this.trace.shift();return v;}
 activeBindings(frame){const rows=this.bindings.bindings[String(frame)]||[];
  return rows.filter(x=>{const layer=this.score.frames[String(frame)]?.find(v=>v.slot===x.slot);return x.dispatch_eligible===true&&layer?.member===x.sprite_cast_member;})
   .map(x=>({slot:x.slot,script:x.script_member,cast:x.sprite_cast_member,sha256:x.source_sha256,source:x.source_filename}));
 }
 enterFrame(next,initial=false){if(!Number.isInteger(next)||!this.score.frames[String(next)])throw Error('Original frame absent: '+next);
  const future=new Map(this.activeBindings(next).map(v=>[v.slot,v]));
  for(const [slot,old] of this.active){const now=future.get(slot);
   if(!now||now.script!==old.script||now.cast!==old.cast||now.sha256!==old.sha256)
    this.event('endSprite_DETECTED_NOT_DISPATCHED',{slot,script:old.script,cast:old.cast,reason:'ORIGINAL_SCORE_SPAN_EXIT'});
  }
  const prior=this.active;this.frame=next;this.active=future;
  for(const [slot,now] of future){const old=prior.get(slot);
   if(!old||now.script!==old.script||now.cast!==old.cast||now.sha256!==old.sha256)
    this.event('beginSprite_DETECTED_NOT_DISPATCHED',{slot,script:now.script,cast:now.cast,reason:'ORIGINAL_SCORE_SPAN_ENTRY'});
  }
  this.event('scoreFrame',{initial,source_score_only:true,origin:'CP84/CP85'});
 }
 inspectBindings(){return Array.from(this.active.values()).map(x=>({...x}));}
 lookup(slot,script){const x=this.active.get(slot),source=this.bridge.binding.match(this.frame,slot,script);
  if(!x||x.script!==script||source.status!=='SOURCE_BINDING_VERIFIED'||x.sha256!==source.source_sha256)return fail('EXPIRED_OR_UNVERIFIED_ORIGINAL_BEHAVIOR',{frame:this.frame,slot,script});
  return {status:'VERIFIED',source};
 }
 queueNavigation(record,origin){const ops=record?.stage_effects_NOT_executed;
  if(!Array.isArray(ops))return fail('ORIGINAL_HANDLER_OPERATIONS_MISSING');
  const found=ops.filter(v=>v.op==='go');
  if(found.length!==1)return fail('AMBIGUOUS_ORIGINAL_GO_SEQUENCE',{count:found.length,origin});
  const nav=found[0];if(nav.target!=='the frame + 1'&&(!GOTO_NAMES.has(String(nav.target).toLowerCase())||!Number.isInteger(this.bindings.labels[String(nav.target).toLowerCase()])))return fail('UNSUPPORTED_GO_TARGET',{target:nav.target});
  if(this.pending)return fail('NAVIGATION_ALREADY_QUEUED');
  // CP168 retained the initial WEAPON sourceFrame=114 even for Battle() at frame130.
  // Director's `go(the frame + 1)` is relative to the *executing current frame*,
  // not the historical session's first frame. Never use that stale session field.
  this.pending={kind:'go',target:nav.target,call_frame:this.frame,origin,
   source_frame_recorded:nav.source_frame??null,from_original_script:true,
   corrected_runtime_pc:nav.target==='the frame + 1'&&nav.source_frame!==undefined&&nav.source_frame!==this.frame};
  this.event('go_QUEUED_CONTROL_TRANSFER',{...this.pending});return {status:'NAVIGATION_QUEUED',pending:cp(this.pending)};
 }
 verifyStable(){if(this.bridge.committed&& !this.damageCommitted)return fail('BRIDGE_EXTERNALLY_COMMITTED');
  if(this.bridge.combat.sequence!==this.expectedCombatSequence||this.bridge.combat.phase!==this.expectedCombatPhase)return fail('EXTERNAL_COMBAT_HANDLER_CHANGED_SOURCE_STATE',{expected_sequence:this.expectedCombatSequence,actual_sequence:this.bridge.combat.sequence});
  if(this.state==='WEAPON_INPUT'&&this.bridge.combat.phase!=='WEAPON')return fail('COMBAT_PHASE_CHANGED_OUTSIDE_SCHEDULER');
  if(this.state==='STANCE_INPUT'&&this.bridge.combat.phase!=='WEAPON_SELECTED')return fail('COMBAT_PHASE_CHANGED_OUTSIDE_SCHEDULER');
  if(this.state==='GO_PENDING'&&this.bridge.combat.phase==='IDLE')return fail('COMBAT_UNEXPECTEDLY_RESET');
  return null;
 }
 weapon(channel,directorRandom3){const blocked=this.verifyStable();if(blocked)return blocked;
  if(this.state!=='WEAPON_INPUT'||this.frame!==114||this.pending)return fail('WRONG_DIRECTOR_WEAPON_PHASE');
  const b=this.lookup(channel,15);if(b.status==='BLOCKED')return b;
  if(!Number.isInteger(directorRandom3)||directorRandom3<1||directorRandom3>3)return fail('EXPLICIT_RANDOM3_OUTCOME_REQUIRED');
  const r=this.bridge.weapon(channel,directorRandom3);if(r.status!=='SOURCE_BOUND_HANDLER_EXECUTED')return r;
  const queued=this.queueNavigation(r.record,'WeaponButtonScript.mouseDown');
  if(queued.status==='BLOCKED')throw Error('CP172 internal validation failed after original weapon handler: '+queued.code);
  this.expectedCombatSequence=this.bridge.combat.sequence;this.expectedCombatPhase='WEAPON_SELECTED';
  this.state='GO_PENDING';this.event('ORIGINAL_WEAPON_HANDLER_DISPATCHED',{channel,binding:b.source,random3:directorRandom3});
  return {status:'SOURCE_WEAPON_DISPATCHED',weapon:r.record.gGundamWeapon,botWeapon:r.record.gBotWeapon,queued};
 }
 tick(){const blocked=this.verifyStable();if(blocked)return blocked;
  if(this.state==='RETURN_RUNTIME_UNVERIFIED'||this.state==='HALTED')return fail('NO_VERIFIED_RETURN_TO_GRID_NAVIGATION');
  if(this.tickCount>=400)return this.stop('TICK_BUDGET_EXCEEDED');
  this.tickCount++;
  if(this.pending){const p=this.pending;this.pending=null;
   const target=p.target==='the frame + 1'?p.call_frame+1:this.bindings.labels[String(p.target).toLowerCase()];
   if(!Number.isInteger(target)||!this.score.frames[String(target)])return this.stop('SOURCE_GO_TARGET_NOT_PRESENT');
   this.enterFrame(target);this.event('go_APPLIED_TO_SCORE_INDEX_NOT_NATIVE_DIRECTOR',{request:p,target});
   if(this.bridge.combat.phase==='RESOLVED')this.state='DAMAGE_READY';
   else if(target===130&&this.bridge.combat.phase==='WEAPON_SELECTED')this.state='STANCE_INPUT';
   else if(target===115&&this.bridge.combat.phase==='WEAPON_SELECTED')this.state='SCORE_PLAYBACK_UNVERIFIED';
   return {status:'SOURCE_GO_APPLIED_TO_SCORE',frame:this.frame,live: this.inspectBindings(),director_runtime_emulated:false};
  }
  if(this.state==='DAMAGE_READY')return fail('EXPLICIT_CHECKED_DAMAGE_COMMIT_REQUIRED');
  if(this.state==='STANCE_INPUT')return fail('ORIGINAL_ATTACK_BUTTON_INPUT_REQUIRED');
  if(this.state==='SCORE_PLAYBACK_UNVERIFIED'){
   if(!this.allowScorePlayback)return fail('ORIGINAL_FRAME_CLOCK_AND_EXITFRAME_UNVERIFIED',{frame:this.frame,next_candidate:this.frame+1});
   // This is a source-score stepping experiment ONLY. Director's true enterFrame,
   // exitFrame, film loops, sprite events and 130 entry scheduling are not proven.
   if(this.frame>=130)return this.stop('NO_FURTHER_AUTHORED_INTERACTIVE_FRAME');
   this.enterFrame(this.frame+1);this.event('RESEARCH_SCORE_SEQUENTIAL_ADVANCE_ONLY',{native_time_unverified:true,handlers_executed:false});
   if(this.frame===130){this.state='STANCE_INPUT';return {status:'RESEARCH_STANCE_FRAME_REACHED',frame:130,source_clock_verified:false};}
   return {status:'RESEARCH_SCORE_FRAME_ADVANCED',frame:this.frame,source_clock_verified:false};
  }
  return fail('NO_PENDING_SOURCE_EVENT',{state:this.state});
 }
 attack(channel){const blocked=this.verifyStable();if(blocked)return blocked;
  if(this.state!=='STANCE_INPUT'||this.frame!==130||this.pending)return fail('WRONG_DIRECTOR_ATTACK_PHASE');
  const b=this.lookup(channel,17);if(b.status==='BLOCKED')return b;
  const r=this.bridge.resolve({stanceChannel:channel});if(r.status!=='SOURCE_BOUND_HANDLER_EXECUTED')return r;
  const queued=this.queueNavigation(r.record,'AttackButtonScript.mouseDown -> Battle');
  if(queued.status==='BLOCKED')throw Error('CP172 attack source action missing go: '+queued.code);
  this.expectedCombatSequence=this.bridge.combat.sequence;this.expectedCombatPhase='RESOLVED';
  this.state='GO_PENDING';this.event('ORIGINAL_ATTACK_HANDLER_DISPATCHED',{channel,binding:b.source});
  return {status:'SOURCE_ATTACK_RESOLVED',result:cp(this.bridge.combat.result),queued};
 }
 tie(){const blocked=this.verifyStable();if(blocked)return blocked;
  if(this.state!=='SCORE_PLAYBACK_UNVERIFIED'||this.bridge.combat.phase!=='WEAPON_SELECTED'||this.bridge.combat.session.gGundamWeapon!==this.bridge.combat.session.gBotWeapon)return fail('TIE_HANDLER_NOT_APPLICABLE');
  // Script 24 is recovered but isn't tied to a CP85 sprite binding. It cannot
  // be called as though a verified native exitFrame had already fired.
  return fail('TIE_TESTER_EXITFRAME_DISPATCH_NOT_YET_VERIFIED',{script:'BehaviorScript 24 - Tie Tester.ls',candidate_label:'winner'});
 }
 commit(){if(this.state!=='DAMAGE_READY'||this.pending)return fail('NO_VERIFIED_COMBAT_RESULT_TO_COMMIT');
  if(this.damageCommitted)return fail('DAMAGE_ALREADY_COMMITTED');
  const r=this.bridge.commit();if(r.status!=='SOURCE_RESULT_APPLIED_ONCE')return r;
  this.damageCommitted=true;this.state='RETURN_RUNTIME_UNVERIFIED';
  this.event('SOURCE_DAMAGE_APPLIED_ONCE',{result:r.combat_result,go_gridplay_NOT_executed:true});
  return {status:'CHECKED_DAMAGE_COMMITTED_RETURN_BLOCKED',result:r.combat_result,
   frame:this.frame,reason:'Back to Grid Script go(GridPlay) suffix/retreat/event timing are not certified; do not invent next turn'};
 }
 stop(code){this.state='HALTED';this.lastError=code;return fail(code);}
 inspect(){return cp({checkpoint:172,state:this.state,frame:this.frame,pending:this.pending,
  active:this.inspectBindings(),tickCount:this.tickCount,allowScorePlayback:this.allowScorePlayback,
  score_stage:[432,330],damageCommitted:this.damageCommitted,lastError:this.lastError,
  combatPhase:this.bridge.combat.phase,trace:this.trace,
  detector_only_begin_end_sprite:true,source_score_clock_NOT_certified:true,
  original_Director_interpreter_executed:false,full_gameplay_cycle_unverified:true});}
}
root.GundamDirectorSchedulerCP172={DirectorScoreScheduler172};
})(typeof window!=='undefined'?window:globalThis);
