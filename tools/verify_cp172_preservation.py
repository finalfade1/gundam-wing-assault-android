#!/usr/bin/env python3
"""Fail-closed byte-integrity audit comparing CP172 inherited files to frozen CP171."""
import hashlib,json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
base=json.loads((root/'CP171_FILE_MANIFEST.json').read_text())['files']
changed=[];missing=[];unchanged=0
for rel,sha in base.items():
 p=root/rel
 if not p.is_file():missing.append(rel);continue
 new=hashlib.sha256(p.read_bytes()).hexdigest()
 if new!=sha:changed.append(rel)
 else:unchanged+=1
allowed={'android_studio/app/src/main/assets/index.html'}
assert not missing,("MISSING INHERITED FILES",missing)
assert set(changed)==allowed,("UNAUTHORIZED BASELINE CHANGE",changed)
import re
src=root/'original_lingo/Scripts'
assert len(list(src.glob('*.ls')))==33,(len(list(src.glob('*.ls'))),'original Scripts count')
assert len(list((root/'original_lingo').rglob('*.ls')))==38
assert len(list((root/'original_lingo').rglob('*.lasm')))==38
ref=root/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr'
sha=hashlib.sha256(ref.read_bytes()).hexdigest()
assert sha=='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa',sha
index=(root/'android_studio/app/src/main/assets/index.html').read_text()
assert index.index('source_touch_cp171_ui.js')<index.index('source_director_scheduler_cp172.js')<index.index('source_director_scheduler_cp172_ui.js')
assert index.count('source_director_scheduler_cp172.js')==1
assert index.count('source_director_scheduler_cp172_ui.js')==1
print(json.dumps({'checkpoint':172,'status':'PASS','inherited':len(base),'unchanged':unchanged,'intentional_change':changed,'missing':missing,'original_dcr_verified':True,'original_lingo_sources':38,'original_lingo_disassemblies':38}))
