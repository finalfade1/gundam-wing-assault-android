/* CP191 — persistent battle lifecycle over the ONE CP168/170 engine, not a new
 * damage/movement/Director implementation. Research compatibility ONLY.
 * Source provenance: original BATTLEINIT.new and WeaponButtonScript.new reinit
 * battle-only globals, while Back to the grid Script.exitFrame preserves
 * gArmorList/gGridList/MovieState and uses go('GridPlay'). CP170's `opened`
 * and `committed` guards are CHECKPOINT state, not original Lingo globals.
 * Reset ONLY these per-encounter wrapper flags after an authenticated return.
 */
(function(root){'use strict';
const copy=x=>JSON.parse(JSON.stringify(x));
const yes=(condition,code)=>{if(!condition)throw Error('CP191_LIFECYCLE:'+code);};
class SourceEncounterLifecycle191 {
 constructor(game){
  yes(game?.runtime&&game?.bridge&&game?.boot?.grid&&game?.combat&&game?.return189&&game?.routing187,'CP190_LIVE_SOURCE_FOUNDATION_REQUIRED');
  this.game=game;this.completed=[];this.generations=1;this.rearms=0;this.activeGeneration=1;this.bridgeTraceStart=0;
 }
 rearmAfterVerifiedRetreat(nextMove=null){
  const game=this.game,e=game.runtime,bridge=game.bridge,c=game.combat,
   boot=game.boot,g=boot.grid,tail=game.return189,router=game.routing187;
  yes(game.researchCompatibility&&game.completedReturn===true,'EXPLICIT_RESEARCH_RETURN_REQUIRED');
  yes(e.started&&!e.halted&&e.frame===89&&!e.pendingGo,'ORIGINAL_FRAME89_IDLE_REQUIRED');
  yes(bridge.grid===g&&bridge.combat===c&&game.field.combatBridge===bridge,'SINGLE_ENGINE_IDENTITY_DRIFT');
  yes(bridge.opened&&bridge.committed&&c.phase==='RESOLVED'&&c.result&&bridge.baseline,'PRIOR_BATTLE_MUST_BE_COMMITTED_ONCE');
  yes(tail.sourceReturn&&tail.reentry.length===90&&tail.tailStarted&&tail.tailFinished&&
   !tail.awaitingReturn,'ORIGINAL_SOURCE_POST_GO_TAIL_MUST_COMPLETE');
  yes(!tail.sourceReturn.authoredRetreatTargetsDeadActor,'DEAD_RETREAT_BEHAVIOR_UNVERIFIED');
  if(nextMove){
   // The next AI action can start inside the retreat handler. Until it
   // lands, the occupancy index still describes the completed battle.
   const ai=game.field.aiDispatches.at(-1);
   yes(nextMove===g.motion&&nextMove.mode==='bot'&&g.turn===-1&&
    !g.encounter&&g.selected===null&&ai?.bot===nextMove.slot&&ai.dest===nextMove.dest&&
    g.units[nextMove.slot]?.alive&&g.grid[nextMove.from].occupant===nextMove.slot&&
    (tail.playerRetreatFinished&&tail.automaticAITriggered||game.lethalTailStarted&&!tail.sourceReturn.retreatRequired),
    'UNVERIFIED_POST_BATTLE_AI_MOVE');
  }else yes(!g.motion&&!g.encounter&&g.selected===null&&g.turn===1,'PERSISTENT_GRID_NOT_PLAYER_READY');
  yes(boot.globals.MovieState===1&&boot.globals.gTurn===g.turn&&
   g.armor.length===16&&g.armor.every((x,i)=>x===boot.globals.gArmorList[i]),
   'ORIGINAL_PERSISTENT_ARMOR_OR_TURN_DRIFT');
  yes(Object.values(g.units).every(u=>u.armor===g.armor[u.index-1]&&u.alive===(u.armor>0)&&
   boot.globals.gGridList[u.index-1]===u.grid),'UNIT_OWNERSHIP_GRIDLIST_OR_ARMOR_DRIFT');
  yes(Object.values(g.grid).every(hex=>hex.occupant===null||
   (g.units[hex.occupant]?.alive&&g.units[hex.occupant].grid===hex.slot)),'OCCUPANCY_INCLUDES_DEAD_OR_WRONG_UNIT');
  yes(router.installed&&game.ports176.bridge===bridge&&game.continue186.bridge===bridge&&
    game.weapon185.bridge===bridge&&tail.bridge===bridge,'PER_ENCOUNTER_LISTENER_WOULD_BE_DUPLICATED');
  yes(game.transition?.gStobeN===2&&game.transition.stageCast?.slots.size===2&&
   game.transition.nativeStrobes?.slots.size===2&&
   [1,2].every(n=>game.transition.stageCast.slots.has(n)&&game.transition.nativeStrobes.slots.has(n)),
   'SOURCE_STROBES_CAST_NOT_COMPLETE_OR_NOT_REUSABLE');
  const record={generation:this.activeGeneration,committed:true,
   encounter:copy(bridge.baseline.encounter),result:copy(c.result),
   originalBattleTrace:copy(bridge.trace.slice(this.bridgeTraceStart)),armorAfter:copy(g.armor),
   gridTurn:g.turn,playerRetreat:!!tail.playerRetreatFinished,
   botRetreat:!!tail.sourceReturn.retreatRequired&&!tail.playerRetreatStarted&&tail.tailFinished,
   noRetreatLethal:!tail.sourceReturn.retreatRequired,
   sourceReturnEvents:copy(tail.events),sourcePlayerTailEvents:copy(tail.playerRetreatEvents),
   originalDirector7GoParityCertified:false};
  // The original ConvertTopict.new sets global gStobeN=0 on every new
  // occurrence (original_lingo BehaviorScript23). CP182's fixture cast models
  // are one-use: overwriting destination member(1/2, 'Strobes') is not modeled.
  // In explicit research mode, archive the prior snapshots and clear only the
  // two previously written candidate slots, allowing original member numbers
  // to be reused. Historical Director 7 move-over-existing semantics UNCERTIFIED.
  record.strobesChecksums=game.transition.stageCast.captures.slice(-2).map(x=>x.checksum);
  // No destructive reset until all guards and snapshots above succeed.
  // CP168 `begin` is source-authorized after RESOLVED but CP170 only allows
  // IDLE. Move its wrapper phase to IDLE; retain its monotonic log/sequence.
  c.phase='IDLE';c.session=null;c.result=null;
  bridge.opened=false;bridge.committed=false;bridge.baseline=null;
  bridge.trace.push({action:'CP191_SOURCE_ENCOUNTER_REARM',priorGeneration:this.activeGeneration,
   originalArmorPreserved:true,combatTracePreserved:true});
  // These are CP186–189 *wrapper* flags; the Director score itself will create
  // fresh new-sprite state on re-entering the relevant battle frames.
  game.continue186.researchTimeoutUsed=false;
  game.continue186.autoClicks=0;
  router.deliveredRecords.clear();
  game.transition.gStobeN=null;
  game.transition.stageCast.slots.clear();
  game.transition.nativeStrobes.slots.clear();
  tail.awaitingReturn=false;tail.sourceReturn=null;tail.reentry=[];tail.sceneProjection=[];
  tail.tailStarted=false;tail.tailFinished=false;tail.retreatDestination=null;
  tail.playerRetreatStarted=false;tail.playerRetreatFinished=false;
  tail.indexRestoredDuringAI=false;tail.automaticAITriggered=false;
  tail.playerRetreatEvents=[];
  game.completedReturn=false;
  this.bridgeTraceStart=bridge.trace.length;
  this.completed.push(record);this.rearms++;this.generations++;this.activeGeneration++;
  return {status:'CP191_ORIGINAL_GRID_PERSISTENT_READY',completedBattles:this.completed.length,
   nextGeneration:this.activeGeneration,armorPreserved:true,positionsPreserved:true,
   historicDirector7ParityCertified:false};
 }
 audit(){return {checkpoint:191,generations:this.generations,rearms:this.rearms,
  completed:this.completed.map(copy),liveEncounter:this.game.bridge.opened,
  gameplayEnginesReused:true,randomClockScaleAndNativeDirectorUncertified:true};}
}
class SourceGame191 extends root.GundamSourceGameCP190.SourceGame190 {
 constructor(opts={}){super(opts);this.lifecycle=null;this.totalOpened=0;this.completedBattles=0;this.lethalTailStarted=false;this.terminal=null;}
 _registerEncounter(){super._registerEncounter();this.lifecycle=new SourceEncounterLifecycle191(this);this.totalOpened=1;}
 completeRetreat(){
  const r=super.completeRetreat();
  yes(r.status==='CP189_SOURCE_PLAYER_RETREAT_COMPLETED'||
    r.status==='RESEARCH_BOT_RETREAT_COMPLETE_PLAYER_TURN','PRIOR_SOURCE_RETREAT_DID_NOT_FINISH');
  const rearm=this.lifecycle.rearmAfterVerifiedRetreat();
  this.completedBattles=this.lifecycle.completed.length;
  this.lethalTailStarted=false;
  this.events.push({event:'CP191_PERSISTENT_ENCOUNTER_REARM',status:rearm.status,
   completed:this.completedBattles,frame:this.runtime.frame});
  return {...r,rearm};
 }
 // Compatibility choice for an ambiguous Lingo branch. The board has
 // already removed this unit and put the surviving defender on the hex.
 // Keep the original plan in the audit and omit only the dead unit's move.
 resumeDefeatedInitiator(){
  const t=this.return189,s=t?.sourceReturn,g=this.boot.grid,e=s?.encounter;
  yes(this.researchCompatibility&&this.runtime.frame===89&&this.bridge.committed&&
   !this.runtime.pendingGo&&!this.runtime.halted&&t.reentry.length===90&&
   !t.awaitingReturn&&!t.tailStarted&&s?.authoredRetreatTargetsDeadActor&&s.retreatRequired&&
   !g.motion&&!g.encounter&&g.turn===null,'DEFEATED_ACTOR_RETURN_NOT_READY');
  const loser=g.units[e.initiator],winner=g.units[e.defender];
  yes(loser&&!loser.alive&&loser.armor<=0&&winner?.alive&&winner.armor>0&&
   winner.grid===e.target&&g.grid[e.target].occupant===e.defender&&
   !Object.values(g.grid).some(cell=>cell.occupant===e.initiator),'DEFEATED_ACTOR_OCCUPANCY');
  const moves=s.plan.filter(op=>op.op==='sendSprite');
  yes(moves.length===1&&moves[0].sprite===e.initiator&&moves[0].method==='startmoving'&&
   moves[0].args?.[0]===e.entryFrom,'UNEXPECTED_RETREAT_MESSAGE');
  t.events.push({event:'COMPAT_SKIP_DEFEATED_RETREAT',original:copy(s),nativeParity:false});
  t.sourceReturn={...s,plan:s.plan.filter(op=>op!==moves[0]),retreatRequired:false,
   authoredRetreatTargetsDeadActor:false,skippedDefeatedRetreat:true};
  return this.startSourceNoRetreatTail();
 }
 /** The literal original source may omit a retreat on a lethal result. It
  * then calls Ozmove iff gTurn==-1, and may request a terminal score label.
  * This method executes ONLY that verified subset in explicit research mode.
  * In particular we never issue a startmoving message to a dead initiator. */
 startSourceNoRetreatTail(){
  const t=this.return189,e=this.runtime,g=this.boot.grid,b=this.bridge;
  yes(this.researchCompatibility&&e.frame===89&&!e.halted&&!e.pendingGo&&
   t?.sourceReturn&&!t.awaitingReturn&&t.reentry.length===90&&b.committed&&
   !t.sourceReturn.retreatRequired&&!t.sourceReturn.authoredRetreatTargetsDeadActor&&
   !t.tailStarted&&!g.motion&&!g.encounter&&g.turn===null,'SOURCE_NO_RETREAT_RETURN_NOT_READY');
  const source=t.sourceReturn,ops=source.plan;
  yes(ops[0]?.op==='updateStage'&&ops.every(x=>x.op==='updateStage'||
   (x.op==='call'&&x.method==='Ozmove')||
   (x.op==='go'&&['GundamWin','BotWin'].includes(x.target))),
   'ORIGINAL_SOURCE_NO_RETREAT_TAIL_CONTAINS_UNPORTABLE_ACTIONS');
  yes(source.turn===this.boot.globals.gTurn&&[1,-1].includes(source.turn)&&
   source.armor.every((v,i)=>v===g.armor[i]),'SOURCE_LETHAL_GLOBALS_OR_ARMOR_DRIFT');
  const terminal=source.armor.slice(5).every(v=>v<=0)?'GundamWin':
   source.armor.slice(0,5).every(v=>v<=0)?'BotWin':null;
  const sourceGos=ops.filter(x=>x.op==='go').map(x=>x.target);
  yes(JSON.stringify(sourceGos)===JSON.stringify(terminal?[terminal]:[]),
   'SOURCE_WIN_LABEL_NOT_DERIVED_FROM_ORIGINAL_165');
  const needsAI=source.turn===-1;
  yes(Number(ops.some(x=>x.op==='call'))===Number(needsAI),
   'ORIGINAL_OZMOVE_TAIL_GTURN_MISMATCH');
  g.turn=source.turn;
  t.tailStarted=true;this.lethalTailStarted=true;
  this.events.push({event:'CP191_AUTHORED_NO_RETREAT_TAIL_STARTED',turn:g.turn,
   OzmoveRequested:needsAI,terminalSourceLabel:terminal,nativeDirectorParityCertified:false});
  if(needsAI){
   // Existing CP179/180 method is the source-derived Ozmove adapter.
   // This is the SAME CP87 AI and the SAME CP86 grid. No new AI rules.
   const ctx=e._context(null,'Ozmove',{});
   const a=this.field._sourceAI(ctx);
   yes(a?.status!=='BLOCKED','SOURCE_OZMOVE_RETURNED_BLOCKED');
  }
  if(terminal){
   // A preceding Ozmove can itself issue a go. Do not issue a second,
   // unverified control transfer. The queued native label must agree.
   if(e.pendingGo){yes(e.pendingGo.to===e.bindings.labels[terminal.toLowerCase()],
     'SOURCE_OZMOVE_NAVIGATED_TO_DIFFERENT_LABEL');}
   else{const r=e.go(terminal);yes(r.status==='GO_QUEUED','SOURCE_TERMINAL_GO_NOT_AVAILABLE');}
   this.terminal={sourceLabel:terminal,frame:e.bindings.labels[terminal.toLowerCase()],
    nativeDirector7NavigationCertified:false,armor:source.armor.slice()};
  }
  return {status:terminal?'CP191_SOURCE_TERMINAL_QUEUED':'CP191_SOURCE_OZMOVE_DISPATCHED',
   sourceGTurn:g.turn,motionStarted:!!g.motion,terminalLabel:terminal,
   originalPostGoDirector7SemanticsCertified:false};
 }
 completeSourceNoRetreatTail(){
  const t=this.return189,g=this.boot.grid;
  yes(this.lethalTailStarted&&t.tailStarted&&!t.tailFinished&&
   t.sourceReturn&&!t.sourceReturn.retreatRequired&&!this.terminal&&
   this.runtime.frame===89&&!this.runtime.halted&&!this.runtime.pendingGo&&
   !g.motion&&!g.encounter&&g.turn===1&&this.boot.globals.gTurn===1,
   'ORIGINAL_POST_LETHAL_AI_TURN_NOT_SETTLED');
  t.tailFinished=true;
  this.completedReturn=true;
  const rearm=this.lifecycle.rearmAfterVerifiedRetreat();
  this.completedBattles=this.lifecycle.completed.length;
  this.lethalTailStarted=false;
  this.events.push({event:'CP191_NO_RETREAT_LETHAL_SOURCE_RETURN_COMPLETE',
   completed:this.completedBattles,status:rearm.status});
  return {status:'CP191_LETHAL_DEFENDER_SOURCE_RETURN_COMPLETE',rearm};
 }
 // CP208: once an AI reply is in flight, finish the previous battle
 // before that move can start another one or move the previous defender.
 // Do not touch the new motion, its AI choice, the turn or the damage.
 _handoffAIReply(){
  const t=this.return189,g=this.boot.grid,m=g.motion;
  if(!this.bridge.committed||!t?.tailStarted||t.tailFinished||m?.mode!=='bot'||
     this.runtime.frame!==89||this.runtime.pendingGo||this.terminal)return;
  const source=t.sourceReturn;
  // A bot backing out of a fight still belongs to the prior encounter.
  if(source.retreatRequired&&!t.playerRetreatStarted)return;
  const target=g.units[g.grid[m.dest]?.occupant];
  if(target?.side!=='player'&&m.slot!==source.encounter.defender&&m.dest!==32)return;
  if(t.playerRetreatStarted)t.auditCompletedPlayerRetreat();
  else{
   yes(this.lethalTailStarted&&!source.retreatRequired,'AI_REPLY_BEFORE_RETURN');
   t.tailFinished=true;
  }
  this.completedReturn=true;
  this.lifecycle.rearmAfterVerifiedRetreat(m);
  this.completedBattles=this.lifecycle.completed.length;
  this.lethalTailStarted=false;
  this.events.push({event:'POST_BATTLE_AI_HANDOFF',bot:m.slot,dest:m.dest,completed:this.completedBattles});
 }
 tick(){
  this._handoffAIReply();
  if(this.terminal&&!this.runtime.pendingGo&&this.runtime.frame===this.terminal.frame)return {status:'CP191_ORIGINAL_TERMINAL_SOURCE_SCORE_REACHED',frame:this.runtime.frame,sourceLabel:this.terminal.sourceLabel};
  const before=this.bridge?.opened,from=this.runtime.frame;
  const result=super.tick();
  // A move onto Earth or the station jumps directly to the end label.
  // No battle return runs in that path to set the terminal state.
  if(from===89&&!this.terminal&&result.status==='GO_APPLIED'){
   const labels=this.runtime.bindings.labels,frame=this.runtime.frame;
   const label=frame===labels.botwin?'BotWin':frame===labels.gundamwin?'GundamWin':null;
   if(label)this.terminal={sourceLabel:label,frame,armor:this.boot.grid.armor.slice(),
    nativeDirector7NavigationCertified:false};
  }
  if(this.lifecycle&&!before&&this.bridge.opened){
   yes(this.bridge.combat.phase==='WEAPON'&&this.runtime.frame===90,
    'SECOND_BATTLE_DID_NOT_ENTER_SOURCE_FRAME90');
   this.totalOpened++;
   this.events.push({event:'CP191_ADDITIONAL_SOURCE_BATTLE_OPENED',frame:90,
    encounter:this.totalOpened,generation:this.lifecycle.activeGeneration});
  }
  return result;
 }
 state(){const s=super.state();const n=this.lifecycle;
  return {...s,secondBattleSupported:!!n,
   battlesOpened:this.totalOpened,completedBattles:this.completedBattles,
   mode:this.terminal&&s.frame===this.terminal.frame?'TERMINAL':s.frame===89&&this.bridge?.committed&&this.return189?.sourceReturn&&
    !this.return189.sourceReturn.retreatRequired&&!this.return189.tailStarted?
     'NO_RETREAT_SOURCE_TAIL':s.mode,
   sourceMode:'RESEARCH_COMPATIBILITY',
   lethalTailSupported:true,
   victoryDefeatCertified:false,terminalSourceLabel:this.terminal?.sourceLabel??null,
   terminalSourceFrame:this.terminal?.frame??null};
 }
 audit(){return {...super.audit(),checkpoint:191,
  originalCombatEngineIdentityReused:true,lifecycle:this.lifecycle?.audit()??null};}
}
root.GundamSourceGameCP191={SourceGame191,SourceEncounterLifecycle191};
})(typeof window!=='undefined'?window:globalThis);
