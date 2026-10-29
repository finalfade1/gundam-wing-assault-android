#!/usr/bin/env python3
"""Verify current extracted CP192 checkpoint against release SHA-256 manifest."""
import hashlib,json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
m=json.loads((root/'CP192_FILE_MANIFEST.json').read_text())['files']
missing=[];changed=[]
for rel,h in m.items():
 p=root/rel
 if not p.is_file():missing.append(rel)
 elif hashlib.sha256(p.read_bytes()).hexdigest()!=h:changed.append(rel)
assert not missing and not changed,(missing,changed)
print(f'PASS CP192 extracted manifest {len(m)}/{len(m)} verified')
