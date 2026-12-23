/* CP171. Original Director-score-aware pointer input for the existing CP170
 * research encounter. This is NOT an execution of Director mouseDown, go(),
 * AI, film loops, or palette. Uses CP169 checked bindings and CP84 native rects.
 * All source gameplay calculations still happen only in CP168/CP85/CP170.
 */
(function(root){'use strict';
function block(code){return {status:'BLOCKED',code,changed:false};}
class SourceTouch171 {
 constructor(score,bindings,getBridge,{bank=null,random3=null}={}){
  if(!score?.frames||!bindings?.bindings||typeof getBridge!=='function')throw Error('CP171 needs original score, bindings and existing CP170 bridge');
  this.score=score;this.bindings=bindings;this.getBridge=getBridge;this.bank=bank;this.random3=random3;
  this.history=[];
 }
 current(){const bridge=this.getBridge();if(!bridge?.opened||bridge.committed)return {bridge,phase:'INACTIVE'};
  return {bridge,phase:bridge.combat.phase};}
 phase(){return this.current().phase;}
 targetFrame(phase){return phase==='WEAPON'?114:phase==='WEAPON_SELECTED'&&this.current().bridge.combat.session?.gGundamWeapon!==this.current().bridge.combat.session?.gBotWeapon?130:phase==='ATTACK_SELECTION'?130:null;}
 // The saved stage is 432x330. Rects below are original CP84 score data, never
 // copied from the old V8.21 496x390 WebView hitbox reconstruction.
 targets(){const {phase,bridge}=this.current(),f=this.targetFrame(phase);
  if(!f||!bridge)return [];
  const script=f===114?15:17,channels=f===114?[30,31,32]:[31,32],result=[];
  for(const ch of channels){
   const b=bridge.binding.match(f,ch,script);if(b.status!=='SOURCE_BINDING_VERIFIED')continue;
   const layer=this.score.frames[String(f)].find(x=>x.slot===ch);
   if(!layer||layer.member!==b.original_cast_member||![layer.cx,layer.cy,layer.w,layer.h].every(Number.isFinite)||layer.w<=0||layer.h<=0)continue;
   result.push({frame:f,channel:ch,label:b.name,member:layer.member,script_member:script,source_sha256:b.source_sha256,
    x:layer.cx-layer.w/2,y:layer.cy-layer.h/2,w:layer.w,h:layer.h});
  }
  return result;
 }
 hit(x,y){if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<0||x>=432||y>=330)return null;
  // Highest visible channel gets preference where source rectangles overlap.
  return this.targets().filter(t=>x>=t.x&&x<t.x+t.w&&y>=t.y&&y<t.y+t.h).sort((a,b)=>b.channel-a.channel)[0]||null;
 }
 static screenPoint(clientX,clientY,rect){
  if(!rect||!Number.isFinite(clientX)||!Number.isFinite(clientY)||![rect.left,rect.top,rect.width,rect.height].every(Number.isFinite)||rect.width<=0||rect.height<=0)return null;
  return {x:(clientX-rect.left)*432/rect.width,y:(clientY-rect.top)*330/rect.height};
 }
 tap(x,y,{userGesture=false}={}){const target=this.hit(x,y);if(!target)return block('NO_ACTIVE_NATIVE_SPRITE_AT_POINTER');return this.activate(target.channel,{userGesture});}
 activate(channel,{userGesture=false}={}){
  const {bridge,phase}=this.current();if(!bridge||phase==='INACTIVE')return block('NO_ACTIVE_SOURCE_ENCOUNTER');
  if(!Number.isInteger(channel))return block('INVALID_SOURCE_CHANNEL');
  const t=this.targets().find(v=>v.channel===channel);if(!t)return block('SOURCE_BUTTON_NOT_ACTIVE_OR_NOT_BOUND');
  let r;
  try{
   if(t.frame===114){const rng=this.random3?.();if(!Number.isInteger(rng)||rng<1||rng>3)return block('DIRECTOR_RANDOM3_OUTCOME_REQUIRED');r=bridge.weapon(channel,rng);}
   else if(t.frame===130)r=bridge.resolve({stanceChannel:channel});
   else return block('UNSUPPORTED_DIRECTOR_FRAME');
  }catch(e){return block('SOURCE_HANDLER_EXCEPTION: '+String(e.message||e));}
  if(r?.status==='SOURCE_BOUND_HANDLER_EXECUTED'){
   // Reuse ONE existing CP90 manager and original click.aif PCM; only upon
   // an actual user gesture, only with research sound opt-in, never autoplay.
   if(userGesture&&this.bank?.enabled&&this.bank?.sourceCandidate)this.bank.sourceCandidate(t.script_member,'mouseDown',r,{userGesture:true});
   this.history.push({frame:t.frame,channel:t.channel,cast_member:t.member,label:t.label,handler_sha256:t.source_sha256,
      result:r.status,director_event_loop_executed:false});
  }
  return r;
 }
 snapshot(){return {checkpoint:171,phase:this.phase(),targets:this.targets(),history:this.history.slice(),
  source_geometry: [432,330], director_mouseDown_synthesized:false, director_navigation_executed:false,
  v821_original_interaction_lessons_reused:true, v821_video_based_coordinates_reused:false};}
}
root.GundamSourceTouchCP171={SourceTouch171};
})(typeof window!=='undefined'?window:globalThis);
