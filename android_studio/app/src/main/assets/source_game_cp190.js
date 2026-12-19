/* CP190 source-driven vertical-slice coordinator. ONE engine each:
 * CP175/181 Director event dispatcher; CP177 source startup; CP86 movement;
 * CP87 AI; CP168/170 combat; CP178-180 stage behavior; CP184 Flash candidate;
 * CP185-187 weapon/results; CP188-189 source return. No cloned mechanics.
 * Research-only compatibility: Director 7 RNG/timing/scaleMode/go semantics
 * are explicitly uncertified. A second encounter is not silently restarted.
 */
(function(root){'use strict';
const fail=(message)=>{throw Error('CP190_INTEGRATION: '+message);};
const verify=(ok,message)=>{if(!ok)fail(message);};
class SourceGame190 {
 constructor({random7=null,random3=null,guardDraw=null,fallbackDraw=null,researchCompatibility=false}={}){
  verify(researchCompatibility===true,'EXPLICIT_RESEARCH_COMPATIBILITY_OPT_IN_REQUIRED');
  verify(typeof random7==='function'&&typeof random3==='function'&&typeof guardDraw==='function'&&typeof fallbackDraw==='function',
    'RNG_DRAW_PROVIDERS_REQUIRED');
  this.draws={random7,random3,guardDraw,fallbackDraw};
  this.researchCompatibility=true;this.events=[];this.started=false;this.battleCount=0;
  this.handledEncounter=false;this.lastError=null;this.completedReturn=false;this.limit=250;
  const fix=root.GundamCP177GuardBindingFix.correctOriginalBindings177(root.SOURCE_BEHAVIORS85);
  verify(fix?.bindings,'CP177_VERIFIED_SCORE_BINDINGS_MISSING');
  this.runtime=new root.GundamDirectorNavigationCP181.DirectorNavigation181({score:root.SOURCE_84,
   bindings:fix.bindings,catalog:root.GundamDirector7SourceCatalogCP175,startFrame:1,
   scoreActions:root.GundamCP175OriginalScoreActions,frameScriptEvidence:root.GundamCP175FrameEvidence});
  const e=this.runtime;
  this.boot=new root.GundamDirectorMovieBootstrapCP177.DirectorMovieBootstrap177(e,
   {runMode:'Standalone',random7:this.draws.random7}).register();
  this.transition=new root.GundamSourceTransitionCP184.SourceTransition184(e,
   {score:root.SOURCE_84,allowResearchCandidate:true,mode:'showAll'}).register();
  this.battleInit=new root.GundamSourceBattleInitCP182.SourceBattleInit182(e,this.boot).register();
  this.field=new root.GundamBattlefieldCP180.DirectorGuardReentrancy180(e,this.boot,
   {soundBusy2:()=>0,guardDraw:this.draws.guardDraw,fallbackDraw:this.draws.fallbackDraw}).register();
  this.combat=new root.OriginalCombatCP168.OriginalCombat168(root.SOURCE_BATTLE85,
   root.WING_COMBAT_RULES_CP168,root.SourceBattle85);
  // CP177 creates CP86 only at GridPlay. Attach CP170 after original startit.
  this.bridge=null;
 }
 start(){
  verify(!this.started,'SESSION_ALREADY_STARTED');const e=this.runtime;
  let r=e.start();verify(r.status==='STARTED','ORIGINAL_MOVIE_START_FAILED:'+JSON.stringify(r));
  r=e.go('GridPlay');verify(r.status==='GO_QUEUED','ORIGINAL_GRIDPLAY_LABEL_UNAVAILABLE');
  r=e.step();verify(r.status==='GO_APPLIED','FIRST_GRIDPLAY_NAVIGATION_FAILED:'+JSON.stringify(r));
  this.field.setPointerFromVerifiedSlot(null,'EXPLICIT_POINTER_OUTSIDE');
  r=e.step();verify(r.status==='GO_APPLIED'&&e.frame===89&&this.boot.initialized,
   'ORIGINAL_GRIDPLAY_STARTIT_FAILED:'+JSON.stringify(r));
  // Everything below is registered ONCE, using the actual source grid.
  this.bridge=new root.GundamSourceEncounterCP170.SourceEncounterBridge170(this.boot.grid,this.combat,
   root.SOURCE_84,root.SOURCE_BEHAVIORS85);
  this.field.armCombatBridge(this.bridge);
  this.started=true;this.events.push({event:'SOURCE_MOVIE_GRIDPLAY_READY',frame:89});
  return this.state();
 }
 _registerEncounter(){
  verify(!this.handledEncounter&&this.bridge.opened&&!this.bridge.committed&&this.runtime.frame===90,
   'BATTLE_HANDOFF_REQUIRES_ORIGINAL_FRAME90');
  const e=this.runtime;
  this.ports176=new root.GundamDirectorSourcePortsCP176.OriginalHandlerBridge176(e,this.bridge,
   {random3:this.draws.random3}).register();
  this.weapon185=new root.GundamSourceWeaponInitCP185.SourceWeaponInit185(e,this.boot,this.bridge).register();
  this.continue185=new root.GundamSourceWeaponInitCP185.SourceContinueInit185(e,this.bridge).register();
  root.GundamDirector7RecoveredFramePortsCP175.registerVerifiedSourceFrameHandlers175(e);
  this.continue186=new root.GundamSourceBattleContinueCP186.SourceBattleContinue186(e,this.bridge,{
   researchTimeout:this.researchCompatibility,
   onTimeout:(record,ctx)=>this.ports176.journalRecord(record,ctx,'AttackScript.timeit')
  }).register();
  this.routing187=new root.GundamSourceEventRoutingCP187.SourceEventRouting187(e,this.bridge,this.ports176,
   {researchExitFrameOrder:true,bootstrap:this.boot}).install();
  this.return189=new root.GundamSourcePostBattleTailCP189.SourcePostBattleTail189(e,
   this.boot,this.field,this.bridge,{researchReturn:true}).register();
  this.handledEncounter=true;this.battleCount++;
  this.events.push({event:'SOURCE_BATTLE_HANDLER_BRIDGES_ATTACHED',frame:90});
 }
 _ensure(){verify(this.started&&!this.runtime.halted,'SOURCE_GAME_NOT_RUNNING_OR_HALTED');}
 _run(result,action){this.events.push({event:action,frame:this.runtime.frame,status:result?.status,code:result?.code??null});
  if(result?.status==='BLOCKED'){this.lastError={action,result};}return result;}
 select(slot){this._ensure();verify(this.runtime.frame===89&&!this.boot.grid.motion&&!this.boot.grid.encounter,'GRID_NOT_IDLE');
  verify(Number.isInteger(slot)&&slot>=91&&slot<=95,'PLAYER_SPRITE_ONLY');
  return this._run(this.runtime.mouseDown(slot),'PLAYER_SELECT');}
 move(cell){this._ensure();verify(this.runtime.frame===89&&!this.boot.grid.motion&&!this.boot.grid.encounter,'GRID_NOT_IDLE');
  verify(Number.isInteger(cell)&&cell>=3&&cell<=78,'ORIGINAL_HEX_CELL_REQUIRED');
  verify(this.boot.grid.selected&&this.boot.grid.possible(this.boot.grid.selected).includes(cell),
   'DESTINATION_NOT_SOURCE_LEGAL');
  return this._run(this.runtime.mouseDown(cell),'PLAYER_MOVE');}
 weapon(name){this._ensure();verify(this.runtime.frame===114,'NOT_WEAPON_SELECTION');
  const ch={LASER:30,SWORD:31,GUN:32}[name];verify(ch,'UNKNOWN_ORIGINAL_WEAPON');
  return this._run(this.runtime.mouseDown(ch),'WEAPON_'+name);}
 stance(name){this._ensure();verify(this.runtime.frame===130,'NOT_ATTACK_DEFEND');
  const ch={ATTACK:31,DEFEND:32}[name];verify(ch,'UNKNOWN_ORIGINAL_STANCE');
  return this._run(this.runtime.mouseDown(ch),'STANCE_'+name);}
 continueFight(){
  this._ensure();
  verify(this.runtime.frame===149&&!this.runtime.pendingGo,'NOT_ORIGINAL_RESULTS_FRAME');
  const click=this._run(this.runtime.mouseDown(46),'USER_CONTINUE_FIGHT');
  if(click.status==='BLOCKED')return click;
  verify(this.runtime.pendingGo?.to===114,'EXPECTED_WEAPON_SELECT');
  const next=this.bridge.continueRound();
  if(next.status==='BLOCKED')return next;
  this.continue186.researchTimeoutUsed=false;
  return click;
 }
 endFight(){this._ensure();verify(this.runtime.frame===149,'NOT_ORIGINAL_RESULTS_FRAME');
  return this._run(this.runtime.mouseDown(47),'USER_END_FIGHT');}
 tick(){this._ensure();const e=this.runtime;const before=e.frame;
  // Second combat is unsupported by CP170's single-open one-time commit.
  // Stop before entering unsupported source behavior; never invent a reset.
  if(this.handledEncounter&&this.bridge.committed&&e.frame===90)
   return this._run({status:'BLOCKED',code:'SECOND_ENCOUNTER_REQUIRES_SOURCE_SESSION_REARM'},'UNPORTED_SECOND_ENCOUNTER');
  if(e.frame===89&&this.bridge.committed&&this.boot.grid.encounter)
   return this._run({status:'BLOCKED',code:'SECOND_ENCOUNTER_REQUIRES_SOURCE_SESSION_REARM'},'UNPORTED_SECOND_ENCOUNTER');
  if(e.frame===90&&this.bridge.opened&&!this.handledEncounter)this._registerEncounter();
  let r=e.step();this._run(r,'SOURCE_EVENT_TICK');
  if(r.status==='BLOCKED')return r;
  if(before===165&&e.frame===89&&this.return189.awaitingReturn===false){
   verify(this.bridge.committed,'RETURN_DID_NOT_COMMIT_SOURCE_DAMAGE');
   this.events.push({event:'GRID_RETURN_ONE_TIME_COMMIT',frame:89});
  }
  return r;
 }
 resumeRetreat(){this._ensure();verify(this.runtime.frame===89&&this.bridge.committed&&
  this.return189?.sourceReturn,'SOURCE_RETURN_NOT_READY');
  const t=this.return189,enc=t.sourceReturn.encounter;
  verify(t.sourceReturn.retreatRequired,'ORIGINAL_SOURCE_HAS_NO_RETREAT_REQUEST');
  verify(!t.sourceReturn.authoredRetreatTargetsDeadActor,'NEUTRALIZED_INITIATOR_NATIVE_BEHAVIOR_UNKNOWN');
  const r=enc.initiator===enc.player?t.researchResumePlayerRetreat():t.researchResumeBotRetreat();
  this.events.push({event:'SOURCE_RETREAT_STARTED',actor:enc.initiator,status:r.status});return r;
 }
 completeRetreat(){this._ensure();const t=this.return189;
  verify(t?.tailStarted&&!this.boot.grid.motion,'SOURCE_RETREAT_NOT_FINISHED');
  const r=t.playerRetreatStarted?t.auditCompletedPlayerRetreat():t.auditCompletedBotRetreat();
  this.completedReturn=true;this.events.push({event:'SOURCE_RETREAT_COMPLETED',status:r.status});return r;
 }
 state(){const e=this.runtime,g=this.boot.grid;
  const frame=e.frame;
  const mode=!this.started?'LOADING':e.halted?'BLOCKED':frame===89?(g?.motion?'MOVING':
   this.return189?.sourceReturn&&!this.return189.tailStarted&&this.bridge?.committed?'RETURN_AWAITING_RETREAT':
   g?.encounter?'ENCOUNTER':'GRID'):frame===114?'WEAPON':frame===130?'STANCE':
   frame===149?'RESULT_CHOICE':frame===165?'RETURN':frame>=90&&frame<114?'BATTLE_TRANSITION':
   frame>114&&frame<130?'WEAPON_TRANSITION':frame>130&&frame<149?'RESULT_TRANSITION':'SOURCE_TIMELINE';
  return {frame,mode,halted:e.halted?.code??null,turn:g?.turn??null,motion:g?.motion?{slot:g.motion.slot,progress:g.motion.progress,
   dest:g.motion.dest,mode:g.motion.mode}:null,selected:g?.selected??null,
   legal:g?.selected?g.possible(g.selected):[],encounter:g?.encounter?{...g.encounter}:null,
   units:g?Object.values(g.units).map(u=>({slot:u.slot,grid:u.grid,x:u.x,y:u.y,name:u.name,
    side:u.side,armor:u.armor,alive:u.alive})):[],
   result:this.combat?.result?{...this.combat.result}:null,
   damageCommitted:!!this.bridge?.committed,returnReady:!!this.return189?.sourceReturn,
   retreatStarted:!!this.return189?.tailStarted,returnCompleted:this.completedReturn,
   sourceParityCertified:false,scaleMode:'showAll_RESEARCH_CANDIDATE',
   secondBattleSupported:false,rngHistoricalParityCertified:false};
 }
 audit(){return {checkpoint:190,state:this.state(),events:this.events.slice(),
  originalRuntime:this.runtime.audit(),originalReturn:this.return189?.audit(),
  nativeDirectorParityCertified:false,nativeAndroidFrameRenderingCertified:false};}
}
root.GundamSourceGameCP190={SourceGame190};
})(typeof window!=='undefined'?window:globalThis);
