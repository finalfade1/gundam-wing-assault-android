/* CP194: ONE presentation/input/score coordinator over CP191, not new game logic.
 * V8.21 provides visual reference only. All damage, movement, AI and victory
 * authority remain CP86/87/168/170/175-191. Original Director 7 semantics not certified.
 */
(function(root){'use strict';
const INTRO=['TITLE','BRIEFING','INSTRUCTIONS','BATTLE_KEY'];
const ACTIVE=new Set(['MOVING','STANCE','BATTLE_TRANSITION','WEAPON_TRANSITION','RESULT_TRANSITION','SOURCE_TIMELINE','RETURN']);
const clone=v=>JSON.parse(JSON.stringify(v));
function require(ok,msg){if(!ok)throw Error('CP194_GAME: '+msg);}
class UnifiedWing194 {
 constructor({random7,random3,guardDraw,fallbackDraw}={}){
  this.providers={random7,random3,guardDraw,fallbackDraw};
  for(const [key,value] of Object.entries(this.providers))require(typeof value==='function','MISSING_SOURCE_RANDOM_PROVIDER_'+key);
  this.scene='TITLE';this.game=null;this.busy=false;this.error=null;this.history=[];this.sequence=0;
  this.touchLocked=false;this.consentCompatibility=true;this.autoTicks=0;
 }
 record(name,info={}){const e={id:++this.sequence,name,scene:this.scene,frame:this.game?.runtime?.frame??null,...info};this.history.push(e);if(this.history.length>500)this.history.shift();return e;}
 snapshot(){const s=this.game?.state()||null;
  let scene=this.scene;
  if(s){scene=s.mode==='TERMINAL'?(s.terminalSourceLabel==='GundamWin'?'WIN':'LOSE'):
    s.frame===89?'GRID':s.frame>=90&&s.frame<=165?'BATTLE':'TIMELINE';}
  const control=s?.mode==='WEAPON'&&this.game?.combat?.phase==='WEAPON'&&!this.game.runtime.pendingGo?'WEAPON':
    s?.mode==='STANCE'&&this.game?.combat?.phase==='ATTACK_SELECTION'&&!this.game.runtime.pendingGo?'STANCE':
    s?.mode==='RESULT_CHOICE'&&!this.game.runtime.pendingGo&&
     !this.game.combat?.result?.playerNeutralized&&!this.game.combat?.result?.botNeutralized?'RESULT_CHOICE':
    s?.mode==='GRID'&&!this.game.runtime.pendingGo?'GRID':null;
  return {scene,phase:s?.mode||this.scene,frame:s?.frame??({TITLE:2,BRIEFING:48,INSTRUCTIONS:48,BATTLE_KEY:81}[this.scene]||2),
   locked:this.busy||this.touchLocked||!!this.game?.runtime?.pendingGo||!!s?.halted||!!this.error,
   control:this.busy||this.touchLocked||this.error?null:control,
   state:s,combat:this.game?.combat?.session||null,result:this.game?.combat?.result||null,
   originalScoreUsed:!!this.game,originalGraphicsNativeCertified:false,originalDirector7ParityCertified:false,
   error:this.error};
 }
 _act(label,fn){if(this.busy||this.error)return {status:'IGNORED_LOCKED'};this.busy=true;this.touchLocked=true;
  try{const r=fn();if(r?.status==='BLOCKED')throw Error(label+': '+(r.code||r.reason||'ORIGINAL_HANDLER_BLOCKED'));
   this.record(label,{status:r?.status||'OK'});
   // The CP193 bug was leaving frame 114 visible with a queued go and an
   // advanced phase. Apply the queued navigation BEFORE enabling any input.
   this._commitQueued(label);return r;
  }catch(e){this.error={message:String(e?.message||e),stack:String(e?.stack||e),runtime:this.game?.runtime?.halted||null,
    frame:this.game?.runtime?.frame??null,label};this.record('SOURCE_ACTION_FAILURE',{label,message:this.error.message});
   return {status:'BLOCKED',code:'CP194_SOURCE_ACTION_FAILED',error:this.error.message};
  }finally{this.busy=false;this.touchLocked=false;}
 }
 _commitQueued(origin){if(!this.game)return;let steps=0;
  while(this.game.runtime.pendingGo&&steps++<12){const before=this.game.runtime.frame;
   const result=this.game.tick();if(result?.status==='BLOCKED')throw Error('PENDING_NAVIGATION_'+(result.code||'BLOCKED'));
   this.record('ORIGINAL_GO_COMMITTED',{from:before,to:this.game.runtime.frame,status:result.status});
  }
  require(!this.game.runtime.pendingGo,'PENDING_NAVIGATION_DID_NOT_SETTLE');
  // No extra frame advance after queued go. Original frame callbacks on the
  // next event-clock iteration must remain in their authored order.
 }
 introNext(){if(this.game)return {status:'IGNORED_ALREADY_PLAYING'};
  const i=INTRO.indexOf(this.scene);if(i<0||i>=INTRO.length-1)return {status:'NO_NEXT_PAGE'};
  this.scene=INTRO[i+1];this.record('ORIGINAL_PRESENTATION_PAGE',{sourceEvidence:'V8.21 and director score labels'});
  return {status:'PAGE_ADVANCED',scene:this.scene};
 }
 play(){return this._act('ORIGINAL_PLAY_TO_GRID',()=>{
   require(!this.game,'SESSION_ALREADY_STARTED');require(this.scene==='BATTLE_KEY','PLAY_REQUIRES_BATTLE_KEY');
   this.game=new root.GundamSourceGameCP191.SourceGame191({researchCompatibility:this.consentCompatibility,...this.providers});
   const r=this.game.start();require(r.frame===89,'ORIGINAL_GRIDPLAY_NOT_REACHED');
   this.record('GRIDPLAY_STARTED',{frame:r.frame,source:'Original play -> grid, CP177 StartIt'});
   return {status:'SOURCE_GAME_STARTED',frame:r.frame};
  });}
 dispatch(type,value){const snap=this.snapshot();
  if(!this.game){if(type==='INTRO_NEXT')return this.introNext();if(type==='PLAY')return this.play();return {status:'INTRO_INPUT_NOT_APPLICABLE'};}
  if(snap.locked||!snap.control)return {status:'IGNORED_TRANSITION_OR_NONINTERACTIVE'};
  const s=this.game.state();
  if(type==='SELECT'&&snap.control==='GRID')return this._act('SOURCE_GRID_SELECT',()=>this.game.select(value));
  if(type==='MOVE'&&snap.control==='GRID')return this._act('SOURCE_GRID_MOVE',()=>this.game.move(value));
  if(type==='WEAPON'&&snap.control==='WEAPON')return this._act('SOURCE_WEAPON_SELECT',()=>this.game.weapon(value));
  if(type==='STANCE'&&snap.control==='STANCE')return this._act('SOURCE_STANCE_SELECT',()=>this.game.stance(value));
  if(type==='CONTINUE_FIGHT'&&snap.control==='RESULT_CHOICE')return this._act('SOURCE_CONTINUE_FIGHT',()=>this.game.continueFight());
  if(type==='END_FIGHT'&&snap.control==='RESULT_CHOICE')return this._act('SOURCE_END_FIGHT',()=>this.game.endFight());
  return {status:'IGNORED_NOT_AUTHORED_FOR_CURRENT_SCENE',phase:s.mode,type};
 }
 step(){if(!this.game||this.busy||this.error)return {status:'IDLE'};
  const s=this.game.state();const pending=!!this.game.runtime.pendingGo;
  if(pending)return this._act('SCHEDULED_ORIGINAL_NAVIGATION',()=>this.game.tick());
  if(s.mode==='RETURN_AWAITING_RETREAT'){
   if(this.game.return189.sourceReturn?.authoredRetreatTargetsDeadActor)
    return this._act('COMPAT_DEFEATED_INITIATOR',()=>this.game.resumeDefeatedInitiator());
   return this._act('SOURCE_RETURN_RETREAT',()=>this.game.resumeRetreat());
  }
  if(s.mode==='NO_RETREAT_SOURCE_TAIL')return this._act('SOURCE_LETHAL_NO_RETREAT',()=>this.game.startSourceNoRetreatTail());
  if(this.game.lethalTailStarted&&this.game.return189?.tailStarted&&!this.game.return189.tailFinished&&
   !this.game.boot.grid.motion&&s.frame===89)return this._act('SOURCE_NO_RETREAT_AI_DONE',()=>this.game.completeSourceNoRetreatTail());
  if(this.game.return189?.tailStarted&&!this.game.return189.tailFinished&&!this.game.boot.grid.motion&&s.frame===89)
   return this._act('SOURCE_RETREAT_DONE',()=>this.game.completeRetreat());
  if(ACTIVE.has(s.mode)||(s.mode==='RESULT_CHOICE'&&this.game?.bridge?.combat?.result?.playerNeutralized)||
   (s.mode==='RESULT_CHOICE'&&this.game?.bridge?.combat?.result?.botNeutralized)){
   this.autoTicks++;return this._act('SOURCE_EVENT_CLOCK',()=>this.game.tick());
  }
  return {status:'WAITING_FOR_AUTHORED_INPUT',mode:s.mode};
 }
 restart(){require(['WIN','LOSE'].includes(this.snapshot().scene),'RESTART_ONLY_AFTER_SOURCE_TERMINAL');
  this.game=null;this.error=null;this.scene='TITLE';this.history=[];this.sequence=0;this.record('NEW_ORIGINAL_GAME_SESSION');}
 audit(){return {checkpoint:194,snapshot:this.snapshot(),history:this.history.slice(-170),runtime:this.game?.audit()||null,
  controllerAuthority:'CP191',presentationReference:'V8.21 and original Director score',nativeDirectorParity:false};}
}
root.GundamWingUnified194={UnifiedWing194};
})(typeof window!=='undefined'?window:globalThis);
