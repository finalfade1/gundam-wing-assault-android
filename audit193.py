import pathlib,subprocess,hashlib,json,concurrent.futures,time,sys,zipfile
P=pathlib.Path(__file__).resolve().parent
assets=P/'android_studio/app/src/main/assets'
sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
old=json.loads((P/'CP192_FILE_MANIFEST.json').read_text())['files']
changed=[n for n,v in old.items() if not(P/n).is_file() or sha(P/n)!=(v if isinstance(v,str) else v['sha256'])]
expected=['android_studio/app/build.gradle','android_studio/app/src/main/java/org/finalfade1/wingassault/source/MainActivity.java']
assert sorted(changed)==sorted(expected+['tools/__pycache__/render_original_flash.cpython-313.pyc']),(changed,expected)
# CP192 manifest incorrectly listed this build-cache bytecode, absent from supplied ZIP.
# Not source code and not a required production resource.
assert sha(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir')=='1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c'
assert sha(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr')=='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'
assert len(list((P/'original_lingo').rglob('*.ls')))==38
assert len(list((assets/'legacy_color_cp193').glob('m*.png')))==50
# JavaScript regression tests which don't hardcode older launch activity.
js=sorted(f for f in (P/'tests').glob('verify_cp*.js') if f.name not in ('verify_cp190_dom.js','verify_cp191_dom.js','verify_cp192_dom.js'))
js += [P/'tests'/'verify_cp193_presentation.js',P/'tests'/'verify_cp193_audio.js',P/'tests'/'verify_cp193_dom.js']
js=list(dict.fromkeys(js))
commands=[['node',str(f.relative_to(P))] for f in js]
commands += [[sys.executable,f'tests/{f}'] for f in ['verify_cp183_source_flash.py','verify_cp183_fail_closed.py']]
commands += [['node','--check',str(f.relative_to(P))] for f in assets.glob('source_*cp193*.js')]
# Temporary smoke sequences run on unchanged live source game foundation.
def run(cmd):
 try:
  r=subprocess.run(cmd,cwd=P,timeout=100,capture_output=True,text=True)
  return {'command':' '.join(cmd),'pass':r.returncode==0,'stdout':r.stdout[-200:],'stderr':r.stderr[-700:]}
 except Exception as ex:return {'command':' '.join(cmd),'pass':False,'stderr':str(ex)}
with concurrent.futures.ThreadPoolExecutor(max_workers=7) as pool: checks=list(pool.map(run,commands))
for r in checks:
 if not r['pass']: print('FAIL',r,flush=True)
assert all(r['pass'] for r in checks),'Regression failure'
result={'checkpoint':193,'checks':len(checks),'passed':sum(x['pass'] for x in checks),'details':checks,
 'cp192_inherited':len(old),'inherited_unchanged':len(old)-len(changed),'changed':changed,
 'historic_color_member_count':50,'native_color_palette_verified':False,
 'native_audio_pcm_original':True,'native_audio_timing_verified':False,
 'frame114_device_handler_stack_currently_unavailable':True,
 'frame114_randomized_source_tests_passed':True,
 'frame114_android_bug_cleared_on_device':False,'apk_built':False,
 'original_director_movie_dir_sha256':sha(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir')}
(P/'CP193_AUDIT_RESULTS.json').write_text(json.dumps(result,indent=2)+'\n')
print('PASS CP193',len(checks),'checks, originals unchanged; changed',changed)
