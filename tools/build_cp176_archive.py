#!/usr/bin/env python3
"""Prepare and verify deterministic CP176 handoff ZIP with full file fingerprint."""
import json,hashlib,zipfile,os
from pathlib import Path
root=Path(__file__).resolve().parent.parent
out=Path('/mnt/data/Gundam_Wing_CP176_Full_Reuse_Audit_And_Handler_Integration.zip')
manifest=root/'CP176_FILE_MANIFEST.json'
all_files=sorted(p for p in root.rglob('*') if p.is_file() and p!=manifest and '__pycache__' not in p.parts)
sha=lambda d:hashlib.sha256(d).hexdigest()
m={str(p.relative_to(root)):sha(p.read_bytes()) for p in all_files}
manifest.write_text(json.dumps({'checkpoint':176,'files':m},sort_keys=True,indent=2)+'\n')
paths=all_files+[manifest]
with zipfile.ZipFile(out,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=7) as z:
 for p in sorted(paths):
  arc=f'{root.name}/{p.relative_to(root).as_posix()}'
  info=zipfile.ZipInfo(arc, date_time=(2026,10,20,0,0,0))
  info.compress_type=zipfile.ZIP_DEFLATED
  info.external_attr=(0o100644<<16)
  z.writestr(info,p.read_bytes(),compress_type=zipfile.ZIP_DEFLATED,compresslevel=7)
with zipfile.ZipFile(out) as z:
 assert z.testzip() is None
 expected=[f'{root.name}/{p.relative_to(root).as_posix()}' for p in paths]
 assert set(z.namelist())==set(expected)
 for name,digest in m.items():
  assert sha(z.read(f'{root.name}/{name}'))==digest
print(json.dumps({'archive':str(out),'size_bytes':out.stat().st_size,'files':len(paths),'sha256':sha(out.read_bytes()),'zip_crc_ok':True,'manifest_matches_every_payload':True},indent=2))
