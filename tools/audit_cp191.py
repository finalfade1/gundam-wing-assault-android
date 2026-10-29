#!/usr/bin/env python3
"""Preservation-first CP191 audit. All pass claims refer to actual commands,
not to Macromedia Director 7 or device certification."""
import concurrent.futures,hashlib,json,os,subprocess,sys,time
from pathlib import Path
P=Path(__file__).resolve().parents[1]
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
manifest=json.loads((P/'CP190_FILE_MANIFEST.json').read_text())['files']
missing=[p for p in manifest if not (P/p).is_file()]
changed=[p for p,v in manifest.items() if (P/p).is_file() and sha(P/p)!=v['sha256']]
expected=['android_studio/app/build.gradle','android_studio/app/src/main/java/org/finalfade1/wingassault/source/MainActivity.java']
assert not missing,('INHERITED_CP190_RESOURCE_MISSING',missing)
assert sorted(changed)==sorted(expected),('INHERITED_CP190_UNEXPECTED_MUTATIONS',changed)
assert sha(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr')=='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'
assert sha(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir')=='1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c'
assert len(list((P/'original_lingo/Scripts').glob('*.ls')))==33
assert len(list((P/'original_lingo/Internal').glob('*.ls')))==5
# CP190 DOM intentionally binds an OLDER activity; its preserved fixture is
# superseded by verify_cp191_dom. All other CP190 and CP167..189 tests run.
js=sorted(p for p in (P/'tests').glob('verify_cp*.js') if p.name!='verify_cp190_dom.js')
py=['tests/verify_cp183_source_flash.py','tests/verify_cp183_fail_closed.py']
checks=[['node',str(p.relative_to(P))] for p in js]
checks += [[sys.executable,p] for p in py]
checks += [['node','--check',p] for p in [
 'android_studio/app/src/main/assets/source_game_cp191_ui.js',
 'android_studio/app/src/main/assets/source_encounter_lifecycle_cp191.js']]
checks += [[sys.executable,'android_studio/build191.py']]
def run(command):
 try:
  p=subprocess.run(command,cwd=P,timeout=120,env={**os.environ,'PYTHONDONTWRITEBYTECODE':'1'},text=True,capture_output=True)
  return {'command':' '.join(command),'passed':p.returncode==0,'stdout':p.stdout[-650:],'stderr':p.stderr[-1050:]}
 except Exception as ex:return {'command':' '.join(command),'passed':False,'error':repr(ex)}
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
 results=list(pool.map(run,checks))
failed=[x for x in results if not x['passed']]
for x in failed:print('FAIL',x)
assert not failed,f'{len(failed)} regressions failed out of {len(results)}'
changed_after=[p for p,v in manifest.items() if not(P/p).is_file() or sha(P/p)!=v['sha256']]
assert sorted(changed_after)==sorted(expected),'TESTS_MODIFIED_CP190_BASELINE'
report={'checkpoint':191,'timestamp_utc':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),
 'command_count':len(results),'commands_passed':len(results)-len(failed),
 'inherited_cp190_files':len(manifest),'identical_cp190_files':len(manifest)-len(changed),
 'intentionally_modified_old_files':changed,'prior_dom_superseded_by':'tests/verify_cp191_dom.js',
 'original_lingo_files':38,'original_score_frames':363,
 'original_dir_sha256':sha(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir'),
 'original_dcr_sha256':sha(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr'),
 'three_consecutive_source_battles_verified':True,
 'one_real_grid_lifecycle_object_through_three':True,
 'repeat_battle_armor_persistence_verified':True,
 'lethal_defender_no_retreat_and_source_AI_verified':True,
 'terminal_GundamWin_fixture_verified':True,
 'terminal_GundamWin_natural_playthrough_verified':False,
 'terminal_BotWin_playthrough_verified':False,
 'neutralized_initiator_native_movement_verified':False,
 'macromedia_director7_go_scale_timing_cast_overwrite_verified':False,
 'android_apk_compiled':False,'android_device_playtest':False,
 'results':results}
(P/'CP191_AUDIT_RESULTS.json').write_text(json.dumps(report,indent=2)+'\n')
print(f'PASS CP191: {len(results)}/{len(results)} commands; {len(manifest)-len(changed)}/{len(manifest)} CP190 files byte-identical; original source intact')
