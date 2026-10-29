/* CP180 — source-ordered GuardStation/ReturnGuards/BackToSpot dispatcher.
 * This port covers ONLY the verified no-threat RETURN_GUARD branch.
 * GuardGrids/protect, runtime native sprite-property coercions, Xtras, renderer,
 * Director RNG and the complete scheduler remain explicitly out of scope.
 * Original source: MovieScript 1 - Start Script.ls, GuardBotScript.ls.
 * The second BackToSpot -> startmoving reenters BEFORE an animation tick.
 * Reuse exactly one CP86 motion; replay the ORIGINAL source's second reset,
 * sound request and nested event calls, not a second independently moving unit.
 */
(function(root){'use strict';
const assert=(ok,msg)=>{if(!ok)throw Error('CP180_SOURCE_BOUNDARY: '+msg);};
const copy=x=>JSON.parse(JSON.stringify(x));
const ORDER=[105,104,106],HOME={105:39,104:30,106:49};
class DirectorGuardReentrancy180 extends root.GundamBattlefieldCP179.OriginalBattlefield179 {
 constructor(runtime,bootstrap,options={}){
  super(runtime,bootstrap,options);
  this.guardReturnCalls=[];this.guardBatches=[];this.activeGuardBatch=null;
  this.sourceScope='no-threat ReturnGuards branch only';
  this.combatBridge=null;this.nativeBattleHandoffs=[];
 }
 _ready(){
  this.sync();const g=this.bootstrap.grid;
  assert(this.runtime.frame===89,'GUARD_RETURN_OUTSIDE_FRAME89');
  assert(g.turn===-1&&this.bootstrap.globals.gTurn===-1,'GUARD_RETURN_OUTSIDE_BOT_TURN');
  assert(!g.motion&&!g.encounter,'GUARD_RETURN_WHILE_MOVEMENT_OR_BATTLE_ACTIVE');
  assert(!this.activeGuardBatch,'REENTRANT_GUARDSTATION_BATCH');
  // CP87's threat detector is SOURCE DERIVED, not a Director GuardGrids port.
  // Refuse to execute the threatened branch or invent a GuardGrids message.
  assert(this.bootstrap.ai.threatenedGuards().length===0,'NATIVE_GUARDGRIDS_PORT_REQUIRED_FOR_THREAT_BRANCH');
  for(const s of ORDER){
   const u=g.units[s],p=this.stage.get(s);
   assert(u&&p,'SOURCE_GUARD_SPRITE_MISSING_'+s);
   if(u.alive&&p.visible!==0){
    assert(this.stage.get(u.grid)?.cx===p.cx&&this.stage.get(u.grid)?.cy===p.cy,
     'GUARD_CP86_VS_DIRECTOR_STAGE_LOCATION_DRIFT_'+s);
    assert(this.bootstrap.globals.gGridList[s-91]===u.grid,'GUARD_GRIDLIST_DRIFT_'+s);
   }
  }
 }
 /** Source MovieScript.ReturnGuards: ordered independent `if` branches. */
 returnGuards(ctx){
  assert(ctx.frame===89&&this.activeGuardBatch,'RETURN_GUARDS_WITHOUT_SOURCE_GUARDSTATION');
  const batch=this.activeGuardBatch;
  assert(batch.calls.length<2,'SOURCE_RETURNGUARDS_CALLED_MORE_THAN_TWICE');
  let choice=null;
  for(const s of ORDER){
   if(this.stage.get(s).visible!==1)continue;
   // Lingo `FindGrid` SNAPS and changes the current cell's member. This is
   // intentionally reevaluated on BOTH calls; do not cache the first result.
   const actual=this.findGridFromStage(s);
   if(actual!==HOME[s]){choice={sprite:s,from:actual,to:HOME[s]};break;}
  }
  const index=batch.calls.length+1;
  if(!choice){batch.calls.push({index,result:0});return 0;}
  assert(!batch.calls.length||
   (batch.calls[0].sprite===choice.sprite&&batch.calls[0].to===choice.to),
   'SECOND_RETURNGUARDS_FOUND_DIFFERENT_GUARD');
  const sent=ctx.sendSprite(choice.sprite,'BackToSpot',{dest:choice.to,sourceCall:index});
  assert(sent.status==='EXECUTED'&&sent.result?.status==='EXECUTED',
   'SOURCE_BACKTOSPOT_STARTMOVING_DISPATCH_FAILED_'+index);
  batch.calls.push({index,result:1,...choice});
  this.guardReturnCalls.push({index,...choice,source:'MovieScript.ReturnGuards → GuardBotScript.BackToSpot'});
  this.record('SOURCE_RETURNGUARDS_DISPATCH',ctx,{index,...choice});
  return 1;
 }
 /** GuardStation evaluates ReturnGuards() *twice* if first returns 1. */
 guardStation(ctx){
  this._ready();
  const batch={frame:ctx.frame,actor:null,calls:[],guardGrids:'CP87 no-threat precondition',done:false};
  this.activeGuardBatch=batch;
  try{
   const one=this.runtime.movieMessage('ReturnGuards');
   assert(one.status==='EXECUTED'&&[0,1].includes(one.result),'FIRST_RETURNGUARDS_MISSING');
   if(one.result===0){batch.done=true;this.guardBatches.push(copy(batch));return 0;}
   // DO NOT short-circuit or cache. This second invocation is a native
   // source call, including nested sendSprite, sound and startmoving resets.
   const two=this.runtime.movieMessage('ReturnGuards');
   assert(two.status==='EXECUTED'&&[0,1].includes(two.result),'SECOND_RETURNGUARDS_MISSING');
   batch.done=true;this.guardBatches.push(copy(batch));
   this.record('SOURCE_GUARDSTATION_TWO_CALLS',ctx,{returns:[one.result,two.result],
    sprites:batch.calls.map(c=>c.sprite||null),secondWasExecuted:true});
   return two.result===1?1:null; // original exits without value if second is 0
  }finally{this.activeGuardBatch=null;}
 }
 backToSpot(ctx,state,payload){
  assert(ctx.frame===89&&ctx.slot>=104&&ctx.slot<=106,'BACKTOSPOT_INVALID_ORIGINAL_CONTEXT');
  const batch=this.activeGuardBatch;
  assert(batch&&Number.isInteger(payload?.dest)&&payload.dest===HOME[ctx.slot],
   'BACKTOSPOT_WITHOUT_VERIFIED_RETURNGUARDS_DEST');
  return ctx.sendSprite(ctx.slot,'startmoving',{dest:payload.dest,
   source:'ReturnGuards.BackToSpot',sourceCall:payload.sourceCall});
 }
 botStartMoving(ctx,state,payload){
  const g=this.bootstrap.grid,m=g.motion;
  if(!m)return super.botStartMoving(ctx,state,payload);
  const batch=this.activeGuardBatch;
  assert(batch&&payload?.source==='ReturnGuards.BackToSpot'&&
   payload.sourceCall===2&&batch.calls.length===1&&
   m.slot===ctx.slot&&m.dest===payload.dest&&m.mode==='bot'&&m.progress===0&&
   state?.sprt===ctx.slot&&state.state===1&&ctx.slot>=104,
   'UNVERIFIED_CONCURRENT_OR_REENTRANT_NATIVE_BOT_MOTION');
  // GuardBotScript.startmoving is invoked twice before the NEXT MOVEIT tick.
  // The second call recomputes the same h1/v1/h2/v2 and resets MOVECYCLE=0.
  // Avoid creating another CP86 movement record or advancing twice.
  const from=g.units[ctx.slot].grid;
  assert(m.from===from&&this.stage.get(ctx.slot).cx===m.h1&&
   this.stage.get(ctx.slot).cy===m.v1,'SECOND_SOURCE_STARTMOVING_DIFFERENT_ORIGIN');
  const current=this.findGridFromStage(ctx.slot);
  assert(current===from,'SECOND_SOURCE_FINDGRID_CHANGED_WHILE_NOT_TICKED');
  if(this.stage.get(from).member!==this.stage.resolve('Grid7'))
   this.stage.member(from,this.stage.resolve('Grid1'),'GuardBotScript.startmoving reentry');
  this.bootstrap.globals.PreBattlePos=from;
  this.stage.member(from,this.stage.resolve('Grid1'),'GuardBotScript.startmoving second clear');
  this.stage.sound(4,'BotMove','GuardBotScript.startmoving second source call');
  Object.assign(state,{grid:from,h1:m.h1,v1:m.v1,h2:m.h2,v2:m.v2,
   DISTANCE:m.distance,MOVECYCLE:0,state:1});
  this.record('SOURCE_SECOND_STARTMOVING_REENTRANT_RESET',ctx,{from,dest:m.dest,
   modelMotionsCreated:1,sourceCalls:2,additionalSoundRequest:true});
 }
 _sourceAI(ctx){
  const ai=this.bootstrap.ai,g=this.bootstrap.grid;
  // Other branches retain ALL of CP179's tested source AI dispatch.
  if(g.turn!==-1||g.motion||g.encounter||ai.pending||ai.threatenedGuards().length)
   return super._sourceAI(ctx);
  const guard=ORDER.find(s=>g.units[s]?.alive&&this.stage.get(s).visible===1&&g.units[s].grid!==HOME[s]);
  if(!guard)return super._sourceAI(ctx);
  this._ready();
  const chosen=ai.choose();
  assert(chosen?.status==='CANDIDATE'&&chosen.kind==='RETURN_GUARD'&&
   chosen.actor===guard&&chosen.dest===HOME[guard],'CP87_SOURCE_RETURNGUARD_CHOICE_DRIFT');
  const r=this.runtime.movieMessage('GuardStation');
  assert(r.status==='EXECUTED'&&r.result===1,'ORIGINAL_GUARDSTATION_DOUBLE_SEND_DID_NOT_COMPLETE');
  const batch=this.guardBatches.at(-1);
  assert(batch?.done&&batch.calls.length===2&&batch.calls.every(c=>c.result===1&&c.sprite===guard),
   'GUARDSTATION_SOURCE_TWO_CALL_EVIDENCE_MISSING');
  assert(g.motion?.slot===guard&&g.motion?.dest===HOME[guard]&&g.motion.progress===0,
   'GUARD_REENTRANCY_CP86_MOTION_DUPLICATION_OR_DRIFT');
  this.bootstrap.globals.gStratCycle=ai.cycle;
  const rec={kind:'RETURN_GUARD',bot:guard,dest:HOME[guard],cycle:ai.cycle,
   originalReturnGuardsCalls:2,sourceBackToSpotCalls:2,sourceStartMovingCalls:2,
   actualModelMotions:1,Director7RuntimeReplayCertified:false};
  this.aiDispatches.push(rec);ai.pending=null;ai.audit('CP180_TWO_CALL_GUARD_STATION',rec);
  this.record('SOURCE_OZMOVE_GUARDSTATION_DISPATCH',ctx,rec);
  return rec;
 }
 /** Native collision is raised by the EXISTING CP86 source MOVEIT model.
  * Open EXISTING CP170/CP168 state before applying the original go(frame+1).
  * No synthetic collision, battle UI, damage or second scheduler is created.
  */
 armCombatBridge(bridge){
  assert(this.bootstrap.initialized&&this.bootstrap.grid===bridge?.grid&&
   bridge?.combat?.phase==='IDLE'&&!bridge.opened&&!bridge.committed,
   'REUSABLE_CP170_BRIDGE_AND_ORIGINAL_MOVIE_REQUIRED');
  assert(!this.combatBridge,'BATTLE_BRIDGE_ALREADY_ARMED');
  this.combatBridge=bridge;return this;
 }
 unitTick(ctx,state){
  const self=this,outerGo=ctx.go;
  const guarded={...ctx,go(target){
   const enc=self.bootstrap.grid.encounter;
   if(enc){
    assert(target==='the frame + 1','ENCOUNTER_EXPECTS_ORIGINAL_FRAME_PLUS_ONE');
    assert(self.combatBridge,'ORIGINAL_CP170_COMBAT_BRIDGE_NOT_ARMED');
    assert(!self.combatBridge.opened&&!self.combatBridge.committed,
     'DUPLICATE_BATTLE_OPEN_ATTEMPT');
    assert(self.bootstrap.globals.gBattleGun===enc.player&&
     self.bootstrap.globals.gBattleBot===enc.bot,'ORIGINAL_MOVIE_BATTLE_GLOBALS_NOT_SET');
    const result=self.combatBridge.open({sourceTurn:self.bootstrap.globals.gTurn,
     gStratCycle:self.bootstrap.globals.gStratCycle});
    assert(result.status==='SOURCE_ENCOUNTER_OPEN','CP170_NATIVE_COLLISION_OPEN_REFUSED_'+result.code);
    self.nativeBattleHandoffs.push({frame:ctx.frame,to:ctx.frame+1,
     ...copy(result.native),source:'CP86 MOVEIT → CP170/CP168 original combat',
     originalScoreNavigationQueued:false,sourceDamageApplied:false});
   }
   const g=outerGo(target);
   if(enc&&g.status==='GO_QUEUED')self.nativeBattleHandoffs.at(-1).originalScoreNavigationQueued=true;
   return g;
  }};
  return super.unitTick(guarded,state);
 }
 register(){
  super.register();
  this.runtime.register('MovieScript',1,'GuardStation',ctx=>this.guardStation(ctx));
  this.runtime.register('MovieScript',1,'ReturnGuards',ctx=>this.returnGuards(ctx));
  this.runtime.register('BehaviorScript',30,'BackToSpot',(ctx,state,payload)=>this.backToSpot(ctx,state,payload));
  this.runtime.register('BehaviorScript',30,'startmoving',
   (ctx,state,payload)=>this.botStartMoving(ctx,state,payload));
  return this;
 }
 audit(){return {...super.audit(),checkpoint:180,guardStationNoThreatReturnBranch:true,
  returnGuardsDoubleCallVerifiedByOriginalSource:true,
  nativeDirector7ReentrancyParityMeasured:false,
  sourceBatches:this.guardBatches.map(copy),sourceCalls:this.guardReturnCalls.length,
  CP170BattleBridgeArmed:!!this.combatBridge,nativeCollisionHandoffs:this.nativeBattleHandoffs.map(copy),
  fullDirectorEmulation:false};}
}
root.GundamBattlefieldCP180={DirectorGuardReentrancy180};
})(typeof window!=='undefined'?window:globalThis);
