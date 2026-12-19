/* CP170: joins the existing ORIGINAL LINGO combat state machine (CP168) to
 * source-indexed CP86 grid and CP169 authored score behavior bindings.
 * CP85 FindWinner arithmetic runs ONCE, inside CP168. Commit consumes the
 * resulting checked deltas; never recomputes damage or invents Director go().
 * No synthetic mouse hit test, native event clock, visual or sound action.
 */
(function(root){'use strict';
const freezeJSON=x=>JSON.stringify(x);
const copy=x=>JSON.parse(JSON.stringify(x));
class SourceEncounterBridge170 {
 constructor(grid,combat,score,behaviors){
  if(!grid?.units||!grid?.grid||!combat?.begin||!score?.frames||!behaviors?.bindings || !root.GundamEventBindingCP169?.OriginalEventBinding169)
   throw Error('CP170 requires original CP86 grid, CP168 combat, CP84 score, CP85 score bindings');
  this.grid=grid;this.combat=combat;
  this.binding=new root.GundamEventBindingCP169.OriginalEventBinding169(score,behaviors,combat);
  this.opened=false;this.committed=false;this.baseline=null;this.trace=[];
 }
 block(reason){return {status:'BLOCKED',code:reason,grid_damage_applied:false,director_go_executed:false};}
 open({sourceTurn,gStratCycle=0}={}){
  if(this.opened||this.committed)return this.block('ENCOUNTER_ALREADY_OPENED');
  const g=this.grid,e=g.encounter;
  if(!e||g.motion)return this.block('NO_SETTLED_NATIVE_GRID_ENCOUNTER');
  if(![1,-1].includes(sourceTurn))return this.block('SOURCE_TURN_MUST_BE_SUPPLIED_EXPLICITLY');
  if(!Number.isInteger(gStratCycle)||gStratCycle<0)return this.block('INVALID_NATIVE_STRATEGY_CYCLE');
  const p=g.units[e.player],b=g.units[e.bot],m=g.units[e.initiator],d=g.units[e.defender];
  if(!p||!b||!m||!d||!p.alive||!b.alive||p.side!=='player'||b.side!=='bot')return this.block('NATIVE_ACTOR_MISMATCH');
  if(!g.grid[e.target]||g.grid[e.target].occupant!==e.initiator||m.grid!==e.target||d.grid!==e.target||e.initiator===e.defender)return this.block('NATIVE_COLLISION_GEOMETRY_MISMATCH');
  if(!Array.isArray(g.armor)||g.armor.length!==16||!Object.values(g.units).every(u=>g.armor[u.index-1]===u.armor))return this.block('GRID_ARMOR_DRIFT');
  if(this.combat.phase!=='IDLE')return this.block('SOURCE_COMBAT_ALREADY_RUNNING');
  const before=copy(g.armor);
  const native={player:e.player,bot:e.bot,initiator:e.initiator,defender:e.defender,target:e.target,entryFrom:e.entryFrom};
  const rec=this.combat.begin({playerSprite:e.player,botSprite:e.bot,armor:before,sourceFrame:114,gTurn:sourceTurn,gStratCycle});
  this.baseline={encounter:native,armor:before,gridTurn:g.turn};
  this.roundArmor=null;
  this.opened=true;this.trace.push({action:'OPEN_NATIVE_ENCOUNTER',record:rec});
  return {status:'SOURCE_ENCOUNTER_OPEN',record:rec,sourceTurn_injected:true,native,
   grid_damage_applied:false,director_go_executed:false};
 }
 weapon(channel,directorRandom3){
  if(!this.opened||this.committed)return this.block('SOURCE_ENCOUNTER_NOT_ACTIVE');
  if(![30,31,32].includes(channel))return this.block('ORIGINAL_WEAPON_CHANNEL_REQUIRED');
  const rec=this.binding.dispatchWeapon(114,channel,directorRandom3);
  if(rec.status==='SOURCE_BOUND_HANDLER_EXECUTED')this.trace.push({action:'WEAPON_HANDLER',record:rec.record});
  return rec;
 }
 resolve({stanceChannel}={}){
  if(!this.opened||this.committed)return this.block('SOURCE_ENCOUNTER_NOT_ACTIVE');
  if(this.combat.phase!=='WEAPON_SELECTED')return this.block('ORIGINAL_WEAPON_HANDLER_NOT_COMPLETED');
  const {gGundamWeapon:p,gBotWeapon:b}=this.combat.session;
  if(p===b){
   if(stanceChannel!=null)return this.block('TIE_ORIGINAL_BRANCH_HAS_NO_ATTACK_BUTTON');
   const record=this.combat.tieTesterExitFrame();this.trace.push({action:'TIE_TESTER_SOURCE_HANDLER',record});
   return {status:'SOURCE_COMBAT_RESOLVED',record};
  }
  if(![31,32].includes(stanceChannel))return this.block('ORIGINAL_ATTACK_CHANNEL_REQUIRED');
  const binding=this.binding.match(130,stanceChannel,17);
  if(binding.status!=='SOURCE_BINDING_VERIFIED')return this.block('AUTHORED_ATTACK_BINDING_MISSING');
  this.combat.attackScriptNew();
  const rec=this.binding.dispatchAttack(130,stanceChannel);
  if(rec.status==='SOURCE_BOUND_HANDLER_EXECUTED')this.trace.push({action:'ATTACK_HANDLER',record:rec.record});
  return rec;
 }
 // Validate each exchange against the previous exchange. The board stays
 // frozen at the original encounter baseline until the single grid return.
 _validateRound(){
  if(!this.opened||this.committed)return this.block('NOT_OPEN_OR_ALREADY_COMMITTED');
  const g=this.grid,s=this.combat.session,r=this.combat.result,base=this.baseline;
  if(this.combat.phase!=='RESOLVED'||!r||!s)return this.block('SOURCE_FINDWINNER_NOT_RESOLVED');
  const e=g.encounter;
  if(!e||Object.entries(base.encounter).some(([k,v])=>e[k]!==v)||g.motion||g.turn!==base.gridTurn)
    return this.block('ENCOUNTER_CHANGED_DURING_SOURCE_COMBAT');
  if(freezeJSON(g.armor)!==freezeJSON(base.armor)||!Object.values(g.units).every(u=>g.armor[u.index-1]===u.armor))return this.block('GRID_ARMOR_CHANGED_DURING_SOURCE_COMBAT');
  if(s.gBattleGun!==e.player||s.gBattleBot!==e.bot||r.original_damage_evaluator!=='SourceBattle85.resolve'||
     r.playerIndex!==e.player-90||r.botIndex!==e.bot-90)return this.block('SOURCE_RESULT_IDENTITY_MISMATCH');
  if(!Array.isArray(r.armor)||r.armor.length!==16||!r.armor.every(Number.isInteger)||freezeJSON(s.gArmorList)!==freezeJSON(r.armor))return this.block('SOURCE_RESULT_INVALID_ARMOR');
  const expected=(this.roundArmor??base.armor).slice();
  if(expected[r.playerIndex-1]!==r.playerBefore||expected[r.botIndex-1]!==r.botBefore)
   return this.block('ROUND_ARMOR_DRIFT');
  expected[r.playerIndex-1]+=r.playerDelta;expected[r.botIndex-1]+=r.botDelta;
  if(freezeJSON(expected)!==freezeJSON(r.armor)||r.playerAfter!==expected[r.playerIndex-1]||r.botAfter!==expected[r.botIndex-1])return this.block('SOURCE_RESULT_DAMAGE_PARITY_FAILED');
  if(!['gundam','bot','tie'].includes(r.winner)||r.playerNeutralized!==(r.playerAfter<=0)||r.botNeutralized!==(r.botAfter<=0))return this.block('SOURCE_RESULT_OUTCOME_INCONSISTENT');
  return {status:'ROUND_VALIDATED',expected};
 }
 continueRound(){
  const checked=this._validateRound();
  if(checked.status==='BLOCKED')return checked;
  const c=this.combat;
  if(c.result.playerNeutralized||c.result.botNeutralized)return this.block('BATTLE_ALREADY_OVER');
  this.roundArmor=checked.expected;
  this.trace.push({action:'ROUND_CONTINUED',record:copy(c.result)});
  // WeaponSelect reuses both combatants, remaining armor, turn and strategy.
  // Do not run BATTLEINIT or open a second encounter.
  Object.assign(c.session,{gGundamWeapon:'',gBotWeapon:'',GundamAttack:null,BotAttack:null,pTimer:0});
  c.result=null;
  c.phase='WEAPON';
  return {status:'ROUND_CONTINUED'};
 }
 commit(){
  const checked=this._validateRound();
  if(checked.status==='BLOCKED')return checked;
  const {expected}=checked,g=this.grid,r=this.combat.result;
  // This is the first CP170 mutation of the grid; all checks above are pre-commit.
  g.armor=expected.slice();for(const u of Object.values(g.units)){u.armor=expected[u.index-1];u.alive=u.armor>0;}
  g.encounter=null;g.turn=null;
  this.committed=true;
  const record=g.record('CP170_VERIFIED_FINDWINNER_TO_GRID',{status:'RUNTIME_RESUMPTION_REQUIRED',
    original_damage_evaluator:'SourceBattle85.resolve',result:copy(r),
    warning:'Director go(), original turn order, retreat, stage and audio NOT executed'});
  this.trace.push({action:'GRID_ARMOR_COMMITTED',record});
  return {status:'SOURCE_RESULT_APPLIED_ONCE',record,combat_result:copy(r),
   original_findwinner_recomputed:false,director_go_executed:false,
   next:'AWAIT_ORIGINAL_DIRECTOR_CONTINUATION_EVIDENCE'};
 }
 snapshot(){return copy({checkpoint:170,opened:this.opened,committed:this.committed,baseline:this.baseline,
    trace:this.trace,combat:this.combat.snapshot(),
    native_Director_event_order_executed:false,historical_RGB_verified:false});}
}
root.GundamSourceEncounterCP170={SourceEncounterBridge170};
})(typeof window!=='undefined'?window:globalThis);
