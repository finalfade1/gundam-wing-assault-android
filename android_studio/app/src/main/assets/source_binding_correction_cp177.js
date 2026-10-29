/* CP177 — verified CP70 score script cast-library collision in CP85.
 * CP85 indexed source script by member number alone, not (castLib, member),
 * incorrectly mapping three GuardBotScript sprite bindings to an INTERNAL
 * frame script with the same member number. We do not modify original data;
 * apply a strict, audited in-memory correction to the COMPLETE 363-frame map.
 */
(function(root){'use strict';
function correctOriginalBindings177(original,evidence=root.GundamCP177GuardBindingEvidence){
 if(!evidence||evidence.source_script_library!==2||evidence.source_script_member!==30||
  !Array.isArray(evidence.rows)||evidence.rows.length!==3)throw Error('Missing CP70 native library evidence');
 if(!original?.bindings||!original.labels)throw Error('Original CP85 bindings required');
 const copy=JSON.parse(JSON.stringify(original));
 const proof=[];
 for(const row of evidence.rows){
  const slot=Number(row.sprite_slot),fr=Number(row.frame);
  if(![104,105,106].includes(slot)||fr!==89||row.script_library!=='2'||
   row.script_member!=='30'||row.script_name!=='GuardBotScript')throw Error('CP70 witness changed');
  const all=copy.bindings[String(fr)].filter(x=>x.slot===slot);
  if(all.length!==1)throw Error('Unexpected recovered CP85 sprite-binding identity');
  const b=all[0];
  if(b.script_member!==30||b.script_name!=='GuardBotScript'||
   b.sprite_cast_member!==Number(row.sprite_cast_member)||
   b.source_sha256!==evidence.wrong_cp85_hash)throw Error('Historical CP85 collision preconditions changed');
  b.source_sha256=evidence.verified_guard_source_hash;
  b.source_filename='BehaviorScript 30 - GuardBotScript.ls';
  b.source_cast_library=2;
  b.cp177_binding_correction='CP70_AUTHORITATIVE_LIB2_30';
  proof.push({frame:fr,slot,cast_library:2,member:30,source:evidence.authoritative_source_file});
 }
 if(proof.length!==3)throw Error('Original three guard sprite scripts not recovered');
 return {bindings:copy,corrections:proof,authoritative_source:evidence.source_csv,
   originalDCRUnmodified:true,fullScoreUnfiltered:true};
}
root.GundamCP177GuardBindingFix={correctOriginalBindings177};
})(typeof window!=='undefined'?window:globalThis);
