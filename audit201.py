#!/usr/bin/env python3
"""CP201 end-to-end source tests. No historical Director runtime/external device certification."""
import subprocess,sys,hashlib
from pathlib import Path
R=Path(__file__).resolve().parent
assert hashlib.sha256((R/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir').read_bytes()).hexdigest()=='1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c'
assert hashlib.sha256((R/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr').read_bytes()).hexdigest()=='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'
commands=[[sys.executable,'audit200.py'],[sys.executable,'tools/extract_cp201_native_score.py'],[sys.executable,'tools/build_cp201_native_runtime_evidence.py'],['node','tests/test_cp201_score_runtime.js'],['node','tests/test_cp201_app_boot.js']]
for command in commands:
 p=subprocess.run(command,cwd=R,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
 print('\n$ '+' '.join(command)+'\n'+p.stdout[-2800:],flush=True)
 if p.returncode:raise SystemExit(p.returncode)
for f in ('wing_native_score201.js','wing_audio201.js','wing_event_clock201.js','wing_app201.js'):
 p=subprocess.run(['node','--check',str(R/'android_studio/app/src/main/assets'/f)],capture_output=True,text=True)
 assert p.returncode==0,p.stderr
print('PASS CP201 native source integrity, original VWSC frame-rate/sound decode, original FLSH native records, CP200 regressions, production-page boot and syntax',flush=True)
