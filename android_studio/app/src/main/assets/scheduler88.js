/* CP88: evidence-gated, deterministic turn coordinator over CP86+CP87 source models.
   This is NOT Director 7 event-loop emulation. All conditional nav/turn behavior
   is stopped at an explicit approval boundary. No timers, RNG, or fake sound. */
(function(root){'use strict';
const fail=(code,extra={})=>({status:'BLOCKED',code,...extra});
class Scheduler88{
 constructor(grid,ai,continuation){
  if(!grid||!ai||ai.grid!==grid||!continuation?.plan)throw Error('CP88 requires matched CP86 grid + CP87 AI and continuation');
  this.grid=grid;this.ai=ai;this.continuation=continuation;
  this.state='READY';this.pending=null;this.retreat=null;this.trace=[];this.counter=0;this.terminal=null;
 }
 log(op,data={}){const x={seq:++this.counter,op,model_only:true,...data};this.trace.push(x);return x;}
 blocked(code,extra={}){const x=fail(code,extra);this.log('BLOCKED',x);return x;}
 strategy(n){if(this.pending||this.retreat||this.terminal)return this.blocked('PENDING_RUNTIME_BOUNDARY');const x=this.ai.chooseStrategy(n);this.log('STRATEGY_INPUT',x);return x;}
 player(slot,dest){
  if(this.pending||this.retreat||this.terminal)return this.blocked('RUNTIME_BOUNDARY_OPEN');
  if(this.grid.turn!==1||this.grid.motion||this.grid.encounter)return this.blocked('PLAYER_PHASE_NOT_READY');
  const chosen=this.grid.select(slot);if(chosen.status==='BLOCKED')return this.blocked('SOURCE_SELECTION_REJECTED',{reason:chosen.reason});
  const started=this.grid.move(dest);if(started.status==='BLOCKED')return this.blocked('SOURCE_MOVE_REJECTED',{reason:started.reason});
  return this.log('PLAYER_MOVE_DISPATCHED',{status:'MODEL_MOVEMENT_STARTED',slot,dest,source:'GundamScript / PossibleL; explicit user selection'});
 }
 step({guardDraw=null,fallbackDraw=null}={}){
  if(this.terminal)return this.blocked('TERMINAL_NAVIGATION_REQUEST',{label:this.terminal});
  if(this.pending)return {status:'AWAITING_CONTINUATION_APPROVAL',plan:this.pending.plan};
  if(this.retreat){
   if(!this.grid.motion)return this.blocked('RETREAT_MOTION_MISSING');
   const moved=this.grid.tick();this.log('RETREAT_TICK',{event:moved.event||moved.status});
   if(!this.grid.motion){
    const {defender,target,resumeTurn}=this.retreat;
    if(this.grid.units[defender].alive){
     if(this.grid.grid[target].occupant!==null)return this.blocked('RETREAT_CELL_OCCUPIED');
     this.grid.grid[target].occupant=defender;
    }
    this.retreat=null;
    const r=this.grid.manualResume(resumeTurn);this.log('CONDITIONAL_RETREAT_COMPLETE',{status:'MODEL_ONLY',turn:resumeTurn,resume:r.status,warning:'Native MOVEIT geometry; timing and Director go() scheduling not verified'});
    return {status:'MODEL_RETREAT_COMPLETED',turn:resumeTurn};
   }
   return {status:'RETREAT_TICK',event:moved};
  }
  if(this.grid.encounter)return {status:'AWAITING_EXPLICIT_BATTLE_WEAPONS',encounter:{...this.grid.encounter}};
  if(this.grid.motion){const x=this.grid.tick();this.log('MOVEIT_TICK',{sourceEvent:x.event,status:x.status,slot:x.slot,step:x.step});
   if(this.grid.encounter)return {status:'AWAITING_EXPLICIT_BATTLE_WEAPONS',encounter:{...this.grid.encounter}};
   if(x.status==='NAVIGATION_REQUEST'){this.terminal=x.toLabel||'GOAL_UNKNOWN';return {status:'UNVERIFIED_NAVIGATION_REQUEST',target:this.terminal};}
   return {status:'GRID_MOVE_TICK',event:x};
  }
  if(this.grid.turn===1)return {status:'AWAITING_PLAYER_INPUT',legalSelection:'Original GUNDAM sprite + native PossibleL destination'};
  if(this.grid.turn!==-1)return this.blocked('HISTORICAL_TURN_SCHEDULING_UNRESOLVED',{turn:this.grid.turn});
  if(this.ai.pending){const x=this.ai.apply();this.log('SOURCE_AI_DISPATCH',{decision:this.ai.pending||null,output:x});
   return x.status==='MODEL_MOVEMENT_STARTED'?{status:'BOT_MODEL_MOVEMENT_STARTED',decision:x.candidate}:x;
  }
  const x=this.ai.choose({guardDraw,fallbackDraw});
  this.log('SOURCE_AI_CHOICE',{result:x});
  if(x.status==='NAVIGATION_REQUEST'){this.terminal=x.kind;return {status:'UNVERIFIED_NAVIGATION_REQUEST',target:x.kind};}
  if(x.status==='BLOCKED')return x;
  if(x.status!=='CANDIDATE')return this.blocked('UNKNOWN_SOURCE_AI_RESULT');
  const dispatched=this.ai.apply();this.log('SOURCE_AI_DISPATCH',{candidate:x,result:dispatched});
  return dispatched.status==='MODEL_MOVEMENT_STARTED'?{status:'BOT_MODEL_MOVEMENT_STARTED',decision:x}:dispatched;
 }
 run({guardDraw=null,fallbackDraw=null,maxSteps=96}={}){
  if(!Number.isInteger(maxSteps)||maxSteps<1||maxSteps>300)return this.blocked('INVALID_STEP_BUDGET');
  const results=[];let last;
  for(let i=0;i<maxSteps;i++){
   last=this.step({guardDraw,fallbackDraw});results.push(last.status);
   if(last.status!=='GRID_MOVE_TICK'&&last.status!=='RETREAT_TICK'&&last.status!=='MODEL_RETREAT_COMPLETED'&&last.status!=='BOT_MODEL_MOVEMENT_STARTED')break;
  }
  if(results.length===maxSteps && ['GRID_MOVE_TICK','RETREAT_TICK','MODEL_RETREAT_COMPLETED','BOT_MODEL_MOVEMENT_STARTED'].includes(last.status))return this.blocked('STEP_BUDGET_EXHAUSTED',{steps:results.length});
  return {status:'RUN_PAUSED',steps:results.length,last,states:results};
 }
 combat(config,{assumedSourceTurn=null}={}){
  if(this.pending||this.retreat||this.terminal)return this.blocked('UNRESOLVED_PREVIOUS_BATTLE');
  const e=this.grid.encounter;
  if(!e)return this.blocked('NO_SOURCE_ENCOUNTER');
  if(![1,-1].includes(assumedSourceTurn))return this.blocked('SOURCE_TURN_HYPOTHESIS_REQUIRED',{allowed:[1,-1]});
  if(!config||!['LASER','GUN','SWORD'].includes(config.playerWeapon)||!['LASER','GUN','SWORD'].includes(config.botWeapon)||!['ATTACK','DEFEND','NONE'].includes(config.attack))return this.blocked('EXPLICIT_WEAPON_INPUTS_REQUIRED');
  const original={...e};const sourceTurn=assumedSourceTurn;
  const result=this.grid.applyBattle(config);
  if(result.status==='BLOCKED')return this.blocked('COMBAT_FORMULA_FAILED',{reason:result.reason});
  const plan=this.continuation.plan({turn:sourceTurn,encounter:original,armor:this.grid.armor});
  if(plan.status!=='PLAN_ONLY')return this.blocked('BACK_TO_GRID_PLAN_FAILED',{plan});
  this.pending={encounter:original,sourceTurn,result,plan};
  this.log('COMBAT_FORMULA_COMMITTED',{result,sourceTurn,plan,warning:'Damage source rules committed; go(GridPlay) ordering unverified; user must explicitly accept hypothetical continuation'});
  return {status:'AWAITING_CONTINUATION_APPROVAL',result,plan};
 }
 continueHypothesis({approveUnverifiedGoSuffix=false,resumeTurn=null}={}){
  if(!this.pending)return this.blocked('NO_PENDING_BATTLE_PLAN');
  if(approveUnverifiedGoSuffix!==true)return this.blocked('DIRECTOR_GO_SUFFIX_APPROVAL_REQUIRED');
  if(![1,-1].includes(resumeTurn))return this.blocked('EXPLICIT_RESUME_TURN_REQUIRED');
  const p=this.pending,{encounter:e}=p,grid=this.grid,units=grid.units;
  const mover=units[e.initiator],defender=units[e.defender],target=e.target,sourceSlot=e.entryFrom;
  if(!mover||!defender||!grid.grid[target]||!grid.grid[sourceSlot])return this.blocked('BATTLE_GEOMETRY_INCOMPLETE');
  if(grid.motion||grid.encounter)return this.blocked('MODEL_NOT_QUIESCENT');
  if(grid.grid[target].occupant!==mover.slot)return this.blocked('BATTLE_OCCUPANCY_INCONSISTENT');
  const sourceMove=p.plan.operations.some(x=>x.op==='sendSprite.startmoving'&&x.actor===mover.slot&&x.dest===sourceSlot);
  const nextNav=p.plan.operations.find(x=>x.op==='go'&&x.label!=='GridPlay');
  const remainingPlayer=Object.values(units).some(u=>u.side==='player'&&u.alive),remainingBot=Object.values(units).some(u=>u.side==='bot'&&u.alive);
  if(nextNav||!remainingPlayer||!remainingBot){this.pending=null;this.terminal=nextNav?.label||(remainingBot?'BotWin':'GundamWin');this.log('UNVERIFIED_TERMINAL_GO',{target:this.terminal});return {status:'UNVERIFIED_NAVIGATION_REQUEST',target:this.terminal};}
  // The recovered source can request startmoving for a dead mover; we do not
  // substitute a guessed dead-sprite behavior.
  if(!mover.alive&&sourceMove)return this.blocked('DEAD_MOVER_SENDSPRITE_UNVERIFIED',{actor:mover.slot});
  // A dead mover not asked to retreat permits conditional index cleanup.
  if(!mover.alive){grid.grid[target].occupant=defender.alive?defender.slot:null;this.log('CONDITIONAL_DEAD_MOVER_CLEANUP',{mover:mover.slot,defender:defender.slot,source:'not native visibility / cleanup timing'});}
  else if(sourceMove){
   if(grid.grid[sourceSlot].occupant!==null)return this.blocked('RETREAT_DESTINATION_NOT_EMPTY');
   grid.turn=mover.side==='player'?1:-1;
   const move=grid.startSourceRetreat(mover.slot,sourceSlot,e);
   if(move.status==='BLOCKED')return this.blocked('RETREAT_DISPATCH_FAILED',{reason:move.reason});
   this.retreat={defender:defender.slot,target,resumeTurn};
   this.log('CONDITIONAL_RETREAT_STARTED',{move,source:'Back to Grid sendSprite.startmoving; Director go() reachability assumed'});
  }
  else if(defender.alive){
   // A living defender with a living mover and no source retreat request would
   // be contradictory: refuse instead of losing a sprite in the occupancy map.
   if(mover.alive)return this.blocked('SURVIVOR_OVERLAP_WITHOUT_SOURCE_RETREAT');
  }
  this.pending=null;
  if(this.retreat)return {status:'CONDITIONAL_RETREAT_IN_PROGRESS',move:grid.motion};
  const r=grid.manualResume(resumeTurn);this.log('CONDITIONAL_NEXT_TURN',{turn:resumeTurn,warning:'Explicit research-model assumption, not certified historical event order'});
  return {status:'CONDITIONAL_NEXT_TURN_READY',turn:resumeTurn,event:r};
 }
 export(){return {checkpoint:88,mode:'EXPLICIT_HYPOTHESIS_RESEARCH_ONLY',director_runtime_executed:false,random_seed_recovered:false,
  state:this.state,terminal:this.terminal,pending:this.pending,retreat:this.retreat,events:this.trace,grid:this.grid.snapshot(),ai:this.ai.snapshot()};}
}
root.SourceScheduler88={Scheduler88};
})(typeof window!=='undefined'?window:globalThis);
