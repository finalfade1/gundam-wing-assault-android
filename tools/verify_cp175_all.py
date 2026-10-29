#!/usr/bin/env python3
"""Reconcile exact CP174 baseline, true original-source bytes, CP175 files/tests."""
from pathlib import Path
import hashlib,subprocess,json,sys,zipfile,re,shutil
p=Path(__file__).resolve().parents[1]
base=Path('/mnt/data/Gundam_Wing_CP174_AI_Turn_Bridge')
if not base.exists():raise SystemExit('Missing CP174 original baseline for byte identity verification')
def h(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def walk(d):return {str(f.relative_to(d)):h(f) for f in d.rglob('*') if f.is_file()}
# CP174's test runner rewrites a report's elapsed seconds; always preserve the
# exact baseline report when auditing the full inherited source.
report='CP174_REGRESSION_AUDIT.json'
shutil.copy2(base/report,p/report)
old=walk(base);new=walk(p)
missing=sorted(set(old)-set(new));changed=sorted(x for x in old if x in new and old[x]!=new[x]);created=sorted(set(new)-set(old))
assert not missing,missing
assert changed==['android_studio/app/src/main/assets/index.html'],changed
assert len([x for x in new if x.startswith('original_lingo/')])==76
DCR='reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr'
assert new[DCR]=='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'
for x in old:
 if x.startswith(('original_lingo/','android_studio/app/src/main/assets/assets/','historical_reference/')):assert old[x]==new[x],x
source=json.loads((p/'CP175_SOURCE_HANDLER_CATALOG.json').read_text())
assert len(source['scripts'])==38 and source['handler_count']==118
for s in source['scripts']:
 assert h(p/'original_lingo'/s['file'])==s['sha256']
evidence=json.loads((p/'CP175_SCUMMVM_FRAME_TRACE_EVIDENCE.json').read_text())
assert evidence['activeExitFrame']==[114,126,130,149]
scoreActions=json.loads((p/'CP175_ORIGINAL_SCORE_ACTION_MAP.json').read_text())
assert scoreActions['count']==21 and scoreActions['interval_count']==20
assert [scoreActions['score_frame_actions'][str(n)]['script_member'] for n in [114,126,130,149]]==[14,24,16,11]
behaviors=json.loads((p/'android_studio/app/src/main/assets/behavior85.json').read_text())
assert behaviors['binding_count']==409
assert set(['weaponselect','gridplay']).issubset(behaviors['labels'])
js_test=subprocess.run(['node',str(p/'tests/verify_cp175_runtime.js')],capture_output=True,text=True)
assert js_test.returncode==0,js_test.stderr
inherited=subprocess.run([sys.executable,str(p/'tools/run_cp174_audit.py')],cwd=p,capture_output=True,text=True)
assert inherited.returncode==0,inherited.stderr+inherited.stdout
shutil.copy2(base/report,p/report)
result={
 'checkpoint':175,'status':'PASS_SOURCE_AND_TEST_AUDIT_NOT_FULL_DIRECTOR',
 'cp174_files_preserved':len(old),'cp174_files_byte_identical':len(old)-len(changed),
 'cp174_files_changed':changed,'cp174_files_missing':missing,
 'cp175_new_files':created,
 'original_dcr_sha256':new[DCR],
 'recovered_scripts_verified':len(source['scripts']),
 'recovered_handlers_verified':source['handler_count'],
 'original_authored_behavior_records':behaviors['binding_count'],
 'original_score_frames':363,
 'original_frame_script_sources_mapped':True,
 'source_score_script_intervals':scoreActions['interval_count'],
 'source_score_action_frames':scoreActions['count'],
 'original_frame_execution_order_fully_certified':False,
 'observed_score_exitframe_ScummVM':evidence['activeExitFrame'],
 'compiled_native_android_apk':False,
 'native_Adobe_Director7_playback_parity':False,
 'cp175_test':json.loads(js_test.stdout.strip()),
 'cp174_legacy_tests_passed':sum(1 for l in inherited.stdout.splitlines() if l.startswith('PASS '))}
(p/'CP175_AUDIT_RESULTS.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps({k:v for k,v in result.items() if k not in ['cp175_new_files']},indent=2))
