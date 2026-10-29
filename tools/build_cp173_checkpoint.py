#!/usr/bin/env python3
"""Reproduce CP173 regression report, manifest and release archive locally."""
from __future__ import annotations
import hashlib, json, os, subprocess, sys, zipfile
from datetime import datetime, timezone
from pathlib import Path
root=Path(__file__).resolve().parents[1]
checks=['tests/verify_cp167.js','tests/verify_cp168.js','tests/verify_cp169.js',
        'tests/verify_cp170.js','tests/verify_cp171.js','tests/verify_cp171_dom.js',
        'tests/verify_cp172.js','tests/verify_cp172_dom.js',
        'tests/verify_cp173.js','tests/verify_cp173_dom.js',
        'historical_reference/v821/smoke_v821.cjs']
results={}
for relative in checks:
    result=subprocess.run(['node',relative],cwd=root,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True,timeout=90)
    results[relative]={'passed':result.returncode==0,'stdout':result.stdout.strip()[-1200:],'stderr':result.stderr.strip()[-1500:]}
    if result.returncode!=0:raise RuntimeError(f'{relative} FAIL: {result.stderr}')
result=subprocess.run([sys.executable,'tools/verify_cp173_preservation.py'],cwd=root,capture_output=True,text=True,timeout=15)
if result.returncode:raise RuntimeError('integrity FAIL '+result.stderr)
results['tools/verify_cp173_preservation.py']={'passed':True,'output':json.loads(result.stdout)}
android=subprocess.run([sys.executable,'build93.py'],cwd=root/'android_studio',capture_output=True,text=True,timeout=20)
# Build93.py is a prereq probe and may finish zero even when tools are missing.
try: capabilities=json.loads(android.stdout)
except ValueError:capabilities={'probe_stdout':android.stdout[-3000:],'probe_stderr':android.stderr[-3000:]}
output={'checkpoint':173,'created_utc':datetime.now(timezone.utc).isoformat(),'overall':'ALL_SOURCE_TESTS_PASS',
        'source_tests':results,'android_build_probe':capabilities,
        'actual_device_test':False,'historical_Director_timing_verified':False,
        'full_end_to_end_gameplay_certified':False}
(root/'CP173_TEST_RESULTS.json').write_text(json.dumps(output,indent=2)+'\n')
# Avoid circular references: manifest and zip are never self-hashed.
ignore={'CP173_FILE_MANIFEST.json'}
files={}
for path in root.rglob('*'):
    if not path.is_file() or path.is_symlink():continue
    rel=path.relative_to(root).as_posix()
    if rel in ignore or '__pycache__' in path.parts or path.name.endswith('.pyc'):continue
    files[rel]=hashlib.sha256(path.read_bytes()).hexdigest()
(root/'CP173_FILE_MANIFEST.json').write_text(json.dumps({'checkpoint':173,'file_count':len(files),'files':dict(sorted(files.items()))},indent=2)+'\n')
zip_path=root.parent/'Gundam_Wing_CP173_Source_Continuation_And_Integrity_Audit.zip'
with zipfile.ZipFile(zip_path,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for rel in sorted(files):z.write(root/rel,arcname='Gundam_Wing_CP173_Source_Continuation_Integration/'+rel)
    z.write(root/'CP173_FILE_MANIFEST.json',arcname='Gundam_Wing_CP173_Source_Continuation_Integration/CP173_FILE_MANIFEST.json')
with zipfile.ZipFile(zip_path) as z:
    problem=z.testzip()
    if problem:raise RuntimeError('CRC failure '+problem)
print(json.dumps({'checkpoint':173,'source_test_suites':len(results),'all_pass':all(v['passed'] for v in results.values()),
                  'preserved_inherited':len(json.loads((root/'CP172_FILE_MANIFEST.json').read_text())['files']),
                  'zip':str(zip_path),'bytes':zip_path.stat().st_size,
                  'sha256':hashlib.sha256(zip_path.read_bytes()).hexdigest(),'zip_members':len(z.namelist()),
                  'android_tools_available':bool(capabilities.get('sdk_platform_35')) and capabilities.get('gradle')!='UNAVAILABLE'},indent=2))
