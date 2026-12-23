/* CP185 opt-in, read-only original weapon source audit: no gameplay changes. */
(function(root){'use strict';
if(typeof document==='undefined')return;
const control=document.getElementById('cp185Audit'),out=document.getElementById('cp185Trace');
if(!control||!out)return;
control.addEventListener('click',()=>{
 try{
  const catalog=root.GundamDirector7SourceCatalogCP175,bindings=root.SOURCE_BEHAVIORS85,score=root.SOURCE_84;
  if(!catalog?.scripts||!bindings?.bindings||!score?.frames||!root.GundamSourceWeaponInitCP185)
   throw Error('CP185 original source manifest/runtime module unavailable');
  const summarize=(frame,member)=>{
   const rows=(bindings.bindings[String(frame)]||[]).filter(x=>x.script_member===member&&x.dispatch_eligible);
   return rows.map(x=>({slot:x.slot,originalCast:x.sprite_cast_member,
    scoreMatches:score.frames[String(frame)].some(s=>s.slot===x.slot&&s.member===x.sprite_cast_member)}));
  };
  const entries=[{frame:114,script:8},{frame:114,script:15},{frame:130,script:17},{frame:130,script:19}]
   .map(({frame,script})=>({frame,script,slots:summarize(frame,script)}));
  const allVerified=entries.every(x=>x.slots.length>0&&x.slots.every(s=>s.scoreMatches));
  out.textContent=JSON.stringify({checkpoint:185,originalSourceBindingsVerified:allVerified,
   sourceRecords:entries,sourceWeaponInitSha:root.GundamSourceWeaponInitCP185.SOURCE_SHA,
   originalFlashScaleModeKnown:false,stageEffectsRendered:false,
   automaticDirectorBattleCompletionVerified:false,
   researchStatus:'CP185 source handler registration and original binding inventory only; use Node integration suites for actual event tests'},null,2);
 }catch(e){out.textContent='CP185 SOURCE AUDIT STOP: '+String(e.stack||e);}
});
})(typeof window!=='undefined'?window:globalThis);
