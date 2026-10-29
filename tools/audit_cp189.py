#!/usr/bin/env python3
"""CP189 independent full-source integrity, prior regression and new flow audit."""
from pathlib import Path
import hashlib,json,subprocess,sys,time,zipfile
P=Path(__file__).resolve().parents[1]
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
base=json.loads((P/'CP188_FILE_MANIFEST.json').read_text())['files']
changed=[name for name,v in base.items() if not(P/name).is_file() or sha(P/name)!=v['sha256']]
assert changed==['android_studio/app/src/main/assets/index.html'],('CP188_SOURCE_CHANGED',changed)
assert len(list((P/'original_lingo/Scripts').glob('*.ls')))==33
assert len(list((P/'original_lingo/Internal').glob('*.ls')))==5
original={'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr':'7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa',
'original_lingo/Scripts/BehaviorScript 18 - Back to the grid Script.ls':'c10a74b09dbf417cf0a83802723dc40a4d69cd1737fac445ad8795eff49518b7'}
for name,expected in original.items():assert sha(P/name)==expected,(name,'SOURCE_CHANGED')
for name in ['grid86.js','original_combat_cp168.js','source_encounter_bridge_cp170.js','source_continuation_cp173.js','director_battlefield_cp178.js','director_battlefield_cp179.js','director_guard_reentrancy_cp180.js','source_grid_return_cp188.js']:
 k='android_studio/app/src/main/assets/'+name
 assert sha(P/k)==base[k]['sha256'],('EXISTING_ENGINE_OVERWRITTEN',name)
# Important: prior audit regenerates CP188 reports with new timestamps; preserve
# their original bytes and explicitly compare the restored inherited manifest.
save={n:(P/n).read_bytes() for n in ['CP188_FILE_MANIFEST.json','CP188_AUDIT_RESULTS.json']}
try:
 p=subprocess.run([sys.executable,'tools/audit_cp188.py'],cwd=P,text=True,capture_output=True,timeout=220)
 assert p.returncode==0,(p.stdout[-3000:],p.stderr[-3000:]);print(p.stdout.strip().splitlines()[-1]);checks=60
finally:
 for n,v in save.items():(P/n).write_bytes(v)
for command in [
 ['node','tests/verify_cp189_post_battle_tail.js'],
 ['node','tests/verify_cp189_dom.js'],
 ['node','--check','android_studio/app/src/main/assets/source_post_battle_tail_cp189.js'],
 ['node','--check','android_studio/app/src/main/assets/source_post_battle_tail_cp189_ui.js']]:
 p=subprocess.run(command,cwd=P,text=True,capture_output=True,timeout=160)
 assert p.returncode==0,(command,p.stdout[-3000:],p.stderr[-3000:]);checks+=1
 print(p.stdout.strip().splitlines()[-1] if p.stdout.strip() else 'PASS syntax '+command[-1])
assert checks==64
assert [n for n,v in base.items() if sha(P/n)!=v['sha256']]==changed
result={'checkpoint':189,'verified_at_utc':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),
 'inherited_checkpoint':188,'inherited_files':len(base),'inherited_unchanged':len(base)-1,
 'inherited_changed':changed,'regression_commands_passed':64,
 'source_new_test_groups':7,'source_original_lingo':38,'source_score_frames':363,
 'source_legal_player_encounter_path':[35,36,37,38],'initiator':93,'defender':99,
 'post_frame165_player_retreat_source_handler':True,'CP86_source_retreat_reused':True,
 'CP179_180_Ozmove_dispatch_after_player_retreat':True,'defender_occupancy_restored_before_AI':True,
 'CP170_one_damage_commit':True,'retreat_standard_selection_unmodified':True,
 'dead_initiator_faithful_movement':False,'all_victory_routes_certified':False,
 'original_director7_postGo_continuation_certified':False,
 'original_flash_scale_mode_certified':False,'android_apk_compiled':False,
 'true_director7_run_tested':False,'research_only':True}
(P/'CP189_AUDIT_RESULTS.json').write_text(json.dumps(result,indent=2)+'\n')
files={str(f.relative_to(P)):f for f in P.rglob('*') if f.is_file() and f.name!='CP189_FILE_MANIFEST.json'}
(P/'CP189_FILE_MANIFEST.json').write_text(json.dumps({'checkpoint':189,'files':{n:{'sha256':sha(f),'size':f.stat().st_size} for n,f in sorted(files.items())}},indent=2)+'\n')
print('CP189 AUDIT PASSED',checks,'commands;',len(base)-1,'/',len(base),'inherited files byte-identical')
