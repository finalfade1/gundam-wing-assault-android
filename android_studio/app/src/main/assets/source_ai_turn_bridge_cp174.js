/* CP174 — SOURCE-GATED follow-up turn bridge, not an Adobe Director runtime.
 * NO new movement, AI, attack calculations, sprite/timeline or RNG models.
 * Reuses CP173 post-battle source return, CP87 original-script AI candidates,
 * CP86 real MOVEIT movement and the identical CP168/170 combat state.
 * Every Director event-timing assumption is opt-in, visibly documented.
 */
(function(root){'use strict';
const cp=x=>JSON.parse(JSON.stringify(x));
const block=(code,detail={})=>({status:'BLOCKED',code,...detail});
const SOURCE_START='MovieScript 1 - Start Script.ls';
class SourceAITurnBridge174 {
 constructor(continuation,ai,{researchDispatch=false}={}){
  if(!continuation?.grid||!continuation?.s||!continuation?.bridge||!ai?.choose||ai.grid!==continuation.grid)
   throw Error('CP174 must share the existing CP173 continuation and CP87 AI on ONE CP86 grid');
  if(!root.SourceAI87||!(ai instanceof root.SourceAI87.SourceAI87))throw Error('Use ORIGINAL existing SourceAI87 class');
  if(typeof researchDispatch!=='boolean')throw Error('researchDispatch must be explicit');
  if(!root.SOURCE_STRATEGY86?.strategies||JSON.stringify(ai.tables)!==JSON.stringify(root.SOURCE_STRATEGY86.strategies))
   throw Error('Source strategy data differs from preserved CP86 table');
  this.k=continuation;this.ai=ai;this.g=continuation.grid;
  this.researchDispatch=researchDispatch;this.synced=false;this.pending=null;this.phase='UNINITIALIZED';this.trace=[];
 }
 log(op,detail={}){const event={seq:this.trace.length+1,op,...cp(detail)};this.trace.push(event);return event;}
 gate(){
  if(!this.researchDispatch||!this.k.researchDispatch||!this.k.s.allowScorePlayback)
   return block('NATIVE_DIRECTOR_DISPATCH_NOT_VERIFIED_OPT_IN_REQUIRED');
  if(!this.k.returnApplied||this.k.choice?.member!=='Checkbox3'||!this.k.returnPlan)
   return block('SOURCE_CHECKBOX3_AND_RETURN_REQUIRED');
  if(!['AI_OR_VICTORY_RUNTIME_UNVERIFIED','RETREAT_MOVING'].includes(this.k.phase))
   return block('SOURCE_RETURN_NOT_SETTLED',{phase:this.k.phase});
  if(this.k.phase==='RETREAT_MOVING'||this.g.motion||this.g.encounter)
   return block('SOURCE_MOVEIT_OR_ENCOUNTER_STILL_PENDING');
  if(!this.k.bridge.committed||this.k.s.damageCommitted!==true)
   return block('ORIGINAL_COMBAT_NOT_COMMITTED');
  if(!this.k.returnPlan.preArmor||JSON.stringify(this.g.armor)!==JSON.stringify(this.k.returnPlan.preArmor))
   return block('POST_BATTLE_ARMOR_DRIFT');
  if(this.k.returnPlan.victory?.length)
   return block('ORIGINAL_VICTORY_GO_REQUIRES_DIRECTOR',{labels:cp(this.k.returnPlan.victory)});
  const actors=Object.values(this.g.units);
  if(!actors.every(u=>u.armor===this.g.armor[u.index-1]&&u.alive===(u.armor>0)))
   return block('SOURCE_UNIT_OR_ARMOR_DRIFT');
  if(![1,-1].includes(this.g.turn))return block('NO_NATIVE_NEXT_TURN');
  const movement=this.k.returnPlan.retreat;
  const expectedTurn=movement ?
   (this.g.units[movement.sprite]?.side==='player' ? -1 : 1) : this.k.returnPlan.newTurn;
  if(this.phase!=='AI_MOTION'&&this.phase!=='AI_CANDIDATE'&&this.phase!=='PLAYER_TURN'&&
     this.g.turn!==expectedTurn)return block('SOURCE_MOVEIT_TURN_DRIFT',{expected:expectedTurn,actual:this.g.turn});
  const n=this.k.returnPlan.snapshot;
  if(!n||this.g.units[n.initiator]?.grid!==this.k.returnPlan.retreat?.to && this.k.returnPlan.retreat)
   return block('RETREAT_DESTINATION_DRIFT');
  return null;
 }
 /* Original startit chooses random(7). Caller supplies a saved/explicit draw;
  * never pretend to have recovered the original Director RNG seed. This action
  * is permitted only AFTER the previous fight has reached the source return.
  * Nonzero gStratCycle comes from CP168 post-fight Lingo, not a guess.
  */
 attachStrategy(startitDraw){
  const bad=this.gate();if(bad)return bad;
  if(this.synced||this.ai.strategy!==null||this.ai.pending||this.ai.history.length)
   return block('ORIGINAL_AI_ALREADY_INITIALIZED');
  if(!Number.isInteger(startitDraw)||startitDraw<1||startitDraw>7)
   return block('EXPLICIT_STARTIT_RANDOM_7_REQUIRED');
  const cycle=this.k.bridge.combat.session.gStratCycle;
  if(!Number.isInteger(cycle)||cycle<0||cycle!==this.k.returnPlan.strategyCycle)
   return block('ORIGINAL_GSTRATCYCLE_INVALID_OR_DRIFT');
  const record=this.ai.chooseStrategy(startitDraw);
  if(record.status!=='INPUT_SUPPLIED')throw Error('SourceAI87 rejected source strategy initialization');
  this.ai.cycle=cycle;
  this.synced=true;this.phase='SOURCE_TURN_READY';
  this.log('STARTIT_RANDOM7_SUPPLIED_AND_NATIVE_CYCLE_RESTORED',{
   choice:startitDraw,cycle,source:SOURCE_START,original_rng_seed_recovered:false,
   original_startit_execution_observed:false});
  return {status:'RESEARCH_ORIGINAL_AI_STRATEGY_RESTORED',strategy:startitDraw,sourceCycle:cycle,
   original_rng_seed_recovered:false};
 }
 next({guardDraw=null,fallbackDraw=null}={}){
  const bad=this.gate();if(bad)return bad;
  if(!this.synced)return block('SOURCE_STARTIT_STRATEGY_INPUT_REQUIRED');
  if(this.pending||this.ai.pending)return block('UNCONSUMED_ORIGINAL_AI_CANDIDATE');
  if(this.g.turn===1){this.phase='PLAYER_TURN';return {status:'SOURCE_PLAYER_TURN_READY',
    source:'BotScript.MOVEIT gTurn = 1',Director_event_timing_verified:false};}
  if(this.g.turn!==-1)return block('UNKNOWN_SOURCE_TURN');
  if(this.phase!=='SOURCE_TURN_READY')return block('NEW_ORIGINAL_TURN_DISPATCH_REQUIRES_NEW_SOURCE_CONTEXT',{phase:this.phase});
  if(this.ai.cycle!==this.k.bridge.combat.session.gStratCycle && this.phase==='SOURCE_TURN_READY')
   return block('STRATEGY_CYCLE_DESYNCHRONIZED');
  // CP87 may increment its cycle while searching and *then* require a missing
  // random draw. Take a snapshot so unanswered random questions are read-only.
  const previous={cycle:this.ai.cycle,pending:this.ai.pending,history:this.ai.history.length};
  let choice;
  try{choice=this.ai.choose({guardDraw,fallbackDraw});}
  catch(e){this.ai.cycle=previous.cycle;this.ai.pending=previous.pending;
   this.ai.history.length=previous.history;throw e;}
  if(choice.status==='BLOCKED'){
   this.ai.cycle=previous.cycle;this.ai.pending=previous.pending;
   this.ai.history.length=previous.history;
   return choice;
  }
  if(choice.status==='NAVIGATION_REQUEST'){
   // Explicit go(GundamWin) from original Ozmove cannot be emulated as combat.
   this.pending=cp(choice);this.phase='SOURCE_WIN_REQUEST';
   this.log('SOURCE_AI_NATIVE_GO_REQUIRES_DIRECTOR',{candidate:choice});
   return {status:'SOURCE_AI_NAVIGATION_UNVERIFIED',candidate:cp(choice)};
  }
  if(choice.status!=='CANDIDATE'||!this.g.units[choice.actor]||!this.g.grid[choice.dest])
   throw Error('CP87 AI did not produce a source-valid movement candidate');
  this.pending=cp(choice);this.phase='AI_CANDIDATE';
  this.log('SOURCE_AI87_CANDIDATE',{candidate:choice,original_rng_not_replayed:true});
  return {status:'SOURCE_AI_CANDIDATE',candidate:cp(choice),source_scheduler_verified:false};
 }
 apply(){
  const bad=this.gate();if(bad)return bad;
  if(!this.pending||this.phase!=='AI_CANDIDATE'||!this.ai.pending)
   return block('SOURCE_AI_CANDIDATE_REQUIRED');
  if(JSON.stringify(this.pending)!==JSON.stringify(this.ai.pending))return block('AI_CANDIDATE_CHANGED');
  if(this.g.turn!==-1)return block('SOURCE_BOT_TURN_CHANGED');
  const response=this.ai.apply();
  if(response.status!=='MODEL_MOVEMENT_STARTED'){
   this.log('SOURCE_AI_DISPATCH_REFUSED',{response});return response;
  }
  this.pending=null;this.phase='AI_MOTION';
  this.log('SOURCE_GRID86_MOVEIT_STARTED',{actor:response.candidate.actor,dest:response.candidate.dest,
   source:response.candidate.source,native_Director_message_dispatch_verified:false});
  return {status:'RESEARCH_SOURCE_BOT_MOVE_STARTED',actor:response.candidate.actor,
   dest:response.candidate.dest};
 }
 tick(){
  if(!this.researchDispatch)return block('RESEARCH_OPT_IN_REQUIRED');
  if(this.phase!=='AI_MOTION'||!this.g.motion)return block('NO_AI_MOVEIT_PENDING');
  if(!this.g.motion.slot||this.g.motion.mode!=='bot')return block('UNEXPECTED_NATIVE_MOTION');
  const event=this.g.tick();
  if(this.g.motion)return {status:'SOURCE_AI_MOVEIT_STEP',event:event.event};
  this.log('SOURCE_AI87_GRID86_MOVEIT_COMPLETED',{event,turn:this.g.turn});
  if(event.event==='BATTLE_ENCOUNTER'){
   this.phase='NEW_ENCOUNTER';return {status:'SOURCE_ENCOUNTER_REQUIRES_NEW_CP170_BRIDGE',
    original_source_event:'BotScript.Checkforbattle',encounter:cp(this.g.encounter),
    previous_battle_must_not_be_reused:true};
  }
  if(event.event==='BOT_GOAL'){
   this.phase='SOURCE_WIN_REQUEST';return {status:'SOURCE_BOT_WIN_GO_REQUIRES_DIRECTOR'};}
  if(event.event!=='MOVE_COMPLETED')return block('UNRECOGNIZED_BOT_MOVEIT_EVENT',{event});
  if(this.g.turn!==1)throw Error('BotScript.MOVEIT expected player gTurn = 1 after settled move');
  this.phase='PLAYER_TURN';return {status:'RESEARCH_SOURCE_PLAYER_TURN_READY',turn:1,
   source:'BotScript.MOVEIT gTurn = 1',Director_scheduler_proven:false};
 }
 nextEncounterContext(){
  if(this.phase!=='NEW_ENCOUNTER'||!this.g.encounter||this.g.motion||this.ai.pending)
   return block('NO_SETTLED_NEW_ORIGINAL_COLLISION');
  if(![1,-1].includes(this.g.turn)||!Number.isInteger(this.ai.cycle)||this.ai.cycle<0)
   return block('NEXT_NATIVE_STRATEGY_OR_TURN_UNAVAILABLE');
  return {status:'SOURCE_NEXT_ENCOUNTER_CONTEXT_READY',sourceTurn:this.g.turn,
   gStratCycle:this.ai.cycle,encounter:cp(this.g.encounter),
   NEXT_STEP:'NEW_CP170_SOURCE_ENCOUNTER_BRIDGE_AND_NEW_CP168_COMBAT',
   old_combat_reuse_forbidden:true,Director_go_not_executed:true};
 }
 inspect(){return cp({checkpoint:174,phase:this.phase,synced:this.synced,
   strategy:this.ai.strategy,cycle:this.ai.cycle,gTurn:this.g.turn,
   source_continuation_phase:this.k.phase,source_ai87_reused:true,
   new_game_engine_created:false,Director_scheduler_verified:false,
   original_random_seed_verified:false,original_visuals_verified:false,
   pending:this.pending,trace:this.trace});}
}
root.GundamSourceAITurnBridgeCP174={SourceAITurnBridge174};
})(typeof window!=='undefined'?window:globalThis);
