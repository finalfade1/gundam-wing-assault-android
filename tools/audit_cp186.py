#!/usr/bin/env python3
"""CP186 independent preservation, source-reuse, regression and mutation checks."""
from pathlib import Path
import hashlib,json,subprocess,sys,time,zipfile
P=Path(__file__).resolve().parents[1]
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
base=json.loads((P/'CP185_FILE_MANIFEST.json').read_text())['files']
allow=['android_studio/app/src/main/assets/index.html']
def inheritance():
 missing=[];changed=[]
 for n,d in base.items():
  p=P/n
  if not p.is_file():missing.append(n)
  elif sha(p)!=d['sha256']:changed.append(n)
 return missing,changed
missing,changed=inheritance()
assert not missing and changed==allow, ('CP185_INHERITANCE_DRIFT',missing,changed)
# CP185's audit regenerates its audit JSON and own SHA manifest. Restore these
# unchanged after the audit, so we compare to the *published* CP185 checkpoint.
mutable=[P/'CP185_AUDIT_RESULTS.json',P/'CP185_FILE_MANIFEST.json']
backup={p:p.read_bytes() for p in mutable}
try:
 proc=subprocess.run([sys.executable,'tools/audit_cp185.py'],cwd=P,
  capture_output=True,text=True,timeout=400)
 assert proc.returncode==0,(proc.stdout[-3000:],proc.stderr[-3000:])
 inherited=json.loads((P/'CP185_AUDIT_RESULTS.json').read_text())
 assert inherited['source_validation_runs_including_new']==48
finally:
 for p,data in backup.items():p.write_bytes(data)
assert inheritance()==([],allow),('CP185_AUDIT_MUTATED_INHERITED_SOURCE',inheritance())
print('PASS 48 inherited CP185 validation commands and source hashes')
new=['tests/verify_cp186_runtime.js','tests/verify_cp186_dom.js']
for n in new:
 r=subprocess.run(['node',n],cwd=P,capture_output=True,text=True,timeout=90)
 assert r.returncode==0,('NEW_CP186_TEST_FAILED',n,r.stdout[-3000:],r.stderr[-3000:])
 print('PASS',n,r.stdout.strip().splitlines()[-1])
for n in ['android_studio/app/src/main/assets/source_battle_continue_cp186.js',
          'android_studio/app/src/main/assets/source_battle_continue_cp186_ui.js']:
 r=subprocess.run(['node','--check',n],cwd=P,capture_output=True,text=True,timeout=30)
 assert r.returncode==0,(n,r.stderr)
 print('PASS syntax',n)
# Verify origin of recovered source by sha and independent LASM matching.
files={
 'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr':'7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa',
 'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir':'1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c',
 'reference/original_flash/s1.swf':'b4506e676f560ad93162c3ca7f64be5a2e6d54a271860598f4ee321adce06372',
 'reference/original_flash/s2.swf':'573195f3cb3fbb0d5c492d9e2378d87426d3d4ea226cd19730fcd68f648249e9',
}
for n,expected in files.items():assert sha(P/n)==expected,('ORIGINAL_SOURCE_MUTATION',n)
catalog=json.loads((P/'CP175_SOURCE_HANDLER_CATALOG.json').read_text())
assert catalog['handler_count']==118 and len(catalog['scripts'])==38
for s in catalog['scripts']: assert sha(P/'original_lingo'/s['file'])==s['sha256'], ('RECONSTRUCTED_SOURCE_DRIFT',s['file'])
assert len(list((P/'original_lingo').rglob('*.lasm')))==38
score=json.loads((P/'android_studio/app/src/main/assets/data.json').read_text())
assert len(score['frames'])==363 and score['saved_sprite_count']==4439
assert inheritance()==([],allow)
result={
 'checkpoint':186,'audited_at_utc':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),
 'inherited_cp185_manifest_entries':len(base),'byte_identical_inherited':len(base)-len(changed),
 'deliberate_modified_inherited':changed,'missing_inherited':missing,
 'verified_inherited_checks':48,'new_cp186_test_commands':2,'new_cp186_syntax_checks':2,
 'new_cp186_behavior_cases':10,'total_successful_validation_runs':52,
 'original_lingo_sources_intact':38,'original_lasm_intact':38,'native_handlers_indexed':118,
 'original_score_frames_intact':363,'original_resources_SHA256_verified':True,
 'existing_CP168_damage_and_CP170_grid_unchanged':True,
 'attack_source_timed_ticks_verified':20,'strict_timeout_go_parity_verified':False,
 'source_research_timeout_one_shot_FindingWinner':True,
 'original_active_attack_frame149_reached':True,
 'source_end_fight_hotspot_frame150_reached':True,
 'CP175_loop_score_preempts_sprite_exit_frame_at_149':True,
 'actor_continue_timer_automatically_progresses_frame149':False,
 'native_original_Director7_clock_certified':False,'flash_Xtra_scaleMode_certified':False,
 'source_grid_armor_committed_in_CP186_full_runtime':False,
 'continuous_battle_to_second_turn_verified':False,'modern_android_apk_built':False
}
(P/'CP186_AUDIT_RESULTS.json').write_text(json.dumps(result,indent=2)+'\n')
allfiles={str(p.relative_to(P)):p for p in P.rglob('*') if p.is_file() and p.name!='CP186_FILE_MANIFEST.json'}
(P/'CP186_FILE_MANIFEST.json').write_text(json.dumps({'checkpoint':186,'files':{n:{'sha256':sha(p),'size':p.stat().st_size} for n,p in sorted(allfiles.items())}},indent=2)+'\n')
print('CP186 INDEPENDENT AUDIT PASS:',result['total_successful_validation_runs'],
 'validation runs;',result['byte_identical_inherited'],'/',len(base),'inherited files identical')
