#!/usr/bin/env python3
"""Checkpoint 180: non-mutating preservation audit + all inherited regressions."""
import hashlib,json,pathlib,subprocess,time,shutil,zipfile
P=pathlib.Path(__file__).resolve().parents[1]
sha=lambda x:hashlib.sha256(x.read_bytes()).hexdigest()
old=json.loads((P/'CP179_FILE_MANIFEST.json').read_text())['files']
missing=[];changed=[]
for name,item in old.items():
 p=P/name
 if not p.is_file():missing.append(name)
 elif sha(p)!=item['sha256']:
  changed.append(name)
assert missing==[],('Missing inherited files',missing)
assert changed==['android_studio/app/src/main/assets/index.html'],('Changed inherited files',changed)
assert len(old)>=700,len(old)
assert sha(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr')=='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'
original=list((P/'original_lingo/Scripts').glob('*.ls'))+list((P/'original_lingo/Internal').glob('*.ls'))
assert len(original)==38,len(original)
assert len(list(P.glob('original_lingo/**/*.lasm')))==38
score=(P/'android_studio/app/src/main/assets/data.js').read_text()
assert 'SOURCE_84' in score
assert len(json.loads((P/'CP175_SOURCE_HANDLER_CATALOG.json').read_text())['scripts'])==38
assert len(json.loads((P/'CP179_FILE_MANIFEST.json').read_text())['files'])==len(old)
js=['tests/verify_cp179_source_turn.js','tests/verify_cp179_dom.js']
prior=[f'tests/verify_cp{i}.js' for i in range(167,175)]+[
 'tests/verify_cp175_runtime.js','tests/verify_cp176_live_bridge.js','tests/verify_cp177_startup.js',
 'tests/verify_cp177_dom.js','tests/verify_cp178_battlefield.js','tests/verify_cp178_dom.js',
 'tests/verify_cp171_dom.js','tests/verify_cp172_dom.js','tests/verify_cp173_dom.js',
 'tests/verify_cp174_dom.js','historical_reference/v821/smoke_v821.cjs']
new=['tests/verify_cp180_guard_reentrancy.js','tests/verify_cp180_native_collision_bridge.js','tests/verify_cp180_dom.js']
commands=[]
for name in prior+js+new:
 r=subprocess.run(['node',name],cwd=P,text=True,capture_output=True,timeout=80)
 assert r.returncode==0,(name,r.stdout[-1400:],r.stderr[-2500:])
 commands.append({'command':'node '+name,'status':'PASS','last_line':r.stdout.strip().splitlines()[-1]})
assert len(commands)==24
for name in ['director_guard_reentrancy_cp180.js','director_guard_reentrancy_cp180_ui.js']:
 r=subprocess.run(['node','--check',str(P/'android_studio/app/src/main/assets'/name)],capture_output=True,text=True)
 assert r.returncode==0,(name,r.stderr)
html=(P/'android_studio/app/src/main/assets/index.html').read_text()
assert html.count('src="director_guard_reentrancy_cp180.js"')==1
assert html.count('src="director_guard_reentrancy_cp180_ui.js"')==1
assert html.index('src="director_battlefield_cp179.js"')<html.index('src="director_guard_reentrancy_cp180.js"')
probes={name:shutil.which(name) for name in ['java','javac','gradle','adb','aapt2','apksigner','zipalign']}
allfiles={str(p.relative_to(P)):p for p in P.rglob('*') if p.is_file() and p.name!='CP180_FILE_MANIFEST.json'}
added=sorted(set(allfiles)-set(old)-{'CP179_FILE_MANIFEST.json'})
report={'checkpoint':180,'time_utc':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),
 'inherited_CP179_files_manifests':len(old),'byte_identical_CP179_files':len(old)-len(changed),
 'intentional_original_file_change':changed,'lost_original_file_count':len(missing),
 'script_source_count':38,'original_score_frames':363,'original_handler_declarations':118,
 'commands_passed':len(commands),'executed_regressions':commands,
 'returnGuards_source_double_call_executed':True,'returnGuards_native_director7_trace_verified':False,
 'guard_home_matrix_source_tests':3,'source_CP86_collision_to_CP170_encounter_opened_once':True,
 'exact_native_collision_test_actor_pair':[93,99],
 'collision_second_go_block':'MULTIPLE_CONTROL_TRANSFER_IN_ONE_EVENT',
 'complete_original_battle_played':False,'original_stage_bitmaps_rendered':False,
 'modern_android_tools':probes,'new_signed_apk_created':False,'physical_android_tested':False,
 'readme':'README_CP180.md', 'new_files':added}
(P/'CP180_AUDIT_RESULTS.json').write_text(json.dumps(report,indent=2)+'\n')
print('CP180_AUDIT_PASS',len(commands),'total regression commands;',len(old)-1,'of',len(old),'inherited hashes unchanged; original assets verified')
