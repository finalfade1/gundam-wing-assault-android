/* CP169 -- safe, reversible projection of already-translated original Lingo stage ops.
 * This is NOT native Director execution or proof of original pixels, palettes, timing,
 * text Xtra composition, or runtime behavior. SourceEngine84 remains independent.
 * Source-only operations never mutate the original score, the CP168 game session,
 * prior CP93 state, or sound. Failed member resolution is fail-closed.
 */
(function(root){'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
const allowed=new Set(['set_sprite_member','set_sprite_visible','set_cast_text']);
const deferred=new Set(['puppetSound','sendSprite','sendAllSprites','set_array_at','cursor','updateStage','call','go']);
function requireValue(v,m){if(!v)throw Error('CP169 BLOCKED: '+m);}
class StageProjection169 {
 constructor(score){
  requireValue(score?.frames && score?.member_types && score?.members,'original CP84 source score required');
  this.score=score;
  this.names=new Map();
  for(const [id,record] of Object.entries(score.member_types)){
   if(!record.name)continue;
   const key=record.name.trim().toLowerCase();
   if(!this.names.has(key))this.names.set(key,[]);
   this.names.get(key).push({id:Number(id),name:record.name,kind:record.kind});
  }
 }
 resolve(name){
  requireValue(typeof name==='string' && name.trim(),'non-empty original cast member name required');
  const matches=this.names.get(name.trim().toLowerCase())||[];
  // Director's actual name search and cross-cast precedence must not be guessed.
  if(matches.length!==1)return {status:'BLOCKED',reason:matches.length?'AMBIGUOUS_CASE_INSENSITIVE_MEMBER_NAME':'MEMBER_NAME_NOT_IN_SOURCE_SCORE',name,candidates:clone(matches)};
  return {status:'RESOLVED_UNIQUE_SOURCE_NAME',...clone(matches[0])};
 }
 project(record,scoreFrame=114){
  requireValue(Number.isInteger(scoreFrame)&&scoreFrame>=1&&scoreFrame<=363,'invalid native frame');
  requireValue(record && Array.isArray(record.stage_effects_NOT_executed),'CP168 source-effect record required');
  const saved=this.score.frames[String(scoreFrame)];
  requireValue(Array.isArray(saved),'original frame is missing');
  // Always operate on detached copies; never attach these objects to CP84/CP93.
  const layers=clone(saved),textChanges=[],applied=[],pending=[];
  let barrier=null;
  for(let i=0;i<record.stage_effects_NOT_executed.length;i++){
   const e=record.stage_effects_NOT_executed[i];
   if(barrier){pending.push({index:i,op:e.op,reason:'FOLLOWING_UNRESOLVED_OPERATION'});continue;}
   if(!allowed.has(e.op)){
    const reason=deferred.has(e.op)?'DIRECTOR_SEMANTICS_NOT_EXECUTED':'UNKNOWN_OPCODE';
    pending.push({index:i,op:e.op,reason});
    if(e.op==='go'||!deferred.has(e.op))barrier={index:i,reason: e.op==='go'?'NAVIGATION_CONTROL_TRANSFER_NOT_EMULATED':reason};
    continue;
   }
   if(e.op==='set_cast_text'){
    const resolved=this.resolve(e.member);
    if(resolved.status==='BLOCKED'){barrier={index:i,reason:resolved.reason,member:e.member,candidates:resolved.candidates};continue;}
    if(!['xtra','text'].includes(resolved.kind)){barrier={index:i,reason:'CAST_MEMBER_NOT_SUPPORTED_TEXT_CLASS',member:e.member,kind:resolved.kind};continue;}
    textChanges.push({id:resolved.id,member:resolved.name,text:String(e.text??''),rendered:false});
    applied.push({index:i,op:e.op,member:resolved.id,scope:'ISOLATED_DATA_ONLY'});
    continue;
   }
   if(!Number.isInteger(e.sprite)||e.sprite<1){barrier={index:i,reason:'INVALID_SPRITE_CHANNEL',sprite:e.sprite};continue;}
   const layer=layers.find(x=>x.slot===e.sprite);
   if(!layer){barrier={index:i,reason:'SPRITE_NOT_IN_SAVED_FRAME',sprite:e.sprite};continue;}
   if(e.op==='set_sprite_visible'){
    if(![0,1].includes(e.value)){barrier={index:i,reason:'INVALID_VISIBILITY_VALUE'};continue;}
    layer.proposed_visible=e.value;applied.push({index:i,op:e.op,sprite:e.sprite,value:e.value,scope:'ISOLATED_DATA_ONLY'});continue;
   }
   const resolved=this.resolve(e.member);
   if(resolved.status==='BLOCKED'){
    barrier={index:i,reason:resolved.reason,member:e.member,candidates:resolved.candidates};continue;
   }
   layer.member=resolved.id;
   layer.source_effect_member={name:resolved.name,kind:resolved.kind};
   applied.push({index:i,op:e.op,sprite:e.sprite,member:resolved.id,scope:'ISOLATED_DATA_ONLY'});
  }
  return {
   checkpoint:169,handler:record.handler,frame:scoreFrame,
   status:barrier?'PARTIAL_PROJECTION_BLOCKED':'BOUNDED_SOURCE_PROJECTION',
   applied,pending,barrier,cast_text_data_only:textChanges,layers,
   original_score_mutated:false,cp168_session_mutated:false,
   director_stage_mutations_executed:false,historical_pixels_verified:false,
   dynamic_member_registration_unverified:true,
   visible_sprite_HISTORICAL_semantics_unverified:true,
   note:'Changes are isolated source-score proposals. 8-bit palettes/ink, original stage clock and cast selection remain unverified.'
  };
 }
}
root.GundamStageBridgeCP169={StageProjection169};
})(typeof window!=='undefined'?window:globalThis);
