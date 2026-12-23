/* CP173: faithful Lingo *operations* and source-score bounded continuation.
 * Reuses CP168 FindWinner, CP170 checked armor commit, CP172 native-score
 * event queue, and CP86 original movement. Never implements a fake AI.
 * RESEARCH mode is explicitly needed wherever original Director callback
 * ordering/go() resumption is not proven by an historical runtime trace.
 */
(function(root){'use strict';
const copy=x=>JSON.parse(JSON.stringify(x));
const blocked=(code,extra={})=>({status:'BLOCKED',code,...extra});
class SourceContinuation173 {
 constructor(scheduler,{researchDispatch=false}={}){
  if(!scheduler || !scheduler.bridge?.opened || !scheduler.score?.frames || !scheduler.bindings?.bindings ||
     !root.GundamDirectorSchedulerCP172)throw Error('CP173 requires the existing CP172 native encounter; no new combat engine');
  if(typeof researchDispatch!=='boolean')throw Error('Explicit researchDispatch boolean required');
  this.s=scheduler;this.bridge=scheduler.bridge;this.grid=scheduler.bridge.grid;
  // A consequential CP170 research caveat: sourceTurn was user-injected and
  // previously accepted even if it disagreed with the CP86 collision's turn.
  // Lingo's MOVEIT sets gTurn BEFORE Checkforbattle; CP173 refuses to plan
  // original retreat from a hypothetical, contradictory turn.
  if(this.bridge.baseline?.gridTurn!==this.bridge.combat.session?.gTurn)
   throw Error('CP173 refuses injected gTurn that differs from the original-grid collision. Reopen with CP86 gTurn.');
  this.researchDispatch=researchDispatch;this.phase='BEFORE_RESULT';this.trace=[];this.seq=0;
  this.choice=null;this.returnPlan=null;this.returnApplied=false;
 }
 log(op,data={}){const event={seq:++this.seq,op,frame:this.s.frame,phase:this.phase,...copy(data)};
  this.trace.push(event);if(this.trace.length>250)this.trace.shift();return event;}
 readiness(){if(!this.bridge.opened)return blocked('NO_NATIVE_SOURCE_ENCOUNTER');
  if(this.s.bridge!==this.bridge)return blocked('DIFFERENT_ENCOUNTER_BOUND');return null;}
 /* The authored Tie Tester.exitFrame is script 24, but CP85 sprite tables DO
  * NOT prove that Director dispatched it on any individual score frame.
  * Manually calling it here is explicitly an experiment, not a runtime trace.
  */
 researchTieExitFrame(){const x=this.readiness();if(x)return x;
  if(!this.researchDispatch||!this.s.allowScorePlayback)return blocked('TIE_EXITFRAME_NATIVE_DISPATCH_UNPROVEN');
  if(this.s.state!=='SCORE_PLAYBACK_UNVERIFIED'||this.s.frame<115||this.s.frame>129||
     this.bridge.combat.phase!=='WEAPON_SELECTED')return blocked('TIE_TESTER_NOT_IN_AUTHORED_RESEARCH_INTERVAL');
  const c=this.bridge.combat.session;
  if(c.gGundamWeapon!==c.gBotWeapon)return blocked('SOURCE_TIE_CONDITION_FALSE');
  if(this.s.pending)return blocked('CONTROL_TRANSFER_ALREADY_PENDING');
  const r=this.bridge.resolve();if(r.status!=='SOURCE_COMBAT_RESOLVED')return r;
  const go=r.record.stage_effects_NOT_executed.filter(v=>v.op==='go');
  if(go.length!==1||go[0].target!=='winner')throw Error('Original Tie Tester source-translation drift: require exactly one winner go');
  const queued=this.s.queueNavigation(r.record,'RESEARCH_INVOKED_Tie Tester.exitFrame');
  if(queued.status!=='NAVIGATION_QUEUED')throw Error('Tie navigation not queued');
  this.s.expectedCombatSequence=this.bridge.combat.sequence;this.s.expectedCombatPhase='RESOLVED';this.s.state='GO_PENDING';
  this.log('RESEARCH_EXPLICIT_ORIGINAL_TIE_HANDLER',{handler:'BehaviorScript 24 - Tie Tester.ls',native_callback_proven:false,go:'winner',result:this.bridge.combat.result});
  return {status:'RESEARCH_TIE_RESULT_QUEUED',native_callback_proven:false,queued};
 }
 /* Advance only a saved SCORE index, never a claimed Adobe frame clock.
  * The earlier experimental CP172 transition/guard remains the sole owner of
  * weapon and attack event dispatch and damage.
  */
 researchReachContinueScreen(){const x=this.readiness();if(x)return x;
  if(!this.researchDispatch||!this.s.allowScorePlayback)return blocked('NATIVE_RESULT_FRAME_TIMING_UNVERIFIED');
  if(this.phase!=='BEFORE_RESULT'||!this.bridge.committed||!this.s.damageCommitted||
     this.s.state!=='RETURN_RUNTIME_UNVERIFIED'||this.s.pending)return blocked('CHECKED_DAMAGE_COMMIT_AND_GO_REQUIRED');
  if(!Number.isInteger(this.s.frame)||this.s.frame<131||this.s.frame>149)return blocked('UNEXPECTED_ORIGINAL_POST_BATTLE_SCORE_POSITION');
  if(this.bridge.combat.phase!=='RESOLVED')return blocked('ORIGINAL_COMBAT_NOT_RESOLVED');
  const from=this.s.frame,all=[];
  for(let f=from+1;f<=149;f++){
   if(!this.s.score.frames[String(f)])return blocked('NATIVE_SCORE_FRAME_MISSING',{f});
   all.push(f);
  }
  const b=this.bridge.binding.match(149,51,19);if(b.status!=='SOURCE_BINDING_VERIFIED'||b.name!=='Checkbox3')
   return blocked('NATIVE_CONTINUE_FIGHT_HANDLER_MISSING');
  for(const f of all)this.s.enterFrame(f);
  this.s.event('CP173_SOURCE_SCORE_ONLY_POST_RESULT_ADVANCE',{from,to:149,skipped_unverified_callbacks:all.length,not_native_frame_clock:true});
  this.phase='CHOICE_INPUT';this.log('NATIVE_CONTINUE_SCREEN_SCORE_REACHED',{from,frames:all.length,binding:b,native_exitframe_order_NOT_verified:true});
  return {status:'RESEARCH_NATIVE_SCORE_REACHED',frame:149,source_score_only:true,skipped_unverified_callbacks:all.length};
 }
 continueChoice(channel){const x=this.readiness();if(x)return x;
  if(!this.researchDispatch||!this.s.allowScorePlayback)return blocked('CONTINUE_FIGHT_NATIVE_DISPATCH_UNVERIFIED');
  if(this.phase!=='CHOICE_INPUT'||this.s.frame!==149||this.choice)return blocked('ORIGINAL_CONTINUE_NOT_ACTIVE');
  const b=this.bridge.binding.match(149,channel,19);
  if(b.status!=='SOURCE_BINDING_VERIFIED'||!['Checkbox2','Checkbox3'].includes(b.name))return blocked('ORIGINAL_CONTINUE_SPRITE_BINDING_MISSING');
  const original=this.bridge.baseline?.encounter;
  if(!original||![original.initiator,original.defender].includes(original.player)||
     ![original.initiator,original.defender].includes(original.bot))return blocked('MISSING_NATIVE_PREBATTLE_SNAPSHOT');
  const rec=this.bridge.combat.continueFightClick(b.name,{BotToGoBack:original.initiator});
  if(rec.handler!=='Continue Fight script.mouseDown')throw Error('CP168 continuation handler mismatch');
  const gos=rec.stage_effects_NOT_executed.filter(v=>v.op==='go');
  if(gos.length!==1)throw Error('CP168 original continuation must produce exactly one go');
  this.choice={channel,member:b.name,go:gos[0].target,source:rec};
  this.phase=b.name==='Checkbox3'?'RETURN_PLAN':'FIGHT_AGAIN_UNVERIFIED';
  this.log('RESEARCH_CONTINUE_HANDLER_CALLED',{script:19,member:b.name,route:gos[0].target,
    gTurn:this.bridge.combat.session.gTurn,gStratCycle:this.bridge.combat.session.gStratCycle,Director_navigation_executed:false});
  return {status:b.name==='Checkbox3'?'RESEARCH_BACK_TO_GRID_REQUESTED':'RESEARCH_RESTART_WEAPON_REQUESTED',
   source_go:gos[0].target,Director_go_executed:false,original_callback_order_verified:false};
 }
 planReturn(){const x=this.readiness();if(x)return x;
  if(this.phase!=='RETURN_PLAN'||this.choice?.member!=='Checkbox3')return blocked('END_FIGHT_CHECKBOX3_REQUIRED');
  const n=this.bridge.baseline.encounter;
  const c=this.bridge.combat,s=c.session,g=this.grid;
  if(!this.bridge.committed||g.turn!==null||g.motion||g.encounter||this.s.damageCommitted!==true)return blocked('GRID_SOURCE_COMMIT_DRIFT');
  if(!n||!s||s.gBattleGun!==n.player||s.gBattleBot!==n.bot || !g.grid[n.target]|| !g.grid[n.entryFrom])return blocked('NATIVE_ACTOR_SNAPSHOT_DRIFT');
  if(g.grid[n.target].occupant!==n.initiator||g.grid[n.entryFrom].occupant!==null)return blocked('NATIVE_COLLISION_INDEX_DRIFT');
  if(![1,-1].includes(s.gTurn)||!Object.values(g.units).every(u=>g.armor[u.index-1]===u.armor&&u.alive===(u.armor>0)))return blocked('NATIVE_ARMOR_OR_TURN_DRIFT');
  const plan=c.backToGridSourcePlan({BotToGoBack:n.initiator,PreBattlePos:n.entryFrom});
  const ops=plan.stage_effects_NOT_executed;
  if(ops?.length!==1||ops[0].op!=='go'||ops[0].target!=='GridPlay')return blocked('AUTHORED_RETURN_SCRIPT_CHANGED');
  const tail=plan.tail_REQUIRES_Director_go_continuation_validation||[];
  if(tail[0]?.op!=='updateStage')return blocked('AUTHORED_RETURN_TAIL_CHANGED');
  const move=tail.filter(o=>o.op==='sendSprite'&&o.method==='startmoving');
  const defender=g.units[n.defender],initiator=g.units[n.initiator];
  const shouldRetreat=initiator.alive && defender.alive;
  if(shouldRetreat){if(move.length!==1||move[0].sprite!==n.initiator||move[0].args?.[0]!==n.entryFrom)
    return blocked('SOURCE_RETREAT_BRANCH_PARITY_FAILURE');
   if(s.gTurn!==(initiator.side==='player'?1:-1))return blocked('SOURCE_TURN_RETREAT_DISAGREEMENT');
  } else if(move.length)return blocked('SOURCE_DEAD_UNIT_RETREAT_DISAGREEMENT');
  const victor=tail.filter(o=>o.op==='go'&&['GundamWin','BotWin'].includes(o.target)).map(o=>o.target);
  this.returnPlan={snapshot:copy(n),preArmor:copy(g.armor),newTurn:s.gTurn,strategyCycle:s.gStratCycle,
   retreat:shouldRetreat?{sprite:n.initiator,to:n.entryFrom}:null,goLabel:'GridPlay',otherOps:copy(tail),victory:copy(victor)};
  this.log('SOURCE_BACK_TO_GRID_PLAN_VERIFIED',{plan:this.returnPlan,go_continuation_not_verified:true});
  return {status:'SOURCE_BACK_TO_GRID_PLAN_VERIFIED',plan:copy(this.returnPlan),Director_go_resumption_verified:false};
 }
 /* Only explicitly opted-in research mode mutates the CP86 grid here.
  * Everything through the 2-phase preflight uses original script and existing
  * Grid86.startSourceRetreat. Driver cannot silently process a bot AI turn.
  */
 researchApplyReturn(){const x=this.readiness();if(x)return x;
  if(!this.researchDispatch||!this.s.allowScorePlayback)return blocked('DIRECTOR_GO_RESUMPTION_NOT_VERIFIED');
  if(this.returnApplied||this.phase!=='RETURN_PLAN'||!this.returnPlan)return blocked('RETURN_PLAN_REQUIRED_ONCE');
  const g=this.grid,p=this.returnPlan,n=p.snapshot;
  if(g.motion||g.turn!==null||g.encounter||JSON.stringify(g.armor)!==JSON.stringify(p.preArmor)||
     g.grid[n.target]?.occupant!==n.initiator||g.grid[n.entryFrom]?.occupant!==null)return blocked('GRID_CHANGED_AFTER_RETURN_PREFLIGHT');
  const initiator=g.units[n.initiator],defender=g.units[n.defender];
  if(!initiator||!defender||initiator.grid!==n.target||defender.grid!==n.target)return blocked('COLLISION_PARTICIPANTS_MOVED');
  if(p.retreat&&(!initiator.alive||!defender.alive))return blocked('RETREAT_PARTICIPANT_DEAD');
  if(!p.retreat&&initiator.alive&&defender.alive)return blocked('MISSING_RETREAT_ON_SURVIVING_PAIR');
  // The original grid is in a paused, no-turn state because CP170 committed
  // source damage. Restore only the turn explicitly calculated by original
  // Continue Fight script; no invented turn alternation or bot AI policy.
  g.turn=p.newTurn;
  if(!initiator.alive){g.grid[n.target].occupant=defender.alive?n.defender:null;}
  if(p.retreat){const r=g.startSourceRetreat(n.initiator,n.entryFrom,n);
   if(r.status!=='SOURCE_STATE_UPDATE')throw Error('CP86 refused preflighted source retreat: '+JSON.stringify(r));
   this.phase='RETREAT_MOVING';
  }else this.phase='AI_OR_VICTORY_RUNTIME_UNVERIFIED';
  this.returnApplied=true;this.s.state='CP173_RESEARCH_RETURN';this.s.frame=this.s.bindings.labels.gridplay;
  this.log('RESEARCH_ACTUAL_GRID86_RETURN_APPLIED',{retreat:this.phase==='RETREAT_MOVING',
   still_requires_native_ai:true,Director_post_go_execution_not_proven:true});
  return {status:this.phase==='RETREAT_MOVING'?'RESEARCH_NATIVE_RETREAT_STARTED':'RESEARCH_GRID_RETURN_APPLIED',
    phase:this.phase,turn:g.turn,score_frame:this.s.frame,Director_post_go_execution_not_proven:true};
 }
 tickRetreat(){if(this.phase!=='RETREAT_MOVING'||!this.returnApplied)return blocked('NO_SOURCE_RETREAT_MOVING');
  if(!this.grid.motion)return blocked('SOURCE_RETREAT_MOTION_EXTERNALLY_CHANGED');
  const event=this.grid.tick();
  if(!this.grid.motion){const n=this.returnPlan.snapshot,g=this.grid;
   if(g.grid[n.target].occupant!==null||g.grid[n.entryFrom].occupant!==n.initiator||
      g.units[n.initiator].grid!==n.entryFrom||g.units[n.defender].grid!==n.target)throw Error('Source return grid integrity failure');
   // CP86's standalone movement index cleared the destination when the mover
   // retreated; the stationary survivor still occupies that original source cell.
   g.grid[n.target].occupant=n.defender;
   this.phase='AI_OR_VICTORY_RUNTIME_UNVERIFIED';this.log('SOURCE_GRID86_RETREAT_COMPLETED',{turn:g.turn,requires_ai_tick:true});
   return {status:'RESEARCH_SOURCE_RETREAT_COMPLETED',next:'AUTHORED_NEXT_AI_OR_PLAYER_EVENT_NOT_YET_DISPATCHED',turn:g.turn};
  }
  return {status:'SOURCE_RETREAT_MOVING',step:event.seq};
 }
 inspect(){return copy({checkpoint:173,phase:this.phase,frame:this.s.frame,choice:this.choice&&{channel:this.choice.channel,member:this.choice.member},
  returnApplied:this.returnApplied,returnPlan:this.returnPlan,researchDispatch:this.researchDispatch,
  native_Director_frame_dispatch_verified:false,native_go_resumption_verified:false,AI_scheduler_integrated:false,trace:this.trace,
  real_gameplay_reconstruction_complete:false});}
}
root.GundamSourceContinuationCP173={SourceContinuation173};
})(typeof window!=='undefined'?window:globalThis);
