#!/usr/bin/env python3
"""Produce portable CP178 checkpoint and deterministic full-file source manifest."""
from pathlib import Path
import zipfile,json,hashlib,subprocess,time
P=Path(__file__).resolve().parents[1]
OUT=P.parent/'Gundam_Wing_CP178_Original_Battlefield_Source_Event_Loop.zip'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
# Run actual audits and regression tests before packing, not just pre-recorded logs.
r=subprocess.run(['python','tools/audit_cp178.py'],cwd=P,capture_output=True,text=True,timeout=180)
assert r.returncode==0,r.stdout+'\n'+r.stderr
print(r.stdout.strip())
records=[]
for f in sorted(P.rglob('*')):
 if not f.is_file() or f.name=='CP178_FILE_MANIFEST.json':continue
 records.append({'path':str(f.relative_to(P)),'bytes':f.stat().st_size,'sha256':sha(f)})
manifest={'checkpoint':178,'root':'Gundam_Wing_CP178_Source_Battlefield_Event_Loop',
 'source_payload_files_excluding_manifest':len(records),'file_hashes':records,
 'verified_regression_commands':json.loads((P/'CP178_AUDIT_RESULTS.json').read_text())['regression_commands_passed'],
 'android_apk_generated':False,'original_dcr_unmodified':True,
 'android_build_tools_available':False}
(P/'CP178_FILE_MANIFEST.json').write_text(json.dumps(manifest,indent=2)+'\n')
with zipfile.ZipFile(OUT,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=8,allowZip64=True) as z:
 for f in sorted(P.rglob('*')):
  if f.is_file():z.write(f,arcname=P.name+'/'+str(f.relative_to(P)))
with zipfile.ZipFile(OUT) as z:
 assert z.testzip() is None
 expected={P.name+'/'+r['path']:r['sha256'] for r in records}
 assert len(z.namelist())==len(records)+1
 for name,hs in expected.items():assert hashlib.sha256(z.read(name)).hexdigest()==hs,name
 assert json.loads(z.read(P.name+'/CP178_FILE_MANIFEST.json'))['source_payload_files_excluding_manifest']==len(records)
print(json.dumps({'zip':str(OUT),'zip_size':OUT.stat().st_size,'zip_sha256':sha(OUT),'entries':len(records)+1,
 'old_source_preserved':True,'historic_cp75_witnesses_embedded':4,'full_original_Director_equivalence':False},indent=2))
