import json,subprocess,pathlib,hashlib,concurrent.futures,time
P=pathlib.Path(__file__).resolve().parent
old=json.loads((P/'CP195_AUDIT_RESULTS.json').read_text())
cmds=[e['command'].split(' ') for e in old['events'] if e['command']!='node tests/verify_cp195_android_page.js']
cmds += [['node','tests/test_cp196_source_projection.js'],['node','tests/verify_cp196_android_page.js'],['node','--check','android_studio/app/src/main/assets/wing_source_fidelity196.js'],['node','--check','android_studio/app/src/main/assets/wing_app196.js']]

def run(cmd):
 try:
  p=subprocess.run(cmd,cwd=P,text=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=80)
  return {'command':' '.join(cmd),'passed':p.returncode==0,'stdout':p.stdout[-350:],'stderr':p.stderr[-600:]}
 except Exception as e:return {'command':' '.join(cmd),'passed':False,'stderr':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex: r=list(ex.map(run,cmds))
out={'checkpoint':196,'total':len(r),'passed':sum(x['passed'] for x in r),'failures':[x for x in r if not x['passed']],
 'originalDir':hashlib.sha256((P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir').read_bytes()).hexdigest(),
 'originalDcr':hashlib.sha256((P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr').read_bytes()).hexdigest(),
 'testEvents':r,'nativeDirectorFidelityVerified':False,'androidDeviceTested':False}
(P/'CP196_AUDIT_RESULTS.json').write_text(json.dumps(out,indent=2))
print('CP196',out['passed'],'/',out['total']);
for x in out['failures']:print('FAIL:',x['command'],x['stderr'][-400:])
raise SystemExit(bool(out['failures']))
