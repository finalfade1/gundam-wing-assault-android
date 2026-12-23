/* CP189: Source-gated post-GridPlay player-initiator retreat; CP188 owns
 * frame165 one-time commit, CP178 owns GundamScript.startmoving source effects,
 * CP86 owns all movement, CP179/180 owns Ozmove/AI. No new combat or AI.
 * Strict Director 7 go/updateStage continuation remains uncertified.
 */
(function(root){'use strict';
const fail=s=>{throw Error('CP189_SOURCE_TAIL:'+s);};
const yes=(c,s)=>{if(!c)fail(s);};
class SourcePostBattleTail189 extends root.GundamSourceGridReturnCP188.SourceGridReturn188 {
 constructor(e,boot,battlefield,bridge,opts={}){
  super(e,boot,battlefield,bridge,opts);
  this.cp189Installed=false;this.playerRetreatStarted=false;this.playerRetreatFinished=false;
  this.indexRestoredDuringAI=false;this.automaticAITriggered=false;this.playerRetreatEvents=[];
 }
 register(){
  yes(!this.cp189Installed,'ALREADY_INSTALLED');super.register();
  const e=this.e,self=this,b=this.battlefield;
  const origStart=e.ports.get('behaviorscript:2:startmoving');
  yes(typeof origStart==='function','CP178_PLAYER_STARTMOVING_PORT_NOT_PRESENT');
  const original=e._cat('BehaviorScript',2);
  yes(original?.handlers.some(x=>x.toLowerCase()==='startmoving')&&original.sha256,'ORIGINAL_GUNDAMSCRIPT_NOT_AVAILABLE');
  e.register('BehaviorScript',2,'startmoving',function(ctx,state,payload){
   if(payload?.source!=='CP189_ORIGINAL_165_POST_GO')return origStart(ctx,state,payload);
   return self._playerRetreatStart(ctx,state,payload);
  },{sourceSha256:original.sha256});
  const priorAI=b._sourceAI.bind(b);
  b._sourceAI=function(ctx){
   if(self.playerRetreatStarted&&!self.indexRestoredDuringAI){
    const n=self.sourceReturn.encounter,g=self.boot.grid;
    yes(g.turn===-1&&g.motion===null&&g.units[n.initiator].grid===n.entryFrom&&
      g.units[n.defender].grid===n.target&&g.grid[n.target].occupant===null&&
      g.grid[n.entryFrom].occupant===n.initiator,
      'PLAYER_TERMINAL_MOTION_OR_COLLISION_INDEX_UNEXPECTED');
    // CP86 has a one-occupant index, but native score has two sprites sharing
    // the collision hex. After initiator vacates it, the defender remains.
    g.grid[n.target].occupant=n.defender;
    self.indexRestoredDuringAI=true;
    self.playerRetreatEvents.push({event:'ORIGINAL_DEFENDER_OCCUPANCY_RESTORED_BEFORE_OZMOVE',
     actor:n.defender,cell:n.target,damageCommits:1});
   }
   const before=b.aiDispatches.length;
   const r=priorAI(ctx);
   if(self.playerRetreatStarted&&b.aiDispatches.length>before)self.automaticAITriggered=true;
   return r;
  };
  this.cp189Installed=true;return this;
 }
 _checkPlayerReturn(){
  yes(this.cp189Installed&&this.researchReturn&&this.researchReturn===true&&this.installed,
   'EXPLICIT_RESEARCH_MODE_REQUIRED');
  yes(!this.awaitingReturn&&this.sourceReturn&&this.e.frame===89&&!this.e.halted&&
   !this.e.pendingGo&&this.bridge.committed&&this.reentry.length===90,
   'ORIGINAL_FULL_GRID_REENTRY_REQUIRED');
  yes(!this.tailStarted&&!this.tailFinished&&!this.playerRetreatStarted,'TAIL_ALREADY_STARTED');
  const n=this.sourceReturn.encounter,g=this.boot.grid,tail=this.sourceReturn.plan;
  yes(n.initiator===n.player&&n.defender===n.bot&&n.entryFrom>=3&&n.entryFrom<=78&&
   n.target>=3&&n.target<=78&&this.sourceReturn.retreatRequired,
   'SOURCE_PLAYER_INITIATOR_RETREAT_NOT_APPLICABLE');
  yes(tail[0]?.op==='updateStage'&&tail.filter(v=>v.op==='sendSprite').length===1&&
   tail.find(v=>v.op==='sendSprite')?.sprite===n.initiator&&
   tail.find(v=>v.op==='sendSprite')?.args[0]===n.entryFrom,
   'EXACT_SOURCE_165_PLAYER_RETREAT_BRANCH_MISSING');
  yes(this.sourceReturn.turn===1&&this.boot.globals.gTurn===1&&g.turn===null&&
   !g.motion&&!g.encounter&&g.units[n.initiator]?.alive&&g.units[n.defender]?.alive&&
   g.units[n.initiator].grid===n.target&&g.units[n.defender].grid===n.target&&
   g.grid[n.target].occupant===n.initiator&&g.grid[n.entryFrom].occupant===null,
   'ORIGINAL_LIVE_PLAYER_COLLISION_STATE_CHANGED');
  yes(this.boot.globals.PossibleL.includes(n.entryFrom-n.target),
   'SOURCE_GUNDAMSCRIPT_POSSIBLEL_RETURN_OFFSET_ABSENT');
  const u=this.e.active.get(n.initiator),p=this.battlefield.stage.get(n.initiator);
  yes(u?.script===2&&u?.state?.sprt===n.initiator&&u.state.state===0&&
   p?.visible===1,'ORIGINAL_GUNDAMSCRIPT_SPRITE_NOT_READY');
  yes(g.armor.every((v,i)=>v===this.sourceReturn.armor[i]),'RETURN_ARMOR_NOT_STABLE');
  return n;
 }
 _playerRetreatStart(ctx,state,payload){
  const n=this._checkPlayerReturn(),g=this.boot.grid,b=this.battlefield;
  yes(ctx.frame===89&&ctx.slot===n.initiator&&payload.dest===n.entryFrom,
   'WRONG_ORIGINAL_GUNDAM_SOURCE_EVENT');
  // All conditions that can be established from source are checked BEFORE
  // setting the turn or starting the existing CP86 engine.
  yes(Number.isInteger(g.units[n.initiator].grid)&&this.boot.globals.gGridList[n.initiator-91]===n.target,
   'GUNDAM_GRIDLIST_DIFFERENCE');
  const sourceGrid=b.findGridFromStage(ctx.slot);
  yes(sourceGrid===n.target,'SOURCE_FINDGRID_RETURNED_UNEXPECTED_CELL');
  g.turn=1;const result=g.startSourceRetreat(n.initiator,n.entryFrom,n);
  yes(result.status!=='BLOCKED'&&g.motion?.slot===n.initiator&&g.motion?.dest===n.entryFrom&&
   g.motion.mode==='player','ORIGINAL_CP86_SOURCE_RETREAT_REJECTED_'+result.reason);
  if(b.stage.get(sourceGrid).member!==b.stage.resolve('Grid7'))
   b.stage.member(sourceGrid,b.stage.resolve('Grid1'),'GundamScript.startmoving original clear');
  this.boot.globals.PreBattlePos=sourceGrid;
  b.stage.sound(2,'gundam_move','GundamScript.startmoving original player retreat');
  Object.assign(state,{grid:sourceGrid,h1:g.motion.h1,v1:g.motion.v1,
   h2:g.motion.h2,v2:g.motion.v2,DISTANCE:g.motion.distance,
   MOVECYCLE:0,state:1});
  for(let ch=3;ch<=78;ch++)if(b.stage.layers.has(ch)&&b.stage.get(ch).member===19)
   b.stage.member(ch,16,'GundamScript.HidePossible');
  this.tailStarted=true;this.playerRetreatStarted=true;
  this.playerRetreatEvents.push({event:'ORIGINAL_PLAYER_STARTMOVING_SOURCE_HANDLER',
   actor:n.initiator,from:n.target,to:n.entryFrom,source:'GundamScript.startmoving',
   cp86Reused:true,originalGoResumeCertified:false});
  return {status:'CP189_ORIGINAL_PLAYER_RETREAT_STARTED',actor:n.initiator,to:n.entryFrom};
 }
 researchResumePlayerRetreat(){
  const n=this._checkPlayerReturn();
  // Source `updateStage` is still a barrier; do not claim rendered pixels.
  const r=this.e.sendSprite(n.initiator,'startmoving',
   {dest:n.entryFrom,source:'CP189_ORIGINAL_165_POST_GO'});
  yes(r.status==='EXECUTED'&&r.result?.status==='CP189_ORIGINAL_PLAYER_RETREAT_STARTED',
   'SOURCE_PLAYER_SENDSPRITE_DISPATCH_FAILED');
  return {status:'CP189_ORIGINAL_PLAYER_RETREAT_MOVING',actor:n.initiator,
   destination:n.entryFrom,sourceHandler:'GundamScript.startmoving',
   sourceGoContinuationUncertified:true,updateStagePixelsRendered:false};
 }
 auditCompletedPlayerRetreat(){
  yes(this.playerRetreatStarted&&!this.playerRetreatFinished&&this.tailStarted,
   'PLAYER_RETREAT_MISSING_OR_ALREADY_COMPLETED');
  const n=this.sourceReturn.encounter,g=this.boot.grid;
  yes(this.indexRestoredDuringAI&&g.units[n.initiator].grid===n.entryFrom&&
   g.units[n.defender].grid===n.target&&g.grid[n.target].occupant===n.defender&&
   g.grid[n.entryFrom].occupant===n.initiator&&
   this.boot.globals.gGridList[n.initiator-91]===n.entryFrom&&
   g.armor.every((v,i)=>v===this.sourceReturn.armor[i])&&this.bridge.committed,
   'POST_RETREAT_SOURCE_GRID_AND_DAMAGE_INVARIANTS_FAILED');
  this.playerRetreatFinished=true;this.tailFinished=true;
  this.playerRetreatEvents.push({event:'ORIGINAL_PLAYER_RETREAT_SOURCE_COMPLETED',
    actor:n.initiator,sourceAITurnDispatched:this.automaticAITriggered});
  return {status:'CP189_SOURCE_PLAYER_RETREAT_COMPLETED',nextAIDispatched:this.automaticAITriggered,
   originalDirector7GoResumptionCertified:false};
 }
 audit(){return {...super.audit(),checkpoint:189,playerRetreatStarted:this.playerRetreatStarted,
  playerRetreatFinished:this.playerRetreatFinished,indexRestoredDuringAI:this.indexRestoredDuringAI,
  playerRetreatEvents:this.playerRetreatEvents.slice(),automaticAITriggered:this.automaticAITriggered,
  originalDirectorGoUpdateStageCertified:false,deadUnitRetreatNotFabricated:true};}
}
root.GundamSourcePostBattleTailCP189={SourcePostBattleTail189};
})(typeof window!=='undefined'?window:globalThis);
