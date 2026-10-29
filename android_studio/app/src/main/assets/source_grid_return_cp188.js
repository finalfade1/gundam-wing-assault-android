/* CP188 — Source-gated frame165 GridPlay return and MovieState=1 sprite new.
 * Existing CP170 owns the ONLY grid damage commit; CP86 owns grid positions.
 * CP177 already ports MovieState=0 constructors: preserve them unchanged.
 * DO NOT claim the original Director post-go updateStage/sendSprite/Ozmove tail
 * executes automatically. It is retained as a separately reviewed plan.
 */
(function(root){'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
const verify=(test,why)=>{if(!test)throw Error('CP188_SOURCE_RETURN:'+why);};
const SOURCE_SHA='c10a74b09dbf417cf0a83802723dc40a4d69cd1737fac445ad8795eff49518b7';
class SourceGridReturn188 {
 constructor(runtime,boot,battlefield,bridge,{researchReturn=false}={}){
  verify(runtime?.registerFrameScript&&runtime?.ports&&boot?.globals&&battlefield?.stage&&bridge?.commit,'EXISTING_RUNTIME_BOOT_STAGE_COMMIT_REQUIRED');
  verify(typeof researchReturn==='boolean','EXPLICIT_RESEARCH_MODE_REQUIRED');
  this.e=runtime;this.boot=boot;this.battlefield=battlefield;this.bridge=bridge;
  this.researchReturn=researchReturn;this.installed=false;this.awaitingReturn=false;
  this.sourceReturn=null;this.reentry=[];this.events=[];this._originalGo=null;
  this.tailStarted=false;this.tailFinished=false;this.retreatDestination=null;
  this.sceneProjection=[];
 }
 _assertSource(){
  const action=this.e.scoreActions.score_frame_actions['165'];
  verify(action?.script_member===18&&action?.cast_lib===2&&action?.source_sha256===SOURCE_SHA&&
   action.available_handlers.includes('exitFrame'),'ORIGINAL_165_SCRIPT_NOT_IDENTICAL');
  const g=this.boot.grid,b=this.bridge,session=b.combat.session,base=b.baseline?.encounter;
  verify(this.e.frame===165&&this.boot.globals.MovieState===1&&this.boot.initialized,'NOT_LIVE_NATIVE_RETURN');
  verify(!b.committed&&b.opened&&b.combat.phase==='RESOLVED'&&b.combat.result,'BATTLE_NOT_RESOLVED_EXACTLY_ONCE');
  verify(base&&session?.gBattleGun===base.player&&session?.gBattleBot===base.bot&&
   this.boot.globals.gBattleGun===base.player&&this.boot.globals.gBattleBot===base.bot,
   'ORIGINAL_ENCOUNTER_IDENTITY_CHANGED');
  verify(g?.encounter&&Object.keys(base).every(k=>g.encounter[k]===base[k])&&
   g.motion===null&&g.turn===b.baseline.gridTurn,'ORIGINAL_COLLISION_NOT_SETTLED');
  verify(this.boot.globals.BotToGoBack===base.initiator&&
   this.boot.globals.PreBattlePos===base.entryFrom,'SOURCE_PREBATTLE_POSITION_OR_ACTOR_DRIFT');
  verify([1,-1].includes(session.gTurn)&&Number.isInteger(session.gStratCycle),
   'ORIGINAL_CONTINUE_TURN_UNRESOLVED');
  verify(this.e.bindings.labels.gridplay===89,'SOURCE_GRIDPLAY_LABEL_CHANGED');
  verify(this.e.score.frames['89'].length===95,'SCORE_GRIDPLAY_NOT_ORIGINAL');
  verify(this.e._bindings(89).length===90,'FULL_NATIVE_90_GRID_BINDINGS_MISSING');
  verify(this.boot.globals.gGridList.length===16&&Object.values(g.units).every(u=>
   this.boot.globals.gGridList[u.index-1]===u.grid),
   'PERSISTENT_NATIVE_GRIDLIST_NOT_EQUAL_TO_CP86_UNITS');
  verify(g.grid[base.target]?.occupant===base.initiator&&g.grid[base.entryFrom]?.occupant===null,
   'SOURCE_COLLISION_OCCUPANCY_CHANGED');
  verify(this.e.pendingGo===null&&!this.e.halted,'PREEXISTING_NAVIGATION_OR_FAILURE');
  return base;
 }
 /** CP177 recorded scene-global stage effects. CP178's grid-only stage
  * synchronizer previously treated all member changes, including pilot art,
  * as Grid1..Grid7 and threw UNRECOVERED_NATIVE_MEMBER_TROWA on reentry.
  * Project ONLY operations meaningful to the original frame89 stage; retain
  * all other original effects in the unchanged journal with provenance.
  * This is property-state reconstruction, NEVER claims actual screen pixels. */
 _projectOriginalBattlefieldEffects(){
  const stage=this.battlefield.stage,all=this.boot.effects;
  verify(stage.applied<=all.length,'BOOT_STAGE_JOURNAL_CURSOR_INVALID');
  const allowed=new Set(['grid1','grid2','grid4','grid5','grid6','grid7']);
  for(let i=stage.applied;i<all.length;i++){
   const v=all[i];const applicable=stage.layers.has(v.slot);
   if(v.op==='sprite.visible'&&applicable){
    stage.visible(v.slot,v.value,'CP188 GridPlay original '+v.source);
   }else if(v.op==='sprite.locZ'&&applicable&&
     /GridScript|Gundam|BotScript|GuardBot|Earth|Station|FindGrid/.test(v.source||'')){
    stage.locZ(v.slot,v.value,'CP188 '+v.source);
   }else if(v.op==='set_sprite_loc'&&applicable&&v.source==='MovieScript.FindGrid'){
    stage.loc(v.slot,...v.point,'CP188 source FindGrid location');
   }else if(v.op==='set_sprite_member'&&applicable&&allowed.has(String(v.member).toLowerCase())){
    stage.member(v.slot,stage.resolve(v.member),'CP188 '+v.source);
   }else{
    // Deliberately NOT interpreted as a different sprite/cast or erased.
    this.sceneProjection.push({sourceSeq:v.n,op:v.op,member:v.member??null,
      reason:'ORIGINAL_EFFECT_PRESERVED_NOT_APPLICABLE_TO_GRID89',rendered:false});
   }
  }
  stage.applied=all.length;
  this.events.push({event:'SOURCE_SCENE_EFFECTS_PROJECTED_TO_GRID89',
    ignoredBattleSceneEffects:this.sceneProjection.length,
    originalGlobalEffectsPreserved:true,pixelsRendered:false});
 }
 /** CP177 created these exact same initial source instances; port only the
  * recovered MovieState=1 branch, including original FindGrid side effects. */
 _returnNew(ctx,state,script,prior){
  if(!this.awaitingReturn||this.boot.globals.MovieState!==1)
   return prior(this.e._context({slot:ctx.slot,script,state},'new',{}),state,{});
  verify(ctx.frame===89&&this.bridge.committed,'REENTRY_NEW_OUTSIDE_VERIFIED_GRIDPLAY');
  if(this.reentry.length===0)this._projectOriginalBattlefieldEffects();
  const slot=ctx.slot,st=this.battlefield.stage,g=this.boot.grid;
  verify(state&&Number.isInteger(slot),'MISSING_NATIVE_REENTRY_STATE');
  state.sprt=slot;
  if(script===4){
   verify(slot>=3&&slot<=78,'ORIGINAL_GRID_NEW_SLOT_MISMATCH');
   state.state=0;st.locZ(slot,3,'GridScript.new MovieState=1');
  }else if([2,3,30].includes(script)){
   const u=g.units[slot],expected=slot<=95?2:slot<=103?3:30;
   verify(u&&script===expected&&this.boot.globals.gArmorList[u.index-1]===u.armor&&
    this.boot.globals.gGridList[u.index-1]===u.grid,'UNIT_LINGO_REENTRY_SOURCE_STATE_DRIFT');
   state.state=0;
   if(script!==2)st.visible(slot,1,'Bot/Guard.new resets visible');
   const tile=st.get(u.grid);st.loc(slot,tile.cx,tile.cy,'OriginalUnit.new MovieState=1');
   if(u.armor<1)st.visible(slot,0,'OriginalUnit.new neutralized');
   if(st.get(slot).visible===1){
    const found=this.battlefield.findGridFromStage(slot);
    verify(found===u.grid,'ORIGINAL_FINDGRID_REENTRY_GEOMETRY_DRIFT');state.grid=found;
   }
   st.locZ(slot,st.get(slot).cy,'OriginalUnit.new locV');
  }else if([5,6].includes(script)){
   verify((script===5&&slot===112)||(script===6&&slot===113),'ORIGINAL_STATIC_SCRIPT_SLOT_MISMATCH');
   st.locZ(slot,st.get(slot).cy,'Earth/Station.new locV');
  }else verify(false,'UNKNOWN_SOURCE_REENTRY_SCRIPT');
  const out={slot,script,frame:89,source:'native MovieState=1 .ls new',
   originalD7EventOrderCertified:false,stagePropertiesApplied:true,pixelsRendered:false};
  this.reentry.push(out);return out;
 }
 register(){
  verify(!this.installed,'ALREADY_REGISTERED');this._assertSource;const e=this.e,self=this;
  for(const script of [2,3,30,4,5,6]){
   const k=`behaviorscript:${script}:new`,prior=e.ports.get(k);
   verify(typeof prior==='function','CP177_INITIAL_NEW_MUST_BE_REUSED_'+script);
   const def=e._cat('BehaviorScript',script);
   verify(def&&def.handlers.some(x=>x.toLowerCase()==='new'),'ORIGINAL_REENTRY_SCRIPT_UNAVAILABLE');
   e.register('BehaviorScript',script,'new',function(ctx,state){return self._returnNew(ctx,state,script,prior);},
    {sourceSha256:def.sha256});
  }
  e.registerFrameScript(2,18,'exitFrame',ctx=>{
   if(!this.researchReturn)throw Error('CP188_DIRECTOR_GO_GRIDPLAY_TAIL_AND_REENTRY_UNVERIFIED');
   const encounter=this._assertSource();const b=this.bridge,g=this.boot.grid,session=b.combat.session;
   const plan=b.combat.backToGridSourcePlan({BotToGoBack:encounter.initiator,PreBattlePos:encounter.entryFrom});
   const ops=plan.stage_effects_NOT_executed;
   verify(ops.length===1&&ops[0].op==='go'&&ops[0].target==='GridPlay',
    'CP168_SOURCE_RETURN_PLAN_CHANGED');
   const tail=plan.tail_REQUIRES_Director_go_continuation_validation;
   verify(tail?.[0]?.op==='updateStage','DIRECTOR_POST_GO_TAIL_PROVENANCE_MISSING');
   const result=b.combat.result;
   // Literal independent branches from original Lingo. The script can even
   // send startmoving to a neutralized initiator; do NOT rewrite this as
   // 'both participants alive' (an error in the older CP173 assumption).
   const expectedRetreat=(encounter.initiator===encounter.player&&result.botAfter>0)||
    (encounter.initiator===encounter.bot&&result.playerAfter>0);
   const actualRetreat=tail.filter(x=>x.op==='sendSprite'&&x.method==='startmoving');
   verify(actualRetreat.length===Number(expectedRetreat),'EXACT_ORIGINAL_RETREAT_BRANCH_CHANGED');
   if(expectedRetreat)verify(actualRetreat[0].sprite===encounter.initiator&&
    actualRetreat[0].args?.[0]===encounter.entryFrom,'ORIGINAL_RETREAT_TARGET_CHANGED');
   const nav=ctx.go('GridPlay');verify(nav.status==='GO_QUEUED'&&nav.to===89,'SOURCE_GO_GRIDPLAY_REFUSED');
   const committed=b.commit();verify(committed.status==='SOURCE_RESULT_APPLIED_ONCE','CP170_STRICT_GRID_COMMIT_FAILED:'+committed.code);
   // The source Lingo had already written its battle result to gArmorList.
   // CP170 owns the CP86 model commit. Keep same identities, no new startit().
   verify(session.gArmorList.every((a,i)=>a===g.armor[i]),'SOURCE_ARMOR_CHANGED_DURING_COMMIT');
   this.boot.globals.gArmorList=session.gArmorList.slice();
   this.boot.globals.gTurn=session.gTurn;this.boot.globals.gStratCycle=session.gStratCycle;
   // CP86 occupancy index can still point to a dead attacker at the collision
   // tile. Original reentry hides dead sprites and finds surviving sprites.
   if(!g.units[encounter.initiator].alive){
    g.grid[encounter.target].occupant=g.units[encounter.defender].alive?encounter.defender:null;
   }
   this.awaitingReturn=true;
   this.sourceReturn={encounter:clone(encounter),plan:clone(tail),resultSeq:b.combat.result.sequence??null,
    armor:clone(g.armor),turn:session.gTurn,retreatRequired:expectedRetreat,
    authoredRetreatTargetsDeadActor:expectedRetreat&&!g.units[encounter.initiator].alive,
    gridplayGoRequested:true,postGoLingoTailNotExecuted:true};
   this.events.push({event:'ORIGINAL_165_GRIDPLAY_GO_QUEUED',originalSourceSha256:SOURCE_SHA,
    damageCommitCount:1,researchNavigation:true,postGoTailNotExecuted:true});
   return {status:'GRIDPLAY_RETURN_QUEUED',frame:ctx.frame,gridCommittedOnce:true};
  },{sourceSha256:SOURCE_SHA});
  const previous=e._applyPending;
  e._applyPending=function(){
   const was=self.awaitingReturn,old=this.pendingGo&&clone(this.pendingGo);
   const out=previous.call(this);
   if(was&&out.status!=='BLOCKED'){
    verify(old?.from===165&&old.to===89&&out.frame===89,'ORIGINAL_GRIDPLAY_REENTRY_UNEXPECTED');
    verify(self.reentry.length===90&&self.boot.initialized&&self.boot.globals.MovieState===1,
     'ALL_NINETY_ORIGINAL_REENTRY_BEHAVIORS_REQUIRED');
    self.awaitingReturn=false;
    self.events.push({event:'ORIGINAL_MOVIESTATE1_GRID_REENTERED',
     recreatedBehaviors:self.reentry.length,onceCommitted:self.bridge.committed,
     completeReturnTailExecuted:false});
   }
   return out;
  };
  this.installed=true;return this;
 }
 /** Explicitly opt-in to the SOURCE-ORDERED POST-go tail. Only the
  * bot-initiated living-pair branch is supported by existing CP179
  * startmoving with unchanged original CP86 checks. Other branches remain
  * named hard stops, not silently resumed or routed to a substitute AI. */
 researchResumeBotRetreat(){
  verify(this.researchReturn&&this.installed&&!this.awaitingReturn&&this.sourceReturn&&
   this.e.frame===89&&this.e.started&&!this.e.halted,'GRIDPLAY_RETURN_REQUIRED');
  verify(!this.tailStarted&&!this.tailFinished&&!this.e.pendingGo,'ORIGINAL_TAIL_ALREADY_STARTED');
  const g=this.boot.grid,n=this.sourceReturn.encounter,tail=this.sourceReturn.plan;
  verify(this.bridge.committed&&!g.encounter&&!g.motion&&g.turn===null,'SOURCE_GRID_RETURN_NOT_COMMITTED');
  verify(this.sourceReturn.retreatRequired&&tail.length>=2&&tail[0].op==='updateStage',
   'NOT_THE_SOURCE_RETREAT_BRANCH');
  const move=tail.filter(x=>x.op==='sendSprite'&&x.method==='startmoving');
  verify(move.length===1&&move[0].sprite===n.initiator&&move[0].args?.[0]===n.entryFrom,
   'RETREAT_SOURCE_SENDSPRITE_UNVERIFIED');
  const u=g.units[n.initiator],def=g.units[n.defender],actor=this.e.active.get(n.initiator);
  verify(u?.alive&&def?.alive&&u.side==='bot'&&u.grid===n.target&&def.grid===n.target&&
   g.grid[n.target]?.occupant===n.initiator&&g.grid[n.entryFrom]?.occupant===null,
   'BOT_RETREAT_OR_COLLISION_INDEX_DRIFT');
  verify(this.sourceReturn.turn===-1&&this.boot.globals.gTurn===-1&&
   actor?.script===(n.initiator<=103?3:30)&&actor.state?.state===0&&
   actor.state.sprt===n.initiator,'ORIGINAL_BOT_RETREAT_SOURCE_TURN_OR_BEHAVIOR_UNAVAILABLE');
  verify(g.armor.every((v,i)=>v===this.sourceReturn.armor[i])&&
   this.boot.globals.gArmorList.every((v,i)=>v===g.armor[i]),'POST_GO_GRID_ARMOR_MUTATED');
  // Original script's updateStage request is acknowledged as a native Xtra
  // barrier; the stage model is NOT the Android framebuffer.
  g.turn=-1;
  const result=this.e.sendSprite(n.initiator,'startmoving',{dest:n.entryFrom});
  verify(result.status==='EXECUTED'&&g.motion?.slot===n.initiator&&
   g.motion.dest===n.entryFrom,'EXISTING_ORIGINAL_BOT_STARTMOVING_FAILED_'+JSON.stringify(result)+'_'+JSON.stringify(g.motion));
  this.tailStarted=true;this.retreatDestination=n.entryFrom;
  this.events.push({event:'SOURCE_POST_GO_BOT_RETREAT_STARTED',sourceMessage:'sendSprite(startmoving)',
   engine:'CP179/CP86',updateStageRendered:false,nativeGoResumeVerified:false});
  return {status:'SOURCE_BOT_RETREAT_MOVING',actor:n.initiator,to:n.entryFrom,
   actualOriginalSpriteHandlerInvoked:true,originalDirectorGoResumeCertified:false};
 }
 /** Call AFTER the existing CP179 MOVEIT ticks. CP86 uses one occupancy
  * slot; the stationary collision survivor needs to be indexed again after
  * the moving attacker vacates their jointly occupied combat hex. CP173
  * already identified and tested this exact restoration rule. */
 auditCompletedBotRetreat(){
  verify(this.tailStarted&&!this.tailFinished&&this.retreatDestination!==null,
   'SOURCE_RETREAT_NOT_STARTED_OR_ALREADY_COMPLETED');
  const g=this.boot.grid,n=this.sourceReturn.encounter,actor=g.units[n.initiator],other=g.units[n.defender];
  verify(!g.motion&&!g.encounter&&actor?.alive&&other?.alive&&
   actor.grid===n.entryFrom&&other.grid===n.target&&g.turn===1&&
   this.boot.globals.gTurn===1&&g.grid[n.entryFrom]?.occupant===n.initiator&&
   g.grid[n.target]?.occupant===null,'RETREAT_FINAL_STATE_DISAGREES_WITH_SOURCE_CP86');
  g.grid[n.target].occupant=n.defender;
  verify(g.armor.every((v,i)=>v===this.sourceReturn.armor[i]),'RETREAT_CHANGED_COMBAT_DAMAGE');
  this.tailFinished=true;this.events.push({event:'SOURCE_POST_GO_BOT_RETREAT_COMPLETED',
   participant:n.initiator,turn:g.turn,defenderOccupancyRestored:n.defender,
   additionalDamageCommits:0,authenticDirector7TimingVerified:false});
  return {status:'RESEARCH_BOT_RETREAT_COMPLETE_PLAYER_TURN',turn:g.turn,
   sourceRetreatReused:true,additionalDamageCommits:0,frame:this.e.frame};
 }
 audit(){return {checkpoint:188,researchReturn:this.researchReturn,
  originalDirector7GoResumeCertified:false,sourceReturn:this.sourceReturn&&clone(this.sourceReturn),
  movieState1NewInstances:this.reentry.length,events:this.events.map(clone),
  damageCommitted:this.bridge.committed,postGoSourceTailExecuted:false,
  originalStagePixelsRendered:false,sourceSceneEffectsRetainedUnprojected:this.sceneProjection.length,
  tailStarted:this.tailStarted,
  tailFinished:this.tailFinished};}
}
root.GundamSourceGridReturnCP188={SourceGridReturn188,SOURCE_SHA};
})(typeof window!=='undefined'?window:globalThis);
