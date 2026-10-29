#!/usr/bin/env python3
"""CP192 audit: verify CP191 immutability, original resources, offline launch,
legacy gameplay fixtures, new diagnostic export, and honest build readiness.
This does not imply Director 7 emulation or a successful Android compilation."""
import concurrent.futures,hashlib,json,os,subprocess,sys,time,zipfile
from pathlib import Path
P=Path(__file__).resolve().parents[1]
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
prior=json.loads((P/'CP191_FILE_MANIFEST.json').read_text())['files']
missing=[rel for rel in prior if not (P/rel).is_file()]
changed=[rel for rel,v in prior.items() if (P/rel).is_file() and sha(P/rel)!=v['sha256']]
expected=['android_studio/app/build.gradle','android_studio/app/src/main/AndroidManifest.xml',
 'android_studio/app/src/main/java/org/finalfade1/wingassault/source/MainActivity.java']
assert not missing,('CP191_BASELINE_MISSING',missing)
assert sorted(changed)==sorted(expected),('UNEXPECTED_CP191_SOURCE_MUTATIONS',changed)
assert sha(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir')=='1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c'
assert sha(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr')=='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'
assert len(list((P/'original_lingo').rglob('*.ls')))==38
assets=P/'android_studio/app/src/main/assets'
html=(assets/'game_cp192.html').read_text()
for target in ['source_encounter_lifecycle_cp191.js','source_game_cp190.js', 'source_game_cp192_ui.js']:
 assert f'<script src="{target}"></script>' in html
for target in ['game_cp191.html','source_game_cp191_ui.js','game_cp190.html','index.html']:
 assert (assets/target).is_file()
apk=P/'android_studio/app/build/outputs/apk/debug/app-debug.apk'
compiled_apk=False
if apk.is_file():
 with zipfile.ZipFile(apk) as z:
  assert z.testzip() is None
  expected_apk_entries={'AndroidManifest.xml','classes.dex','assets/game_cp192.html',
   'assets/source_game_cp192_ui.js'}
  assert expected_apk_entries.issubset(set(z.namelist())), 'APK missing actual compiled Android entries'
 compiled_apk=True
# CP190/191 DOM checks assert their previous Java entry point, and are replaced
# by CP192 DOM assertions. Preserve and run all other JS tests.
js=sorted(x for x in (P/'tests').glob('verify_cp*.js') if x.name not in
 ('verify_cp190_dom.js','verify_cp191_dom.js'))
py=['tests/verify_cp183_source_flash.py','tests/verify_cp183_fail_closed.py',
    'tests/verify_cp192_android_build_config.py']
commands=[['node',str(x.relative_to(P))] for x in js]
commands += [[sys.executable,x] for x in py]
commands += [['node','--check',str(x)] for x in [
 'android_studio/app/src/main/assets/source_game_cp192_ui.js',
 'android_studio/app/src/main/assets/source_game_cp191_ui.js',
 'android_studio/app/src/main/assets/source_encounter_lifecycle_cp191.js']]
commands += [[sys.executable,'android_studio/build192.py']]
def run(cmd):
 try:
  z=subprocess.run(cmd,cwd=P,capture_output=True,text=True,timeout=125,
   env={**os.environ,'PYTHONDONTWRITEBYTECODE':'1'})
  return {'command':' '.join(cmd),'passed':z.returncode==0,'stdout':z.stdout[-450:],'stderr':z.stderr[-850:]}
 except Exception as e: return {'command':' '.join(cmd),'passed':False,'error':repr(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as e:result=list(e.map(run,commands))
for x in result:
 if not x['passed']:print('FAIL',x)
assert all(x['passed'] for x in result), 'CP192 fixture or syntax audit failure'
changed_again=[rel for rel,v in prior.items() if not (P/rel).is_file() or sha(P/rel)!=v['sha256']]
assert sorted(changed_again)==sorted(expected), 'Unexpected baseline mutations after tests'
report={'checkpoint':192,'utc':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),
 'commands_passed':len(result),'commands_run':len(result),
 'cp191_inherited_paths':len(prior),'cp191_identical_paths':len(prior)-len(changed),
 'cp191_intentionally_changed_paths':changed,'original_lingo':38,'score_frames':363,
 'native_android_build_completed':compiled_apk,'on_device_playtest_completed':False,
 'source_gameplay_regressions_passed':True,
 'android_trace_export_integration_mock_test_passed':True,
 'original_director_7_fidelity_verified':False,
 'original_dir_sha256':sha(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir'),
 'original_dcr_sha256':sha(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr'),
 'run_results':result}
(P/'CP192_AUDIT_RESULTS.json').write_text(json.dumps(report,indent=2)+'\n')
print(f"PASS CP192: {len(result)}/{len(result)} checks; CP191 preserved {len(prior)-len(changed)}/{len(prior)} paths; APK {'validated' if compiled_apk else 'not built here'}")
