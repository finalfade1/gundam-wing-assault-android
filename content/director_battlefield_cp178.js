/* CP178: execute the original GridPlay source-handlers through the existing
 * CP175 Director dispatcher using CP177's original movie startup and CP86 grid.
 * Stage state = detached per-channel SOURCE PROPERTY MODEL, not Director pixels.
 * Pixel alpha, ink-aware rollOver, native clock, OS pointer->sprite hit testing,
 * sprite intersections, native RNG, music, AI turn sequencing are NOT certified.
 * External slot evidence is mandatory; it is never inferred from guessed art.
 */
(function(root){'use strict';
const copy=x=>JSON.parse(JSON.stringify(x));
const stop=(code)=>{throw Error('CP178_SOURCE_BOUNDARY: '+code);};
const requireSource=(ok,why)=>{if(!ok)stop(why);};
class ScoreStage178 {
 constructor(score,evidence){
  requireSource(score?.frames?.['89']?.length>90,'ORIGINAL_SCORE89_REQUIRED');
  requireSource(evidence?.grid_members?.['16']?.name==='Grid1'&&
   evidence.grid_members['17']?.name==='Grid2'&&evidence.grid_members['18']?.name==='Grid5'&&
   evidence.grid_members['19']?.name==='Grid4'&&evidence.grid_members['20']?.name==='Grid6'&&
   evidence.grid_members['21']?.name==='Grid7'&&evidence.grid_members['32']?.name==='Grid6',
   'VERIFIED_CP75_GRID_CAST_PROVENANCE_REQUIRED');
  this.score=score;this.evidence=evidence;this.names=new Map();
  for(const [number,obj] of Object.entries(evidence.grid_members)){
   const name=obj.name.toLowerCase();if(!this.names.has(name))this.names.set(name,[]);
   this.names.get(name).push(Number(number));
  }
  this.layers=new Map();for(const row of score.frames['89'])this.layers.set(row.slot,{...copy(row),visible:1,locZ:row.cy});
  this.cursor=null;this.requestedSound=[];this.events=[];this.applied=0;
 }
 resolve(name){const items=this.names.get(String(name).trim().toLowerCase())||[];
  if(items.length!==1)stop(`${items.length?'AMBIGUOUS':'UNRECOVERED'}_NATIVE_MEMBER_${name}`);
  return items[0];
 }
 get(slot){const rec=this.layers.get(slot);requireSource(rec,'NO_ORIGINAL_STAGE_LAYER_'+slot);return rec;}
 name(slot){const id=this.get(slot).member;const v=this.evidence.grid_members[String(id)];
  return v?.name||this.score.member_types[String(id)]?.name||null;
 }
 member(slot,member,origin){requireSource(Number.isInteger(member)&&this.evidence.grid_members[String(member)],'UNVERIFIED_NATIVE_GRID_CAST_MEMBER');
  this.get(slot).member=member;this.events.push({op:'sprite.member',slot,member,origin});}
 visible(slot,visibility,origin){requireSource(visibility===0||visibility===1,'NATIVE_VISIBILITY_INVALID');
  // Director showAll sets slots beyond saved score. They have no source layer.
  const rec=this.layers.get(slot);if(rec)rec.visible=visibility;
  this.events.push({op:'sprite.visible',slot,visible:visibility,origin,layerFound:!!rec});}
 locZ(slot,z,origin){requireSource(Number.isFinite(z),'NATIVE_LOCZ_INVALID');this.get(slot).locZ=z;
  this.events.push({op:'sprite.locZ',slot,z,origin});}
 loc(slot,x,y,origin){requireSource(Number.isFinite(x)&&Number.isFinite(y),'NATIVE_LOC_INVALID');
  const r=this.get(slot);r.cx=x;r.cy=y;this.events.push({op:'sprite.loc',slot,x,y,origin});}
 sound(channel,member,origin){this.requestedSound.push({channel,member,origin,executed:false});}
 setCursor(value,origin){this.cursor=value;this.events.push({op:'cursor',value,origin,appliedToOS:false});}
 syncBootstrap(bootstrap){const all=bootstrap.effects;
  for(;this.applied<all.length;this.applied++){
   const e=all[this.applied];
   switch(e.op){
    case 'sprite.visible':this.visible(e.slot,e.value,e.source);break;
    case 'sprite.locZ':this.locZ(e.slot,e.value,e.source);break;
    case 'set_sprite_loc':requireSource(Array.isArray(e.point)&&e.point.length===2,'ORIGINAL_FINDGRID_LOC_INVALID');this.loc(e.slot,...e.point,e.source);break;
    case 'set_sprite_member':this.member(e.slot,this.resolve(e.member),e.source);break;
    default:stop('UNRECOGNIZED_CP177_BOOTSTRAP_STAGE_EFFECT_'+e.op);
   }
  }
 }
 audit(){return {source:'CP75 original cast and CP84 full original score',pixelsRendered:false,
  stagePropertiesProjected:true,existingScoreMutated:false,sourceEffectsApplied:this.applied,
  retainedSourceSoundRequests:this.requestedSound.length,memberGrid6NameAmbiguous:true};}
}
class OriginalBattlefield178 {
 constructor(runtime,bootstrap,{evidence=root.GundamCP178CastEvidence,soundBusy2=null}={}){
  requireSource(runtime?.register&&runtime?.score?.frames?.['89']&&bootstrap?.runtime===runtime,'CP177_BOOTSTRAP_AND_FULL_CP175_RUNTIME_REQUIRED');
  requireSource(soundBusy2===null||typeof soundBusy2==='function','INVALID_NATIVE_SOUNDBUSY_2_PROVIDER');
  this.runtime=runtime;this.bootstrap=bootstrap;this.stage=new ScoreStage178(runtime.score,evidence);
  this.soundBusy2=soundBusy2;this.pointer={known:false,slot:null,provenance:null};
  this.calls=[];this.noopCount=0;this.completed=0;this.modelFrames=0;
 }
 record(op,ctx,data={}){this.calls.push({order:++this.completed,op,frame:ctx.frame,slot:ctx.slot,...copy(data)});}
 // This is AUTHORITATIVE CHANNEL INPUT, not a pixel-level Director rollOver
 // implementation. A physical WebView hit test has NOT yet been validated.
 setPointerFromVerifiedSlot(slot,provenance){
  requireSource(provenance==='EXPLICIT_NATIVE_EVENT_SLOT'||provenance==='EXPLICIT_POINTER_OUTSIDE',
   'ROLLOVER_ORIGIN_NOT_EXPLICIT');
  if(provenance==='EXPLICIT_POINTER_OUTSIDE')requireSource(slot===null,'OUTSIDE_POINTER_MUST_BE_NULL');
  else requireSource(Number.isInteger(slot)&&this.runtime.active.has(slot),'ROLLOVER_SLOT_NOT_BOUND_IN_ACTIVE_SCORE');
  this.pointer={known:true,slot,provenance};
  // Keep CP175 hover state aligned, without synthesizing dispatchMouse clicks.
  this.runtime.over=slot;return copy(this.pointer);
 }
 rollover(slot){requireSource(this.pointer.known,'NATIVE_ROLLOVER_STAGE_POINTER_UNOBSERVED');
  requireSource(this.runtime.frame===89,'ROLLOVER_CONTEXT_OUTSIDE_GRIDPLAY');
  return +(this.pointer.slot===slot);
 }
 sync(){requireSource(this.bootstrap.initialized&&this.bootstrap.grid,'NATIVE_STARTIT_NOT_EXECUTED');
  this.stage.syncBootstrap(this.bootstrap);
  requireSource(this.bootstrap.grid.units[91]?.grid===this.bootstrap.globals.gGridList[0],
   'EXISTING_CP86_GRID_DRIFT');
 }
 gridEnter(ctx){this.sync();const slot=ctx.slot,member=this.stage.get(slot).member;
  if(member===19){
   requireSource(this.soundBusy2!==null,'SOUNDBUSY_CHANNEL2_NATIVE_RESULT_REQUIRED');
   const busy=this.soundBusy2();requireSource(busy===0||busy===1,'INVALID_SOUNDBUSY_CHANNEL2_RESULT');
   if(!busy)this.stage.sound(3,'HexRoll','GridScript.mouseEnter');
   this.stage.member(slot,17,'GridScript.mouseEnter');this.stage.setCursor(280,'GridScript.mouseEnter');
  }
  if(member===20||member===32)this.stage.setCursor(258,'GridScript.mouseEnter');
  this.record('GRID_MOUSE_ENTER',ctx,{memberBefore:member});
 }
 gridLeave(ctx){this.sync();const slot=ctx.slot,member=this.stage.get(slot).member;
  if(member===17){this.stage.sound(3,'silence','GridScript.mouseLeave');
   this.stage.member(slot,19,'GridScript.mouseLeave');this.stage.setCursor(0,'GridScript.mouseLeave');}
  this.record('GRID_MOUSE_LEAVE',ctx,{memberBefore:member});
 }
 gridDown(ctx){this.sync();const slot=ctx.slot;
  if(slot===32)return this.record('GRID32_CLICK_SOURCE_EXIT',ctx);
  this.stage.sound(3,'silence','GridScript.mouseDown');this.stage.sound(2,'click.aif ','GridScript.mouseDown');
  if(this.bootstrap.globals.gTurn===-1)return this.record('GRID_CLICK_ENEMY_TURN',ctx);
  const member=this.stage.get(slot).member;
  if(member===16||member===18)return this.record('GRID_CLICK_SOURCE_DISABLED',ctx,{member});
  const selected=this.bootstrap.globals.gSelGundam;
  requireSource(Number.isInteger(selected)&&selected>=91&&selected<=95,'GRID_CLICK_WITHOUT_SOURCE_GUNDAM_SELECTION');
  return ctx.sendSprite(selected,'startmoving',{dest:slot});
 }
 gridUp(ctx){this.sync();const member=this.stage.get(ctx.slot).member;
  // Original decompiled comparison is `the member of sprite` (member object)
  // versus `the number of member` (numeric). No certified D7 coercion trace.
  if(member===17)stop('GRID_MOUSEUP_MEMBER_OBJECT_NUMBER_COMPARISON_NOT_VERIFIED');
  return this.record('GRID_MOUSEUP_NO_MATCH',ctx,{member});
 }
 unitMouseDown(ctx){this.sync();const slot=ctx.slot;
  requireSource(slot>=91&&slot<=95,'NOT_A_SOURCE_GUNDAM');
  if(this.bootstrap.globals.gTurn===-1)return this.record('SOURCE_GUNDAM_CLICK_ENEMY_TURN',ctx);
  // Original selects its current FindGrid and clears/shows possible hexes.
  const model=this.bootstrap.grid;const unit=model.units[slot];
  requireSource(unit&&unit.alive&&model.turn===1,'ORIGINAL_GUNDAM_NOT_READY');
  const selection=model.select(slot);requireSource(selection.status!=='BLOCKED','REUSED_CP86_SELECTION_REFUSED');
  for(let ch=3;ch<=78;ch++){
   if(this.stage.layers.has(ch)&&this.stage.get(ch).member===19)this.stage.member(ch,16,'GundamScript.HidePossible');
  }
  const src=this.bootstrap.globals.PossibleL;
  for(const offset of src){const ch=unit.grid+offset;
   if(ch<3||ch>78||!this.stage.layers.has(ch))continue;
   const dest=this.stage.get(ch),from=this.stage.get(unit.grid);
   if(dest.member===0||Math.abs(dest.cx-from.cx)>250)continue;
   if(dest.member===16)this.stage.member(ch,19,'GundamScript.showPossible');
  }
  this.bootstrap.globals.gSelGundam=slot;
  this.stage.sound(2,'click.aif ','GundamScript.mouseDown');
  this.record('ORIGINAL_GUNDAM_SELECTED',ctx,{unitGrid:unit.grid,cp86Reused:true});
 }
 unitStartMoving(ctx,_state,payload){this.sync();const slot=ctx.slot,dest=payload?.dest;
  requireSource(slot>=91&&slot<=95&&Number.isInteger(dest),'ORIGINAL_PLAYER_MOVE_ARGS_INVALID');
  requireSource(this.bootstrap.globals.gTurn!==-1,'MOVEMENT_BLOCKED_BY_NATIVE_TURN');
  const model=this.bootstrap.grid,unit=model.units[slot],from=unit?.grid;
  requireSource(unit&&model.selected===slot,'MOVE_NOT_PRECEDED_BY_AUTHORED_GUNDAM_SELECTION');
  // Original startmoving checks membership in PossibleL; CP86 imposes
  // additional selected/occupancy guards. Divergence stops instead of bypass.
  requireSource(this.bootstrap.globals.PossibleL.some(x=>from+x===dest),'DEST_NOT_IN_ORIGINAL_POSSIBLEL');
  const result=model.move(dest);requireSource(result.status!=='BLOCKED','REUSED_CP86_REJECTS_ORIGINAL_MOVEMENT_'+result.reason);
  this.bootstrap.globals.PreBattlePos=from;
  const current=this.stage.get(from);
  if(current.member!==21)this.stage.member(from,16,'GundamScript.startmoving');
  const state=this.runtime.active.get(slot)?.state;
  requireSource(state?.sprt===slot&&state.state===0,'SOURCE_UNIT_STATE_MISMATCH');
  state.state=1;state.MOVECYCLE=0;state.DISTANCE=model.motion.distance;
  this.stage.sound(2,'gundam_move','GundamScript.startmoving');
  for(let ch=3;ch<=78;ch++)if(this.stage.layers.has(ch)&&this.stage.get(ch).member===19)
   this.stage.member(ch,16,'GundamScript.HidePossible');
  this.record('ORIGINAL_STARTMOVING',ctx,{from,dest,distance:state.DISTANCE,cp86Reused:true});
 }
 checkGrid(ctx){this.sync();const model=this.bootstrap.grid,unit=model.units[ctx.slot];
  requireSource(unit,'NO_CP86_SOURCE_UNIT');
  if(!unit.alive)return;
  this.stage.locZ(ctx.slot,unit.y,'OriginalUnit.CheckGrid');
  if(this.stage.layers.has(unit.grid))this.stage.member(unit.grid,ctx.slot<=95?18:this.stage.resolve('Grid6'),'OriginalUnit.CheckGrid');
  this.record('SOURCE_UNIT_CHECKGRID',ctx,{grid:unit.grid});
 }
 unitTick(ctx,state){this.sync();const model=this.bootstrap.grid;
  requireSource(state?.sprt===ctx.slot&&[0,1].includes(state.state),'UNIT_SOURCE_STATE_INVALID');
  if(state.state===0){this.noopCount++;return;}
  requireSource(model.motion?.slot===ctx.slot,'CP86_MOTION_NOT_BOUND_TO_ORIGINAL_SPRITE');
  // At a terminal MOVEIT tick Director sends #CheckGrid to ALL units before
  // finalizing the sprite position. Bots write member("Grid6"), but CP75
  // proves two native Grid6 entries with unknown name-lookup precedence.
  // Refuse BEFORE mutating CP86 motion, unit grid, turn, armor or source stage.
  if(model.motion.progress+1>=model.motion.distance)this.stage.resolve('Grid6');
  const event=model.tick();requireSource(event.status!=='BLOCKED','CP86_MOVEIT_FAILED');
  const unit=model.units[ctx.slot];this.stage.loc(ctx.slot,unit.x,unit.y,'OriginalUnit.MOVEIT');
  this.stage.locZ(ctx.slot,unit.y,'OriginalUnit.MOVEIT');
  state.MOVECYCLE=model.motion?.progress??state.MOVECYCLE+1;
  if(event.event!=='MOVEIT_STEP'){
   state.state=0;this.bootstrap.globals.gGridList[ctx.slot-91]=unit.grid;
   this.bootstrap.globals.gTurn=model.turn;
   const r=this.runtime.sendAllSprites('CheckGrid');if(r.status==='BLOCKED')stop('ORIGINAL_CHECKGRID_DISPATCH_BLOCKED');
   if(event.event==='BATTLE_ENCOUNTER'){
    this.bootstrap.globals.gBattleGun=event.player;this.bootstrap.globals.gBattleBot=event.bot;
    this.bootstrap.globals.BotToGoBack=ctx.slot;
    this.record('SOURCE_ENCOUNTER_PENDING',ctx,{enemy:event.bot,player:event.player,framePlusOne:ctx.frame+1});
    return ctx.go('the frame + 1');
   }
   if(event.event==='GUNDAM_GOAL')return ctx.go('GundamWin');
   if(event.event==='MOVE_COMPLETED')stop('SOURCE_OZMOVE_GUARD_STATION_AND_RNG_NOT_YET_PORTED');
   stop('UNHANDLED_SOURCE_MOVEIT_OUTCOME_'+event.event);
  }
  this.record('SOURCE_MOVEIT_TICK',ctx,{progress:event.step,x:unit.x,y:unit.y});
 }
 register(){const e=this.runtime;
  const make=(script,event,fn)=>e.register('BehaviorScript',script,event,fn);
  for(const ev of ['mouseEnter','mouseLeave','mouseDown','mouseUp','doyourthing']){
   const cb={mouseEnter:ctx=>this.gridEnter(ctx),mouseLeave:ctx=>this.gridLeave(ctx),
    mouseDown:ctx=>this.gridDown(ctx),mouseUp:ctx=>this.gridUp(ctx),
    doyourthing:ctx=>{this.sync();if(this.rollover(ctx.slot))this.gridEnter(ctx);else this.gridLeave(ctx);}}[ev];
   make(4,ev,cb);
  }
  for(const script of [2,3,30]){
   make(script,'doyourthing',(ctx,state)=>this.unitTick(ctx,state));
   make(script,'CheckGrid',ctx=>this.checkGrid(ctx));
  }
  make(2,'mouseDown',ctx=>this.unitMouseDown(ctx));
  make(2,'startmoving',(ctx,state,payload)=>this.unitStartMoving(ctx,state,payload));
  for(const script of [5,6])make(script,'doyourthing',ctx=>{
   this.sync();const r=this.stage.get(ctx.slot);this.stage.locZ(ctx.slot,r.cy,'Earth/Station.doyourthing');
  });
  return this;
 }
 audit(){return {checkpoint:178,sourceHandlersRegistered:5+3*2+2+2+1,
   nativeRolloverPixelMaskValidated:false,externalSlotEvidence:this.pointer,
   previousGrid86Reused:!!this.bootstrap.grid,
   originalStartitReused:this.bootstrap.initialized,sourceModelFrames:this.modelFrames,
   stage:this.stage.audit(),idleUnitCallbacks:this.noopCount,registeredEvents:this.calls.length,
   completeOriginalDirectorRuntime:false};}
}
root.GundamBattlefieldCP178={ScoreStage178,OriginalBattlefield178};
})(typeof window!=='undefined'?window:globalThis);
