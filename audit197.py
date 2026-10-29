import json,subprocess,pathlib,hashlib,concurrent.futures
P=pathlib.Path(__file__).resolve().parent
old=json.loads((P/'CP195_AUDIT_RESULTS.json').read_text())
cmds=[e['command'] for e in old['events'] if e['command']!='node tests/verify_cp195_android_page.js']
cmds += ['node tests/test_cp196_source_projection.js',
         'node --check android_studio/app/src/main/assets/wing_source_fidelity196.js',
         'node --check android_studio/app/src/main/assets/wing_app196.js',
         'node tests/verify_cp197_return_input_barrier.js',
         'node tests/verify_cp197_android_page.js',
         'node --check android_studio/app/src/main/assets/wing_event_guard197.js',
         'node --check android_studio/app/src/main/assets/wing_app197.js']
def run(cmd):
 try:
  r=subprocess.run(cmd.split(),cwd=P,text=True,capture_output=True,timeout=110)
  return {'command':cmd,'passed':r.returncode==0,'output':(r.stdout+r.stderr)[-900:]}
 except Exception as exc:return {'command':cmd,'passed':False,'error':str(exc)}
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:r=list(pool.map(run,cmds))
out={'checkpoint':197,'checks':len(r),'passed':sum(x['passed'] for x in r),'failures':[x for x in r if not x['passed']], 'events':r,
 'originalDirSha256':hashlib.sha256((P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir').read_bytes()).hexdigest(),
 'originalDcrSha256':hashlib.sha256((P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr').read_bytes()).hexdigest(),
 'nativeDirector7ParityCertified':False,'androidDeviceVerified':False}
(P/'CP197_AUDIT_RESULTS.json').write_text(json.dumps(out,indent=2));print('CP197',out['passed'],'/',out['checks'])
for x in out['failures']:print(x)
raise SystemExit(bool(out['failures']))
