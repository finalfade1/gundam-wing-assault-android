/* CP169 original authored score binding -> already ported CP168 Lingo handler.
 * Never synthesize weapon button behavior outside its saved sprite lifespan.
 * Reuses CP85 binding tables, CP168 source interpreter and score; no duplicated
 * game mechanics, no guessed RNG seed, clocks, hitboxes, frame advances or colors.
 */
(function(root){'use strict';
class OriginalEventBinding169 {
 constructor(score,bindings,combat){
  if(!score?.frames||!bindings?.bindings||!combat?.selectWeapon)throw Error('CP169 requires CP84 + CP85 + CP168');
  if(bindings.labels?.weaponselect!==114)throw Error('CP169 source label drift');
  this.score=score;this.bindings=bindings;this.combat=combat;
 }
 match(frame,channel,script){
  if(!Number.isInteger(frame)||frame<1||frame>363||!Number.isInteger(channel))return {status:'BLOCKED',code:'INVALID_FRAME_OR_SPRITE'};
  const layer=this.score.frames[String(frame)]?.find(x=>x.slot===channel);
  const b=this.bindings.bindings[String(frame)]?.find(x=>x.slot===channel);
  if(!layer||!b||!b.dispatch_eligible||b.script_member!==script||b.sprite_cast_member!==layer.member)
    return {status:'BLOCKED',code:'SAVED_ORIGINAL_SPRITE_HANDLER_NOT_ATTACHED',frame,channel};
  const name=this.score.member_types[String(layer.member)]?.name;
  if(!name)return {status:'BLOCKED',code:'ORIGINAL_SPRITE_CAST_NAME_MISSING'};
  return {status:'SOURCE_BINDING_VERIFIED',frame,channel,name,source_script:b.source_filename,
   source_sha256:b.source_sha256,script_member:script,original_cast_member:layer.member};
 }
 dispatchWeapon(frame,channel,directorRandom3){
  const b=this.match(frame,channel,15);
  if(b.status==='BLOCKED')return b;
  if(!['LASER','SWORD','GUN'].includes(b.name))return {status:'BLOCKED',code:'NON_WEAPON_CAST_MEMBER'};
  if(this.combat.phase!=='WEAPON')return {status:'BLOCKED',code:'CP168_SOURCE_PHASE_WRONG'};
  // CP168 enforces random3 in [1,2,3] and original strategy lookup itself.
  const rec=this.combat.selectWeapon(b.name,directorRandom3);
  return {status:'SOURCE_BOUND_HANDLER_EXECUTED',binding:b,record:rec,
   original_Director_mouse_dispatch_emulated:false,game_screen_advanced:false};
 }
 dispatchAttack(frame,channel){
  const b=this.match(frame,channel,17);
  if(b.status==='BLOCKED')return b;
  if(!['ATTACK','DEFEND'].includes(b.name))return {status:'BLOCKED',code:'NON_ATTACK_CAST_MEMBER'};
  if(this.combat.phase!=='ATTACK_SELECTION')return {status:'BLOCKED',code:'CP168_SOURCE_PHASE_WRONG'};
  const rec=this.combat.attackButtonMouseDown(b.name);
  return {status:'SOURCE_BOUND_HANDLER_EXECUTED',binding:b,record:rec,
   original_Director_mouse_dispatch_emulated:false,game_screen_advanced:false};
 }
}
root.GundamEventBindingCP169={OriginalEventBinding169};
})(typeof window!=='undefined'?window:globalThis);
