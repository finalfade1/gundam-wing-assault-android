/* CP179: Source-ordered CheckGrid/FindGrid and first bot turn, preserving CP178.
 * Native cast name policy from Macromedia Learning Lingo / Director MX manuals:
 * the LOWEST numbered cast member in the LOWEST numbered cast is used for
 * duplicate names. Here our grid-member evidence is specifically castLib 1.
 * This is DOCUMENTED DIRECTOR semantics (including contemporaneous Learning
 * Lingo), but exact original Director 7 on-device behavior is not yet replayed.
 * Native clock, binary bitmap/ink rollOver and film loops are NOT implemented.
 */
(function(root){'use strict';
const fail=why=>{throw Error('CP179_SOURCE_BOUNDARY: '+why);};
const requireTrue=(ok,why)=>{if(!ok)fail(why);};
const copy=x=>JSON.parse(JSON.stringify(x));
class OriginalBattlefield179 extends root.GundamBattlefieldCP178.OriginalBattlefield178 {
 constructor(runtime,bootstrap,{evidence=root.GundamCP178CastEvidence,soundBusy2=null,
     guardDraw=null,fallbackDraw=null}={}){
  super(runtime,bootstrap,{evidence,soundBusy2});
  this.castLookupPolicy={name:'lowest cast library, then lowest member index',scope:'original cast library 1',
   source:'Macromedia Learning Lingo; Director MX 2004 Using Director Chapter 2',
   independentlyVerifiedInDirector7:false};
  this.castSelections=[];this.aiDispatches=[];this.preFinalDispatches=[];
  this.guardDraw=guardDraw;this.fallbackDraw=fallbackDraw;
  // Override ONLY the name-to-member policy. Do not replace CP178's score
  // layer model or hide the original ambiguous cast entries.
  this.stage.resolve=(name)=>{
   const matches=(this.stage.names.get(String(name).trim().toLowerCase())||[]).slice().sort((a,b)=>a-b);
   requireTrue(matches.length>0,'UNRECOVERED_NATIVE_MEMBER_'+name);
   const result=matches[0];
   requireTrue(matches.every(n=>this.stage.evidence.grid_members[String(n)].cast_library===1),
    'NONLIBRARY1_MEMBER_LOOKUP_MUST_RESOLVE_LIBRARY_SCOPE');
   this.castSelections.push({name:String(name),castLibrary:1,chosen:result,
    candidates:matches,precedence:'MIN_MEMBER_IN_MIN_CAST',source:this.castLookupPolicy.source});
   return result;
  };
 }
 // CP177 MovieScript.FindGrid compares current sprite center with grid
 // centers, scans grid cells 3..78 in order, SNAPS sprite center on match,
 // writes Grid5 or Grid7 as a side effect. CP178 previously used cached
 // CP86 grid indexes rather than the actual pre-terminal sprite location.
 findGridFromStage(slot){
  const unit=this.stage.get(slot),matches=[];
  for(let ch=3;ch<=78;ch++){
   const g=this.stage.layers.get(ch);if(g&&Math.abs(unit.cx-g.cx)<15&&Math.abs(unit.cy-g.cy)<15)matches.push(ch);
  }
  requireTrue(matches.length===1,'DIRECTOR_FINDGRID_PRECOMMIT_GEOMETRY_MISMATCH_'+slot+'_'+matches.join('_'));
  const cell=matches[0],target=this.stage.get(cell);
  this.stage.loc(slot,target.cx,target.cy,'MovieScript.FindGrid snap');
  this.stage.member(cell,slot<96?this.stage.resolve('Grid5'):this.stage.resolve('Grid7'),
   'MovieScript.FindGrid');
  return cell;
 }
 checkGrid(ctx){
  this.sync();const slot=ctx.slot,u=this.bootstrap.grid.units[slot];
  requireTrue(u,'ORIGINAL_CHECKGRID_UNKNOWN_UNIT');
  if(!u.alive||this.stage.get(slot).visible===0)return;
  // Source differences: BotScript sets locZ before FindGrid, Guard and
  // Gundam scripts call FindGrid then update locZ.
  if(slot>=96&&slot<=103)this.stage.locZ(slot,this.stage.get(slot).cy,'BotScript.CheckGrid');
  const cell=this.findGridFromStage(slot);
  if(slot<96||slot>=104)this.stage.locZ(slot,this.stage.get(slot).cy,'OriginalUnit.CheckGrid');
  this.stage.member(cell,slot<96?this.stage.resolve('Grid5'):this.stage.resolve('Grid6'),
   slot<96?'GundamScript.CheckGrid':slot>=104?'GuardBotScript.CheckGrid':'BotScript.CheckGrid');
  const state=this.runtime.active.get(slot)?.state;requireTrue(state?.sprt===slot,'AUTHORED_UNIT_BEHAVIOR_STATE_MISSING');
  state.grid=cell;
  this.record('SOURCE_CHECKGRID_WITH_FINDGRID',ctx,{grid:cell,oldModelGrid:u.grid,
   beforeTerminalMove:!!this.bootstrap.grid.motion,guard:slot>=104});
 }
 _previewPreFinalMotion(slot){
  const g=this.bootstrap.grid,m=g.motion;
  requireTrue(m&&m.slot===slot,'PRE_FINAL_MOTION_SOURCE_CONTEXT_MISSING');
  requireTrue(m.progress+1>=m.distance,'NOT_A_FINAL_SOURCE_MOVEIT_TICK');
  // Validate complete original 16-unit FindGrid geometry BEFORE mutating
  // any CP86 state. Source's sendAllSprites(#CheckGrid) runs before final
  // snap; the old motion's visible sprite position is therefore decisive.
  for(let s=91;s<=106;s++){
   const u=g.units[s],sprite=this.stage.layers.get(s);
   requireTrue(u&&sprite,'PRE_FINAL_ORIGINAL_UNIT_UNAVAILABLE_'+s);
   if(!u.alive||sprite.visible===0)continue;
   let n=0;for(let c=3;c<=78;c++){
    const cell=this.stage.layers.get(c);
    if(cell&&Math.abs(sprite.cx-cell.cx)<15&&Math.abs(sprite.cy-cell.cy)<15)n++;
   }
   requireTrue(n===1,'PRE_FINAL_NATIVE_FINDGRID_MISSING_OR_MULTIPLE_'+s+'_'+n);
  }
  // Direct source can overwrite a friendly bot's tile; CP86 disallows it.
  // Fail rather than silently pretend the engine implements that behavior.
  if(m.mode==='bot'){
   const occupant=g.grid[m.dest]?.occupant;
   requireTrue(!occupant||occupant===slot||g.units[occupant]?.side!=='bot',
    'ORIGINAL_BOT_DESTINATION_FRIENDLY_OCCUPANCY_UNMODELLED');
  }
 }
 _sourceAI(ctx){
  const boot=this.bootstrap,ai=boot.ai;
  requireTrue(ai&&ai.grid===boot.grid,'ORIGINAL_CP87_AI_OR_GRID_MISSING');
  // Critical: original Lingo consumes random() ONLY if that branch executes.
  // Eagerly sampling both callbacks would shift the game's RNG sequence.
  let candidate=ai.choose();
  if(candidate?.code==='RANDOM_GUARD_CHOICE_REQUIRED'){
   requireTrue(typeof this.guardDraw==='function','DIRECTOR_RANDOM_GUARD_DRAW_NOT_SUPPLIED');
   const draw=this.guardDraw(candidate.threats.length);requireTrue(Number.isInteger(draw),'INVALID_EXPLICIT_GUARD_RNG');
   candidate=ai.choose({guardDraw:draw});
  }
  if(candidate?.code==='RANDOM_FALLBACK_CHOICE_REQUIRED'){
   requireTrue(typeof this.fallbackDraw==='function','DIRECTOR_RANDOM_FALLBACK_DRAW_NOT_SUPPLIED');
   const fall=this.fallbackDraw(candidate.guards.length);requireTrue(Number.isInteger(fall),'INVALID_EXPLICIT_FALLBACK_RNG');
   candidate=ai.choose({fallbackDraw:fall});
  }
  requireTrue(candidate?.status!=='BLOCKED','ORIGINAL_AI_SOURCE_CONSTRAINT_'+candidate?.code);
  if(candidate.status==='NAVIGATION_REQUEST')return ctx.go('GundamWin');
  // GuardStation has two syntactically distinct ReturnGuards() calls.
  // CP87 correctly recorded this unresolved original reentrancy hazard.
  // DO NOT approximate it by running ReturnGuards() just once.
  requireTrue(candidate.kind!=='RETURN_GUARD','NATIVE_GUARDSTATION_DOUBLE_RETURNGUARDS_CALL_UNVERIFIED');
  const before=boot.grid.motion;
  requireTrue(!before,'ORIGINAL_AI_SELECTED_WHILE_MOTION_ACTIVE');
  const sent=ctx.sendSprite(candidate.actor,'startmoving',{dest:candidate.dest,aiSource:candidate.kind});
  requireTrue(sent.status==='EXECUTED'&&!!boot.grid.motion&&boot.grid.motion.slot===candidate.actor,
   'ORIGINAL_AI_SENDSPRITE_DID_NOT_START_SOURCE_BOT_MOVEMENT');
  boot.globals.gStratCycle=ai.cycle;
  const record={kind:candidate.kind,bot:candidate.actor,dest:candidate.dest,cycle:ai.cycle,
   fromSource:'MovieScript.Ozmove / GuardStation via CP87',
   firstBotTickOnSameExitFramePossible:true};
  this.aiDispatches.push(record);ai.pending=null;ai.audit('ORIGINAL_CP179_RUNTIME_SENDSPRITE',record);
  this.record('SOURCE_OZMOVE_DISPATCH',ctx,record);
  return record;
 }
 botStartMoving(ctx,state,payload){
  this.sync();const slot=ctx.slot,dest=payload?.dest,boot=this.bootstrap,g=boot.grid;
  requireTrue(slot>=96&&slot<=106&&Number.isInteger(dest),'ORIGINAL_BOT_STARTMOVING_ARGUMENTS');
  requireTrue(boot.globals.gTurn===-1&&g.turn===-1,'ORIGINAL_BOT_PHASE_REQUIRED');
  requireTrue(g.units[slot]?.alive&&this.stage.get(slot)?.visible!==0,'ORIGINAL_BOT_IS_NOT_VISIBLE');
  requireTrue(this.stage.layers.has(dest)&&dest>=3&&dest<=78,'ORIGINAL_BOT_DEST_NOT_SCORE_CELL');
  const from=g.units[slot].grid;
  requireTrue(!g.motion,'BOT_MOVE_WHILE_ANOTHER_MOVE_RUNNING');
  const r=g.moveBotManual(slot,dest);
  requireTrue(r.status!=='BLOCKED','EXISTING_CP86_MODEL_REJECTS_ORIGINAL_BOT_MOVE_'+r.reason);
  requireTrue(state?.sprt===slot&&state.state===0,'ORIGINAL_BOT_STATE_IS_NOT_IDLE');
  // BotScript/GuardBotScript.startmoving executes Grid7 comparison, then
  // writes Grid1 (twice in bot source), and stores PreBattlePos.
  if(this.stage.get(from).member!==this.stage.resolve('Grid7'))
   this.stage.member(from,this.stage.resolve('Grid1'),'BotScript.startmoving initial grid clear');
  boot.globals.PreBattlePos=from;
  this.stage.member(from,this.stage.resolve('Grid1'),'BotScript.startmoving grid clear');
  this.stage.sound(4,'BotMove','BotScript/GuardBotScript.startmoving');
  state.grid=from;state.h1=g.motion.h1;state.v1=g.motion.v1;
  state.h2=g.motion.h2;state.v2=g.motion.v2;state.DISTANCE=g.motion.distance;
  state.MOVECYCLE=0;state.state=1;
  this.record('SOURCE_BOT_STARTMOVING',ctx,{from,dest,distance:g.motion.distance,
   sourceScript:slot>=104?'GuardBotScript':'BotScript',cp86Reused:true});
 }
 unitTick(ctx,state){
  this.sync();const g=this.bootstrap.grid;
  if(state?.state!==1)return super.unitTick(ctx,state);
  const m=g.motion;
  requireTrue(m?.slot===ctx.slot,'CP179_DIRECTOR_MOVEIT_WRONG_SPRITE');
  if(m.progress+1<m.distance)return super.unitTick(ctx,state);
  this._previewPreFinalMotion(ctx.slot);
  // Original Gundam/Bot/Guard MOVEIT: sendAllSprites(#CheckGrid) BEFORE
  // set loc(sprite) = point(h2,v2), reset occupied grid and setAt(gGridList).
  const before={slot:ctx.slot,progress:m.progress,from:m.from,dest:m.dest,sourceOrder:'sendAllSprites first'};
  const replies=this.runtime.sendAllSprites('CheckGrid');
  requireTrue(replies.status!=='BLOCKED','ORIGINAL_PRE_FINAL_CHECKGRID_REJECTED');
  this.preFinalDispatches.push(before);
  const previousGrid=state.grid;
  requireTrue(Number.isInteger(previousGrid),'MOVING_UNIT_CHECKGRID_DID_NOT_RETURN_GRID');
  const tick=g.tick();requireTrue(tick.status!=='BLOCKED'&&tick.event!=='MOVEIT_STEP',
   'CP86_TERMINAL_STEP_DISAGREES_WITH_SOURCE');
  this.stage.loc(ctx.slot,m.h2,m.v2,'Gundam/Bot/Guard.MOVEIT terminal snap');
  state.state=0;state.MOVECYCLE=m.progress+1;
  this.stage.member(previousGrid,this.stage.resolve('Grid1'),'Gundam/Bot/Guard.MOVEIT reset grid before FindGrid');
  const newGrid=this.findGridFromStage(ctx.slot);
  state.grid=newGrid;
  requireTrue(newGrid===g.units[ctx.slot].grid&&newGrid===m.dest,
   'CP86_TERMINAL_FINDGRID_GRID_DRIFT');
  this.bootstrap.globals.gGridList[ctx.slot-91]=newGrid;
  this.stage.locZ(ctx.slot,this.stage.get(ctx.slot).cy,'Gundam/Bot/Guard.MOVEIT');
  this.record('ORIGINAL_MOVEIT_TERMINAL_SOURCE_ORDER',ctx,
   {sourceGridBeforeReset:previousGrid,to:newGrid,event:tick.event,preFinalCheckGrid:1});
  if(m.mode==='player'){
   if(newGrid===40)return ctx.go('GundamWin');
   this.bootstrap.globals.gTurn=-1;
   if(tick.event==='BATTLE_ENCOUNTER'){
    this.bootstrap.globals.gBattleGun=tick.player;this.bootstrap.globals.gBattleBot=tick.bot;
    this.bootstrap.globals.BotToGoBack=ctx.slot;
    return ctx.go('the frame + 1');
   }
   requireTrue(tick.event==='MOVE_COMPLETED','ORIGINAL_GUNDAM_MOVE_UNEXPECTED_'+tick.event);
   return this._sourceAI(ctx);
  }
  if(newGrid===32)return ctx.go('BotWin');
  this.bootstrap.globals.gTurn=1;
  if(tick.event==='BATTLE_ENCOUNTER'){
   this.bootstrap.globals.gBattleGun=tick.player;this.bootstrap.globals.gBattleBot=tick.bot;
   this.bootstrap.globals.BotToGoBack=ctx.slot;
   return ctx.go('the frame + 1');
  }
  requireTrue(tick.event==='MOVE_COMPLETED','ORIGINAL_BOT_MOVE_UNEXPECTED_'+tick.event);
  return this.record('ORIGINAL_BOT_MOVE_FINISHED_PLAYER_TURN',ctx,{cell:newGrid});
 }
 register(){super.register();
  for(const script of [3,30])this.runtime.register('BehaviorScript',script,'startmoving',
   (ctx,state,payload)=>this.botStartMoving(ctx,state,payload));
  return this;
 }
 audit(){return {...super.audit(),checkpoint:179,castLookupPolicy:copy(this.castLookupPolicy),
  grid6Chosen:this.castSelections.find(c=>c.name.toLowerCase()==='grid6')?.chosen??null,
  checkGridPreTerminalDispatches:this.preFinalDispatches.length,
  actualSourceAISpriteDispatches:this.aiDispatches.length,
  returnGuardsDoubleCallVerified:false,fullDirectorEmulation:false};}
}
root.GundamBattlefieldCP179={OriginalBattlefield179};
})(typeof window!=='undefined'?window:globalThis);
