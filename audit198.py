import pathlib,subprocess,hashlib,json,time
P=pathlib.Path(__file__).resolve().parent
checks=[('Inherited CP197 suite (165 source checks)','python audit197.py'),
 ('CP198 stage and film geometry integration','node tests/test_cp198_stage_and_clock.js'),
 ('CP198 production frontend actual script boot','node tests/test_cp198_app_boot.js'),
 ('CP198 Android native launcher and assets','node tests/verify_cp198_android_page.js'),
 ('CP198 stage syntax','node --check android_studio/app/src/main/assets/wing_score_stage198.js'),
 ('CP198 clock syntax','node --check android_studio/app/src/main/assets/wing_event_clock198.js'),
 ('CP198 app syntax','node --check android_studio/app/src/main/assets/wing_app198.js')]
result=[]
for name,cmd in checks:
 r=subprocess.run(cmd.split(),cwd=P,text=True,capture_output=True,timeout=160)
 result.append({'name':name,'command':cmd,'ok':r.returncode==0,'output':(r.stdout+r.stderr)[-1200:]})
 print(('PASS ' if r.returncode==0 else 'FAIL ')+name,flush=True)
original={}
for ext in ['dir','dcr']:
 q=P/f'reference/Auway_FG-Y-Gundam-Wing-Assault_original.{ext}'
 original[ext]=hashlib.sha256(q.read_bytes()).hexdigest()
assert original=={'dir':'1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c',
                  'dcr':'7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'},'Original game changed!'
inherited=json.loads((P/'CP197_AUDIT_RESULTS.json').read_text())
passed=sum(x['ok'] for x in result[1:]);n=len(result[1:]);
out={'checkpoint':198,'inherited_cp197_checks':inherited['checks'],'inherited_cp197_passed':inherited['passed'],
 'new_cp198_checks':n,'new_cp198_passed':passed,'original_sha256':original,'results':result,
 'originalDirectorNativePixelParityVerified':False,'realDeviceAndroidVerified':False,
 'originalDirectorTempoVerified':False,'naturalVictoryDefeatFullyVerified':False,
 'historicalCP197LauncherPreservedAs':'tests/baselines_cp197/MainActivity.java'}
(P/'CP198_AUDIT_RESULTS.json').write_text(json.dumps(out,indent=2))
print('SUMMARY',inherited['passed'],'/',inherited['checks'],'inherited;',passed,'/',n,'new; originals unchanged')
raise SystemExit(1 if passed!=n or inherited['passed']!=inherited['checks'] else 0)
