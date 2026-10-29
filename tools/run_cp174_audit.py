#!/usr/bin/env python3
"""Run every currently shipped CP167–174 verification + preserved V8.21 smoke."""
from pathlib import Path
import subprocess,json,time,sys
root=Path(__file__).resolve().parents[1]
cmds=[['node',f'tests/verify_cp{i}.js'] for i in range(167,175)]+[
 ['node',f'tests/verify_cp{i}_dom.js'] for i in range(171,175)]+[
 ['node','historical_reference/v821/smoke_v821.cjs'],
 ['python','tools/verify_cp173_preservation.py'],
 ['python','tools/verify_cp174_preservation.py']]
checks=[]
for cmd in cmds:
 start=time.perf_counter()
 p=subprocess.run(cmd,cwd=root,text=True,capture_output=True,timeout=90)
 checks.append({'command':' '.join(cmd),'status':'PASS' if p.returncode==0 else 'FAIL',
  'exit_code':p.returncode,'seconds':round(time.perf_counter()-start,3),
  'output_tail':p.stdout[-500:],'stderr_tail':p.stderr[-1000:]})
 print(('PASS' if p.returncode==0 else 'FAIL'),' '.join(cmd))
report={'checkpoint':174,'status':'PASS' if all(c['status']=='PASS' for c in checks) else 'FAIL',
 'checks_run':len(checks),'checks_passed':sum(c['status']=='PASS' for c in checks),
 'android_apk_built':False,'native_Director_event_order_verified':False,'results':checks}
(root/'CP174_REGRESSION_AUDIT.json').write_text(json.dumps(report,indent=2)+'\n')
if report['status']!='PASS':sys.exit(1)
