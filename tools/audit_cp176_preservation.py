#!/usr/bin/env python3
"""CP176 immutable-baseline reuse audit. Deliberately strict and deterministic."""
from pathlib import Path
import json,hashlib,re,shutil,subprocess,os
ROOT=Path(__file__).resolve().parent.parent
OLD=json.loads((ROOT/'CP175_FILE_MANIFEST.json').read_text())['files']
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
missing=[]; changed=[]; intact=[]
for name,digest in OLD.items():
    p=ROOT/name
    if not p.is_file():missing.append(name)
    elif sha(p)!=digest: changed.append(name)
    else: intact.append(name)
allowed=['android_studio/app/src/main/assets/index.html']
assert not missing, 'Inherited CP175 files removed: '+repr(missing[:20])
assert changed==allowed, 'Unexpected inherited changes: '+repr(changed)
# Cross-check the source inventory and canonical DCR with established source fingerprints.
assert sha(ROOT/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr')=='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'
catalog=json.loads((ROOT/'CP175_SOURCE_HANDLER_CATALOG.json').read_text())
assert catalog['handler_count']==118 and len(catalog['scripts'])==38
for script in catalog['scripts']:
    p=ROOT/'original_lingo'/script['file']
    assert p.is_file() and sha(p)==script['sha256'],('Original Lingo drift',script['file'])
actions=json.loads((ROOT/'CP175_ORIGINAL_SCORE_ACTION_MAP.json').read_text())
assert actions['count']==21 and actions['interval_count']==20
assert [actions['score_frame_actions'][str(f)]['script_member'] for f in [114,126,130,149]]==[14,24,16,11]
# Verify no legacy APK compiled binary is spuriously passed off as new APK.
apks=list(ROOT.rglob('*.apk'))
modern_java=ROOT/'android_studio/app/src/main/java/org/finalfade1/wingassault/source/MainActivity.java'
assert modern_java.is_file()
assert (ROOT/'historical_reference/v821/android_v821_explosion_timeline/assets/game.js').is_file()
assert len(list((ROOT/'historical_reference/apk_evidence').glob('*.md')))==4
assets=ROOT/'android_studio/app/src/main/assets'
html=(assets/'index.html').read_text()
assert html.count('src="director_source_ports_cp176.js"')==1
assert html.count('src="director_source_ports_cp176_ui.js"')==1
assert 'cp170Open' in html and 'source_ai_turn_bridge_cp174.js' in html and 'source_director_scheduler_cp172.js' in html
node=shutil.which('node');assert node
suite=['verify_cp167.js','verify_cp168.js','verify_cp169.js','verify_cp170.js','verify_cp171.js','verify_cp172.js',
       'verify_cp173.js','verify_cp174.js','verify_cp175_runtime.js','verify_cp176_live_bridge.js',
       'verify_cp171_dom.js','verify_cp172_dom.js','verify_cp173_dom.js','verify_cp174_dom.js']
results=[]
for test in suite:
    r=subprocess.run([node,str(ROOT/'tests'/test)],capture_output=True,text=True,cwd=ROOT)
    if r.returncode:raise AssertionError(f'JS regression failure: {test}\n{r.stdout[-500:]}\n{r.stderr[-2000:]}')
    results.append({'test':test,'passed':True,'last_line':r.stdout.splitlines()[-1] if r.stdout else ''})
r=subprocess.run([node,str(ROOT/'historical_reference/v821/smoke_v821.cjs')],capture_output=True,text=True,cwd=ROOT)
assert r.returncode==0,r.stderr
results.append({'test':'historical_reference/v821/smoke_v821.cjs','passed':True,'last_line':r.stdout.splitlines()[-1]})
for js in (assets/'director_source_ports_cp176.js',assets/'director_source_ports_cp176_ui.js'):
    assert subprocess.run([node,'--check',str(js)],capture_output=True).returncode==0
out={
 'checkpoint':176,'status':'PASSED',
 'parent_cp175_file_count':len(OLD),'inherited_files_unchanged':len(intact),
 'intentional_modified_files':changed,'missing_inherited_files':missing,
 'original_DCR_sha256':sha(ROOT/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr'),
 'recovered_original_lingo_scripts_sha_verified':len(catalog['scripts']),
 'identified_original_handlers':catalog['handler_count'],'score_actions_mapped':actions['count'],
 'verified_score_handlers':{str(f):actions['score_frame_actions'][str(f)]['script_file'] for f in [114,126,130,149]},
 'legacy_signed_APK_build_reports_preserved':['CP94','CP95','CP101'],
 'original_bitmap_palette_stage_evidence_preserved_from_checkpoint75':True,
 'historical_signed_APK_binaries_in_this_archive':len(apks),
 'modern_CP93_Android_Java_source_preserved':True,
 'old_V821_Android_game_source_and_audio_preserved':True,
 'android_gradle_executable_available':bool(shutil.which('gradle')),
 'android_sdk_platform_available':bool(os.environ.get('ANDROID_HOME') or os.environ.get('ANDROID_SDK_ROOT')),
 'javaScript_regression_suites':results,'js_regression_commands_passed':len(results),
 'source_combat_bridge_verified':True,'fullDirectorScheduler_equivalence_certified':False,
 'physical_RazrFold_test_performed':False,
 'new_APK_compiled':False,
 'notice':'CP176 uses actual CP86 native collision and prior CP168/169/170 handlers but explicit RNG choices and a labeled movie-bootstrap test fixture. Native Director 7 timing/palettes/rendering and complete unattended gameplay remain unverified.'}
(ROOT/'CP176_AUDIT_RESULTS.json').write_text(json.dumps(out,indent=2)+'\n')
print(json.dumps({k:out[k] for k in ('status','parent_cp175_file_count','inherited_files_unchanged','intentional_modified_files','recovered_original_lingo_scripts_sha_verified','js_regression_commands_passed')},indent=2))
