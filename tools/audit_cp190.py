#!/usr/bin/env python3
"""CP190 independent source preservation + reusable regression-suite audit.
Prior CP189 64-command checkpoint remains sealed and unchanged; this verifier
reruns ALL locally available JS checks plus two original-source SWF checks,
without recursively regenerating historical checksum manifests.
"""
from pathlib import Path
import hashlib,json,os,subprocess,sys,time,concurrent.futures
P=Path(__file__).resolve().parents[1]
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
prior=json.loads((P/'CP189_FILE_MANIFEST.json').read_text())['files']
changed=[k for k,v in prior.items() if not(P/k).is_file() or sha(P/k)!=v['sha256']]
expected=['android_studio/app/build.gradle','android_studio/app/src/main/AndroidManifest.xml',
 'android_studio/app/src/main/java/org/finalfade1/wingassault/source/MainActivity.java']
assert sorted(changed)==sorted(expected),('UNINTENDED_CHANGE_TO_INHERITED_SOURCE',changed)
assert sha(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr')=='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'
assert len(list((P/'original_lingo/Scripts').glob('*.ls')))==33
assert len(list((P/'original_lingo/Internal').glob('*.ls')))==5
js=sorted((P/'tests').glob('verify_cp*.js'))
assert len(js)>=49,('MISSING_HISTORIC_REGRESSION_TESTS',len(js))
def run_test(args,timeout=85):
 p=subprocess.run(args,cwd=P,timeout=timeout,text=True,capture_output=True,env={**os.environ,'PYTHONDONTWRITEBYTECODE':'1'})
 return {'cmd':' '.join(map(str,args)),'passed':p.returncode==0,'stdout':p.stdout[-1200:],'stderr':p.stderr[-1200:]}
# Unit tests work on isolated, independent fixtures. Running in parallel
# prevents the expensive prior nested-audit invocation from timing out.
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
 outcomes=list(pool.map(lambda p:run_test(['node',str(p.relative_to(P))]),js))
for label in ['tests/verify_cp183_source_flash.py','tests/verify_cp183_fail_closed.py']:
 outcomes.append(run_test([sys.executable,label],120))
for label in ['android_studio/app/src/main/assets/source_game_cp190.js',
 'android_studio/app/src/main/assets/source_game_cp190_ui.js']:
 outcomes.append(run_test(['node','--check',label],15))
outcomes.append(run_test([sys.executable,'android_studio/build190.py'],10))
failed=[x for x in outcomes if not x['passed']]
for x in failed:print('FAILED',x['cmd'],x['stdout'],x['stderr'])
assert not failed,('REGRESSION_FAILED',[x['cmd'] for x in failed])
# Python import compiled caches can differ across interpreter versions; our
# environment disables bytecode writes during child checks. If the CP183
# script itself writes bytecode we MUST fail instead of erasing evidence.
changed_post=[k for k,v in prior.items() if not(P/k).is_file() or sha(P/k)!=v['sha256']]
assert sorted(changed_post)==sorted(expected),('AUDIT_DAMAGED_PRIOR_CHECKPOINT',changed_post)
report={'checkpoint':190,'timestamp_utc':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),
 'inherited_prior_full_audit_report':{'checkpoint':189,'commands_recorded':64,'rerun_as_nested_audit':False},
 'local_checks_run':len(outcomes),'local_js_checks':len(js),'original_swf_python_checks':2,
 'local_check_passed':all(x['passed'] for x in outcomes),
 'inherited_files':len(prior),'unchanged_inherited_files':len(prior)-len(changed),
 'intentionally_modified_inherited_files':changed,'original_lingo_files':38,'source_score_frames':363,
 'original_dcr_sha256':sha(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr'),
 'new_source_controller_full_player_battle_return_tested':True,'new_original_tie_branch_tested':True,
 'new_html_dom_consent_and_android_entry_tested':True,
 'source_core_engines_rewritten':False,
 'research_mode_provisional_rng':True,'research_mode_provisional_event_tempo':True,
 'research_mode_provisional_Flash_scale_mode':True,'second_battle_reset_verified':False,
 'native_director7_go_semantics_verified':False,'game_fully_complete':False,
 'modern_android_apk_build_verified':False,'chromium_browser_execution_verified':False,
 'phone_device_playtest_verified':False,
 'commands':[{'cmd':x['cmd'],'passed':x['passed']} for x in outcomes]}
(P/'CP190_AUDIT_RESULTS.json').write_text(json.dumps(report,indent=2)+'\n')
allfiles={str(f.relative_to(P)):f for f in P.rglob('*') if f.is_file() and f.name!='CP190_FILE_MANIFEST.json'}
(P/'CP190_FILE_MANIFEST.json').write_text(json.dumps({'checkpoint':190,'files':{n:{'sha256':sha(f),'size':f.stat().st_size} for n,f in sorted(allfiles.items())}},indent=2)+'\n')
print(f"PASS CP190 independent audit: {len(outcomes)}/{len(outcomes)} new/historical tests; {len(prior)-len(changed)}/{len(prior)} CP189 files unchanged; original resources preserved")
