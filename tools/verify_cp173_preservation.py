#!/usr/bin/env python3
"""CP173 fail-closed immutable CP172 archive comparison + recovered-source parity."""
from pathlib import Path
import hashlib, json
root=Path(__file__).resolve().parents[1]
previous=json.loads((root/'CP172_FILE_MANIFEST.json').read_text())['files']
allowed={'android_studio/app/src/main/assets/index.html',
         'android_studio/app/src/main/assets/original_combat_cp168.js'}
changed=[]; missing=[];same=0
for rel,digest in previous.items():
    p=root/rel
    if not p.is_file(): missing.append(rel)
    elif hashlib.sha256(p.read_bytes()).hexdigest()==digest: same+=1
    else: changed.append(rel)
assert not missing, f'Missing CP172 files: {missing}'
assert set(changed)==allowed, f'Unexpected CP172 content mutations: {changed}'
assert same==len(previous)-len(allowed)
original=root/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr'
assert hashlib.sha256(original.read_bytes()).hexdigest()=='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'
assert len(list((root/'original_lingo').rglob('*.ls')))==38
assert len(list((root/'original_lingo').rglob('*.lasm')))==38
for rel in ['android_studio/app/src/main/assets/source_director_scheduler_cp172.js',
            'android_studio/app/src/main/assets/source_encounter_bridge_cp170.js',
            'android_studio/app/src/main/assets/grid86.js',
            'android_studio/app/src/main/assets/battle85.js',
            'android_studio/app/src/main/assets/compiled_source_cp167.js',
            'android_studio/app/src/main/assets/behavior85_data.js',
            'android_studio/app/src/main/assets/data.js']:
    assert hashlib.sha256((root/rel).read_bytes()).hexdigest()==previous[rel],rel
before=(root/'android_studio/app/src/main/assets/original_combat_cp168.js').read_text()
assert "return this.finish('Tie Tester.exitFrame'); // finish() emits the single authored go('winner')" in before
assert before.count("if(caller==='Tie Tester.exitFrame')effects.push({op:'go',target:'winner'});")==1
index=(root/'android_studio/app/src/main/assets/index.html').read_text()
for name in ['source_director_scheduler_cp172_ui.js', 'source_continuation_cp173.js','source_continuation_cp173_ui.js']:
    assert index.count(f'src="{name}"')==1
assert index.index('source_director_scheduler_cp172_ui.js')<index.index('source_continuation_cp173.js')<index.index('source_continuation_cp173_ui.js')
report={'checkpoint':173,'status':'PASS','CP172_inherited_count':len(previous),
        'CP172_files_byte_identical':same,'CP172_files_intentionally_modified':sorted(changed),
        'missing':missing,'original_DCR_sha256_verified':True,
        'original_Lingo_sources':38,'original_Lingo_disassemblies':38,
        'historical_source_reference_modules_untouched':True,
        'real_Director_event_dispatch_verified':False,
        'real_Android_device_tested':False}
print(json.dumps(report,indent=2))
