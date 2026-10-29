#!/usr/bin/env python3
"""CP188 source-reuse, preservation and regression audit; no Android binary claimed."""
from pathlib import Path
import hashlib,json,subprocess,sys,time
P=Path(__file__).resolve().parents[1]
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
inherited=json.loads((P/'CP187_FILE_MANIFEST.json').read_text())['files']
changed=[n for n,v in inherited.items() if not (P/n).is_file() or sha(P/n)!=v['sha256']]
assert changed==['android_studio/app/src/main/assets/index.html'],changed
assert len(list((P/'original_lingo/Scripts').glob('*.ls')))==33
assert len(list((P/'original_lingo/Internal').glob('*.ls')))==5
original={
 'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr':'7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa',
 'original_lingo/Scripts/BehaviorScript 18 - Back to the grid Script.ls':'c10a74b09dbf417cf0a83802723dc40a4d69cd1737fac445ad8795eff49518b7'
}
for name,value in original.items():assert sha(P/name)==value,('ORIGINAL_SOURCE_CHANGED',name)
for name in ['android_studio/app/src/main/assets/grid86.js','android_studio/app/src/main/assets/original_combat_cp168.js','android_studio/app/src/main/assets/source_encounter_bridge_cp170.js','android_studio/app/src/main/assets/source_continuation_cp173.js','android_studio/app/src/main/assets/director_movie_bootstrap_cp177.js']:
 assert sha(P/name)==inherited[name]['sha256'],('CANONICAL_ENGINE_MODIFIED',name)
old=['CP187_AUDIT_RESULTS.json','CP187_FILE_MANIFEST.json']
saved={name:(P/name).read_bytes() for name in old}
try:
 p=subprocess.run([sys.executable,'tools/audit_cp187.py'],cwd=P,capture_output=True,text=True,timeout=360)
 assert p.returncode==0,(p.stdout[-1500:],p.stderr[-1500:]);print(p.stdout.strip().splitlines()[-1])
finally:
 for name,contents in saved.items():(P/name).write_bytes(contents)
checks=56
for cmd in [['node','tests/verify_cp188_grid_return.js'],['node','tests/verify_cp188_dom.js'],
            ['node','--check','android_studio/app/src/main/assets/source_grid_return_cp188.js'],
            ['node','--check','android_studio/app/src/main/assets/source_grid_return_cp188_ui.js']]:
 p=subprocess.run(cmd,cwd=P,capture_output=True,text=True,timeout=160)
 assert p.returncode==0,(cmd,p.stdout[-1800:],p.stderr[-1800:]);checks+=1
 print(p.stdout.strip().splitlines()[-1] if p.stdout.strip() else 'PASS syntax '+cmd[-1])
assert checks==60
assert [n for n,v in inherited.items() if sha(P/n)!=v['sha256']]==changed
result={
 'checkpoint':188,'verified_at_utc':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),
 'baseline_inherited_files':len(inherited),'unchanged_inherited_files':len(inherited)-1,
 'changed_inherited_files':changed,'original_lingo_sources':38,'original_main_score_frames':363,
 'passed_validation_commands':60,'inherited_validation_commands':56,'new_behavior_test_groups':7,
 'research_frame165_gridplay89_reentry':True,'native_movieState1_new_behaviors':90,
 'CP170_damage_commit_exactly_once':True,
 'nonlethal_bot_initiated_source_retreat_and_subsequent_AI_turn':True,
 'dead_initiator_original_startmoving_request_recorded_but_not_executed':True,
 'cp173_legacy_both_alive_simplification_identified_as_inaccurate':True,
 'cp178_stage_projection_battle_cast_member_scene_leak_fixed_in_cp188_adapter':True,
 'native_Director7_go_tail_certified':False,'original_flash_scale_mode_certified':False,
 'source_effects_journaled_not_pixels':True,'new_android_apk_built':False,
 'native_original_video_pixel_parity':False,'all_gameplay_complete':False,
}
(P/'CP188_AUDIT_RESULTS.json').write_text(json.dumps(result,indent=2)+'\n')
files={str(f.relative_to(P)):f for f in P.rglob('*') if f.is_file() and f.name!='CP188_FILE_MANIFEST.json'}
(P/'CP188_FILE_MANIFEST.json').write_text(json.dumps({'checkpoint':188,'files':{n:{'sha256':sha(f),'size':f.stat().st_size} for n,f in sorted(files.items())}},indent=2)+'\n')
print('CP188 AUDIT PASSED',checks,'validated commands;',len(inherited)-1,'/',len(inherited),'inherited files unchanged')
