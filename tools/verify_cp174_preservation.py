#!/usr/bin/env python3
"""Prove that CP174 only appends source AI research and includes source parity."""
import hashlib,json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
previous=json.loads((root/'CP173_FILE_MANIFEST.json').read_text())['files']
missing=[];changed=[]
for rel,digest in previous.items():
    p=root/rel
    if not p.is_file():missing.append(rel)
    elif hashlib.sha256(p.read_bytes()).hexdigest()!=digest:changed.append(rel)
assert not missing,missing
assert changed==['android_studio/app/src/main/assets/index.html'] or set(changed)=={'android_studio/app/src/main/assets/index.html'},changed
immutable=[x for x in previous if x.startswith(('original_lingo/','reference/','historical_reference/'))]
assert all(hashlib.sha256((root/x).read_bytes()).hexdigest()==previous[x] for x in immutable)
reference=(root/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr')
assert hashlib.sha256(reference.read_bytes()).hexdigest()=='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'
assert len(list((root/'original_lingo').rglob('*.ls')))==38
assert len(list((root/'original_lingo').rglob('*.lasm')))==38
assert len(json.loads((root/'CP168_SOURCE_HANDLER_CENSUS.json').read_text()) or {})>0
index=(root/'android_studio/app/src/main/assets/index.html').read_text()
for name in ('ai87.js','source_continuation_cp173.js','source_continuation_cp173_ui.js',
             'source_ai_turn_bridge_cp174.js','source_ai_turn_bridge_cp174_ui.js'):
    assert index.count(f'src="{name}"')==1,name
assert index.index('src="ai87.js"')<index.index('src="source_ai_turn_bridge_cp174.js"')
assert index.index('src="source_continuation_cp173_ui.js"')<index.index('src="source_ai_turn_bridge_cp174_ui.js"')
for fn in ['source_ai_turn_bridge_cp174.js','source_ai_turn_bridge_cp174_ui.js']:
    assert (root/'android_studio/app/src/main/assets'/fn).is_file()
report={'checkpoint':174,'status':'PASS','inherited_CP173_files':len(previous),
        'inherited_byte_identical':len(previous)-len(changed),'inherited_changed':changed,
        'missing':missing,'original_script_files':38,'original_lasm_files':38,
        'historic_files_immutable_checked':len(immutable),
        'original_DCR_sha256_verified':True,
        'original_Android_resources_untouched':True,
        'actual_Director_runtime_trace_collected':False,
        'native_APK_compiled_or_tested':False}
print(json.dumps(report,indent=2))
