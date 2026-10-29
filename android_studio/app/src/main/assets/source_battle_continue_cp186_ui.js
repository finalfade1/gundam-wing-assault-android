/* CP186 read-only provenance panel. No implicit scripted battle input. */
(function(root){'use strict';
if(typeof document==='undefined')return;
const btn=document.getElementById('cp186Audit'),out=document.getElementById('cp186Trace');
if(!btn||!out)return;
btn.addEventListener('click',()=>{
 try{
  const a=root.SOURCE_BEHAVIORS85,b=root.SOURCE_84,mod=root.GundamSourceBattleContinueCP186;
  if(!a?.bindings||!b?.frames||!mod?.SourceBattleContinue186)throw Error('Source runtime modules missing');
  const audit={checkpoint:186,sourceHandlerPortAvailable:true,
   actualOriginalDirector7TimingCertified:false,automaticResultScreenAdvanceCertified:false,
   originalFlashScaleModeVerified:false,nativeAndroidApkBuilt:false,
   originalFrame130Score:(b.frames['130']||[]).filter(x=>[31,32,51].includes(x.slot)).map(x=>({slot:x.slot,member:x.member})),
   originalFrame149Bindings:(a.bindings['149']||[]).filter(x=>[46,47,50,51].includes(x.slot)).map(x=>({slot:x.slot,script:x.script_member,member:x.sprite_cast_member})),
   sourceSHA:{attack:mod.ATTACK_SHA,continueFight:mod.CONTINUE_SHA},
   nextBlocker:'CP175 frame149 score exitFrame precedence prevents Continue Fight sprite exitFrame cycle; Director7 event ordering must be verified',
   explicitResearchOnly:'AttackScript timer > 20 uses CP168 one-shot resolve and omits native go-resumption tail'};
  out.textContent=JSON.stringify(audit,null,2);
 }catch(e){out.textContent='CP186 SOURCE AUDIT FAILED: '+String(e?.stack||e);}
});
})(typeof window!=='undefined'?window:globalThis);
