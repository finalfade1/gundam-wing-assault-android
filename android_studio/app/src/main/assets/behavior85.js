/* Wing Assault CP85 — SOURCE-EVIDENCED event bridge.
 * Dispatch ONLY manually selected, recovered sprite-script attachments.
 * This is NOT a Director 7 VM. Every unresolved Lingo dependency FAILS CLOSED.
 */
(function(root){'use strict';
const LABELS_REQUIRED={grid:81,gridplay:89,weaponselect:114,winner:146};
const MOUSE_EVENTS=new Set(['mouseDown','mouseUp','mouseEnter','mouseLeave']);
const WEAPONS=['LASER','SWORD','GUN'];
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
class Bridge85 {
 constructor(data,bindings,go){
  if(!data || !data.frames || !bindings || !bindings.bindings || !bindings.labels)throw Error('Source inputs missing');
  for(const [label,frame] of Object.entries(LABELS_REQUIRED))if(bindings.labels[label]!==frame)throw Error('Original score label mismatch: '+label);
  this.data=data;this.source=bindings;this.go=go||(()=>{});
  this.state={gGundamWeapon:null,gBotWeapon:null,GundamAttack:null,gTurn:null,MovieState:null,pTimer:0,hover:{}};
  this.trace=[];this.seq=0;
 }
 list(frame){return (this.source.bindings[String(frame)]||[]).filter(r=>r.dispatch_eligible).slice().sort((a,b)=>a.slot-b.slot);}
 binding(frame,slot){return (this.source.bindings[String(frame)]||[]).find(r=>r.slot===slot)||null;}
 record(entry){const obj={seq:++this.seq,...entry};this.trace.push(obj);if(this.trace.length>300)this.trace.shift();return obj;}
 fail(frame,slot,event,script,why,extra={}){
  return this.record({frame,slot,event,script,status:'BLOCKED',reason:why,...extra});
 }
 hit(frame,x,y,geometry='native'){
  const layers=this.data.frames[String(frame)]||[];
  const byslot=new Map(layers.map(l=>[l.slot,l]));
  const hits=[];
  for(const b of this.list(frame)){
   const layer=byslot.get(b.slot);if(!layer)continue;
   const m=this.data.members[String(layer.member)];
   const rx=m ? (geometry==='scale'?Math.trunc(m.regx*layer.w/m.width):m.regx):Math.floor(layer.w/2);
   const ry=m ? (geometry==='scale'?Math.trunc(m.regy*layer.h/m.height):m.regy):Math.floor(layer.h/2);
   const left=layer.cx-rx,top=layer.cy-ry;
   if(layer.w>0 && layer.h>0 && x>=left && x<left+layer.w && y>=top&&y<top+layer.h)
    hits.push({binding:b,layer,rect:[left,top,layer.w,layer.h],unverified_geometry:!m||m.width!==layer.w||m.height!==layer.h||layer.stretch});
  }
  return hits.sort((a,b)=>b.layer.slot-a.layer.slot);
 }
 dispatch(frame,slot,event,opts={}){
  if(!Number.isInteger(frame)||frame<1||frame>363||!Number.isInteger(slot)||slot<1||slot>1000)return this.fail(frame,slot,event,null,'Invalid frame or sprite');
  if(!MOUSE_EVENTS.has(event))return this.fail(frame,slot,event,null,'Not an allowed source mouse event');
  const b=this.binding(frame,slot),layer=(this.data.frames[String(frame)]||[]).find(l=>l.slot===slot);
  if(!b||!layer)return this.fail(frame,slot,event,null,'No SAVED active sprite-script attachment here');
  if(!b.dispatch_eligible)return this.fail(frame,slot,event,b.script_member,'Cast record is NOT executable Lingo (see Checkpoints 62-64)');
  if(layer.member!==b.sprite_cast_member)return this.fail(frame,slot,event,b.script_member,'Saved sprite cast member differs from script binding');
  return this._dispatch(frame,slot,event,b,layer,opts,0);
 }
 _dispatch(frame,slot,event,b,layer,opts,depth){
  const s=this.state,script=b.script_member, name=this.data.member_types[String(layer.member)]?.name||'';
  const ev=(status,reason,extra={})=>this.record({frame,slot,event,script,source:b.source_filename,source_sha256:b.source_sha256,status,reason,...extra});
  const navigate=(frameTarget,reason)=>{
   if(!Number.isInteger(frameTarget)||frameTarget<1||frameTarget>363)return ev('BLOCKED','Requested out-of-score navigation');
   const result=ev('NAVIGATION_REQUEST',reason,{to:frameTarget,dispatch_unverified:true});
   this.go(frameTarget,result);return result;
  };
  if((script===15||script===17)&&(event==='mouseEnter'||event==='mouseLeave')){
   const h=s.hover[slot]||{opacity:0,direction:0};h.direction=(script===15?20:20)*(event==='mouseEnter'?1:-1);s.hover[slot]=h;
   return ev('STATE_UPDATE','Source hover DIRECTION update; doyourthing requires a separate frame event',{direction:h.direction});
  }
  if(script===13){
   if(event==='mouseDown')return ev('AUDIO_UNAVAILABLE','Original requests click.aif; not played');
   if(event==='mouseUp')return navigate(frame+1,'Source: go(the frame + 1)');
  }
  if(script===12&&event==='mouseUp')return navigate(this.source.labels.grid,'Source: PlayScript go("grid")');
  if(script===22&&event==='mouseUp'){
   s.MovieState=0;return navigate(this.source.labels.grid,'Source: MovieState=0; go("grid")');
  }
  if(script===15&&event==='mouseDown'){
   if(!WEAPONS.includes(name))return ev('BLOCKED','Weapon sprite does not map to known native weapon');
   s.gGundamWeapon=name;
   const choice=opts.botWeapon;
   if(!WEAPONS.includes(choice))return ev('BLOCKED','Source calls random(3); provide explicit MOCK bot weapon choice to continue',{gGundamWeapon:name,required_mock_choice:WEAPONS});
   s.gBotWeapon=choice;
   this.record({frame,slot,event,script,status:'MOCKED_DEPENDENCY',reason:'Bot random(3) REPLACED BY USER CHOICE (not original runtime RNG)',gGundamWeapon:name,gBotWeapon:choice});
   return navigate(frame+1,'Source: weapon click -> go(the frame + 1), with explicit mocked random outcome');
  }
  if(script===17&&event==='mouseDown'){
   s.GundamAttack=name;
   return ev('BLOCKED','Original calls Battle(); native Battle semantics not executed',{GundamAttack:name,missing_call:'Battle()'});
  }
  if(script===19&&event==='mouseDown'){
   if(layer.member===110)return navigate(this.source.labels.weaponselect,'Source: Checkbox2 -> go("WeaponSelect")');
   if(layer.member===111){
    if(s.gTurn!==1&&s.gTurn!==-1)return ev('BLOCKED','Original gTurn state not established; cannot toggle and go');
    s.gTurn*=-1;return navigate(frame+1,'Source: Checkbox3 -> gTurn negation, go(next frame); gStratCycle side effects unverified');
   }
   return ev('BLOCKED','Continue Fight sprite is not an original Checkbox2/3 member');
  }
  if((script===27||script===28)&&depth===0){
   const target=script===27?50:51,rec=this.binding(frame,target),targetLayer=(this.data.frames[String(frame)]||[]).find(l=>l.slot===target);
   if(!rec||!targetLayer||!rec.dispatch_eligible)return ev('BLOCKED','Hotspot sendsSprite to an unresolved/inactive target',{target});
   this.record({frame,slot,event,script,status:'MESSAGE_ROUTE',reason:'Source sendSprite',to_slot:target});
   return this._dispatch(frame,target,event,rec,targetLayer,opts,depth+1);
  }
  if(script===4&&event==='mouseDown')return ev('BLOCKED','Grid mouseDown requires dynamic gTurn, Grid1/4/5 member mutation, gSelGundam and startmoving()');
  if((script===2||script===3)&&event==='mouseDown')return ev('BLOCKED','Moving a unit requires initialized gGridList, PossibleL, and sprite state');
  return ev('BLOCKED','Handler/event not implemented or original method not evidenced here');
 }
 pulse(frame){ // MANUAL source event trigger; never scheduled as native Director frame timing.
  if(!Number.isInteger(frame)||frame<1||frame>363)throw Error('invalid frame');
  const updates=[];
  if(frame===114){
   for(const b of this.list(frame).filter(x=>x.script_member===15)){
    const h=this.state.hover[b.slot]||{opacity:0,direction:0};
    h.opacity=clamp(h.opacity+h.direction,0,100);this.state.hover[b.slot]=h;
    updates.push({slot:b.slot,opacity:h.opacity});
   }
   return this.record({frame,event:'MANUAL_EXITFRAME_STEP',script:14,status:'PARTIAL_STATE_UPDATE',reason:'Original WeaponSelecterScript sends #doyourthing and holds frame; source hover blend model only',updates,hold:true});
  }
  if(frame===130){
   this.state.pTimer++;
   if(this.state.pTimer>20)return this.record({frame,event:'MANUAL_EXITFRAME_STEP',script:16,status:'BLOCKED',reason:'Native timeit() crossed 20 and called Battle() — unimplemented',timer:this.state.pTimer});
   return this.record({frame,event:'MANUAL_EXITFRAME_STEP',script:16,status:'SOURCE_STATE_UPDATE',reason:'Source AttackScript timeit() + 1; frame hold request',timer:this.state.pTimer,hold:true});
  }
  if(frame===126){
   if(!this.state.gGundamWeapon||!this.state.gBotWeapon)return this.record({frame,event:'MANUAL_EXITFRAME_STEP',script:24,status:'BLOCKED',reason:'Weapon globals not established'});
   if(this.state.gGundamWeapon===this.state.gBotWeapon)return this.record({frame,event:'MANUAL_EXITFRAME_STEP',script:24,status:'BLOCKED',reason:'Equal weapons -> GundamAttack=Defend; FindWinner() missing; go(winner) not safely executable'});
   return this.record({frame,event:'MANUAL_EXITFRAME_STEP',script:24,status:'NO_MATCH',reason:'Source Tie Tester condition false; no navigation'});
  }
  if(frame===165)return this.record({frame,event:'MANUAL_EXITFRAME_STEP',script:18,status:'BLOCKED',reason:'go(GridPlay) precedes updateStage/sendSprite/Ozmove/win checks; actual post-navigation execution unknown'});
  return this.record({frame,event:'MANUAL_EXITFRAME_STEP',status:'BLOCKED',reason:'No whitelisted reconstructed frame-level handler here'});
 }
 exportTrace(){return JSON.stringify({checkpoint:85,source:'decompiled Lingo + original score bindings',director_runtime_verified:false,trace:this.trace,state:this.state},null,2);}
}
root.SourceBehavior85={Bridge85,WEAPONS};
})(typeof window!=='undefined'?window:globalThis);
