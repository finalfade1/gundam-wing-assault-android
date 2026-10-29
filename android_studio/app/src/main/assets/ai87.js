/* Checkpoint 87: source-ordered AI candidate interpreter.
 * Observes startit/ Ozmove/ GuardStation/ ReturnGuards/ RandomGuardMove and
 * GuardBotScript. Does NOT claim event order, Lingo RNG seed, or original
 * Director runtime execution. No move is dispatched until explicitly applied.
 */
(function(root){'use strict';
const GUARDS=[104,105,106], HOMES={104:30,105:39,106:49};
const OFFSETS=root.WING_LINGO_CP167.possible_offsets.slice();
const START_SHA='b17327a77c7fe4771f457e5f2b919863e880706e0b84a14ba379bc4be1bab002';
function block(code,more={}){return {status:'BLOCKED',code,...more};}
function decision(kind,actor,dest,details={}){return {status:'CANDIDATE',kind,actor,dest,source:details.source||'MovieScript.Ozmove',...details};}
class SourceAI87 {
 constructor(grid,sourceTables){
  if(!grid||!grid.units||!sourceTables||!sourceTables.strategies)throw Error('SourceAI87 requires original grids and seven strategy tables');
  this.grid=grid;this.tables=sourceTables.strategies;this.strategy=null;this.cycle=0;this.history=[];this.pending=null;this.seen=[];
 }
 audit(type,details={}){const x={seq:this.history.length+1,type,...details};this.history.push(x);return x;}
 chooseStrategy(n){if(!Number.isInteger(n)||n<1||n>7)return block('RANDOM_7_CHOICE_REQUIRED',{reason:'Source startit uses random(7); supply a recorded explicit draw from 1 to 7'});
  if(this.strategy!==null)return block('STRATEGY_ALREADY_SELECTED',{strategy:this.strategy});this.strategy=n;this.cycle=0;return this.audit('SOURCE_STRATEGY_CHOICE',{status:'INPUT_SUPPLIED',strategy:n,source:'startit random(7)',reconstructed_rng:false});}
 unit(slot){return this.grid.units[slot]||null;}
 active(slot){const u=this.unit(slot);return !!u&&u.alive&&u.armor>0;}
 at(slot){return this.unit(slot)?.grid??null;}
 threatCells(guard){
  if(!GUARDS.includes(guard)||!this.active(guard))return [];
  const pos=this.grid.grid[this.at(guard)],home=HOMES[guard];if(!pos)return [];
  // GuardBotScript.DefineGridsToGuard: center at HOME; horizontal filter
  // compares against CURRENT guard position, not the station home point.
  const cells=[];
  for(const d of OFFSETS){const k=home+d,g=this.grid.grid[k];if(!g||k===40||Math.abs(pos.x-g.x)>100)continue;
   const botBlock=Array.from({length:11},(_,i)=>96+i).some(j=>j!==guard && this.at(j)===k);if(botBlock)continue;
   cells.push(k);
  }return cells;
 }
 threatenedGuards(){return GUARDS.filter(g=>this.active(g)&&this.threatCells(g).some(k=>[91,92,93,94,95].some(p=>this.active(p)&&this.at(p)===k)));}
 _commitCandidate(d){this.pending=d;this.audit('AI_CANDIDATE',{...d});return d;}
 choose({guardDraw=null,fallbackDraw=null}={}){
  if(this.grid.motion||this.grid.encounter)return block('MOVEMENT_OR_BATTLE_PENDING');
  if(this.grid.turn!==-1)return block('NOT_BOT_TURN',{turn:this.grid.turn});
  if(this.strategy===null)return block('STRATEGY_INPUT_REQUIRED',{reason:'Original startit random(7) is not seeded in the saved reconstruction'});
  if(this.pending)return block('UNCONSUMED_CANDIDATE',{candidate:this.pending});
  if(!Array.from({length:11},(_,i)=>i+96).some(s=>this.active(s)))return this._commitCandidate({status:'NAVIGATION_REQUEST',kind:'GUNDAM_WIN',source:'Ozmove no visible sprites 96..106; go(GundamWin)',runtime_verified:false});
  const threats=this.threatenedGuards();
  if(threats.length){
   if(!Number.isInteger(guardDraw)||guardDraw<1||guardDraw>threats.length)return block('RANDOM_GUARD_CHOICE_REQUIRED',{threats,drawRange:[1,threats.length],reason:'GuardStation uses random(count(threatenedL)); requires explicit draw'});
   const guard=threats[guardDraw-1],dest=this.threatCells(guard).find(k=>[91,92,93,94,95].some(p=>this.active(p)&&this.at(p)===k));
   const choice=decision('GUARD_PROTECT',guard,dest,{source:'GuardStation -> GuardBotScript.GuardGrids/protect',guardDraw,threats,cycle:this.cycle,selection_assumption:'First threatened cell in original OFFSETS order'});
   return this._commitCandidate(choice);
  }
  // Source ReturnGuards() called twice in GuardStation's two sequential ifs
  // if first returns 1. We explicitly flag this life-cycle hazard.
  for(const guard of [105,104,106])if(this.active(guard)&&this.at(guard)!==HOMES[guard]){
   return this._commitCandidate(decision('RETURN_GUARD',guard,HOMES[guard],{source:'ReturnGuards: 105 then 104 then 106',cycle:this.cycle,warning:'Original GuardStation may call ReturnGuards twice; single candidate only until runtime dispatch verified'}));
  }
  const pairs=this.tables[String(this.strategy)];if(!pairs)return block('MISSING_SOURCE_STRATEGY');
  const skipped=[];
  while(this.cycle<pairs.length){const [actor,dest]=pairs[this.cycle];this.cycle++;
   if(!this.active(actor)){skipped.push({pair:this.cycle,actor,dest,reason:'sprite.visible=0; Ozmove recursive skip'});continue;}
   return this._commitCandidate(decision('STRATEGY',actor,dest,{source:'Ozmove gStratCycle: original strategy pair',cycle:this.cycle,skipped}));
  }
  const remaining=GUARDS.filter(g=>this.active(g));
  if(remaining.length===0)return block('RANDOM_ZERO_HAZARD',{source:'RandomGuardMove random(count(GuardsLeftL))',skipped,cycle:this.cycle});
  if(!Number.isInteger(fallbackDraw)||fallbackDraw<1||fallbackDraw>remaining.length)return block('RANDOM_FALLBACK_CHOICE_REQUIRED',{guards:remaining,drawRange:[1,remaining.length],skipped,cycle:this.cycle});
  const actor=remaining[fallbackDraw-1],dest={104:29,105:38,106:48}[actor];
  return this._commitCandidate(decision('RANDOM_GUARD_FALLBACK',actor,dest,{source:'RandomGuardMove',fallbackDraw,guards:remaining,cycle:this.cycle,skipped}));
 }
 apply(){
  const p=this.pending;if(!p)return block('NO_PENDING_CANDIDATE');
  if(p.status==='NAVIGATION_REQUEST')return block('RUNTIME_NAVIGATION_REQUIRED',{candidate:p});
  // GameGrid86 deliberately blocks friendly occupancy instead of silently
  // overwriting historical state; the original Lingo does not check here.
  const x=this.grid.moveBotManual(p.actor,p.dest);
  if(x.status==='BLOCKED'){this.audit('AI_DISPATCH_REJECTED',{candidate:p,reason:x.reason});return block('SOURCE_MODEL_SAFETY_REJECTION',{candidate:p,reason:x.reason});}
  this.audit('AI_DISPATCH',{candidate:p,gridEvent:x,emulation:'manual MOVEIT ticks required'});
  this.pending=null;return {status:'MODEL_MOVEMENT_STARTED',candidate:p,event:x};
 }
 clearCandidate(){const p=this.pending;this.pending=null;return this.audit('CANDIDATE_CANCELLED',{candidate:p});}
 snapshot(){return {checkpoint:87,original_runtime_executed:false,original_rng_seed_known:false,strategy:this.strategy,cycle:this.cycle, pending:this.pending,history:this.history.slice(),source_hash:START_SHA};}
}
root.SourceAI87={SourceAI87,GUARDS,HOMES,OFFSETS,START_SHA};
})(typeof window!=='undefined'?window:globalThis);
