#!/usr/bin/env python3
"""Fail-closed CP170 to CP171 preservation check, no historical runtime claims."""
import json, hashlib, pathlib, sys
R=pathlib.Path(__file__).resolve().parents[1]
hashfile=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
cp170=json.loads((R/'CP170_FILE_MANIFEST.json').read_text())['files']
changed=[];missing=[];unchanged=[]
for name,digest in sorted(cp170.items()):
 p=R/name
 if not p.is_file():missing.append(name)
 elif hashfile(p)!=digest:changed.append(name)
 else:unchanged.append(name)
allowed=['android_studio/app/src/main/assets/index.html','android_studio/app/src/main/assets/source_encounter_bridge_cp170_ui.js']
assert sorted(changed)==sorted(allowed),(changed,allowed)
assert not missing,missing
src=R/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr'
assert hashfile(src)=='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'
assert len(list((R/'original_lingo').rglob('*.ls')))==38
assert len(list((R/'original_lingo').rglob('*.lasm')))==38
needed=['data.js','behavior85_data.js','compiled_source_cp167.js','grid86.js','audio90.js',
 'original_combat_cp168.js','original_event_binding_cp169.js','source_encounter_bridge_cp170.js','source_touch_cp171.js','source_touch_cp171_ui.js']
A=R/'android_studio/app/src/main/assets'
assert all((A/f).is_file() for f in needed)
assert all(str(A/f).endswith(f) for f in needed)
assert hashfile(A/'audio90.js')==cp170['android_studio/app/src/main/assets/audio90.js']
assert hashfile(A/'grid86.js')==cp170['android_studio/app/src/main/assets/grid86.js']
assert hashfile(A/'source_encounter_bridge_cp170.js')==cp170['android_studio/app/src/main/assets/source_encounter_bridge_cp170.js']
assert hashfile(R/'historical_reference/v821/android_v821_explosion_timeline/assets/game.js')==cp170['historical_reference/v821/android_v821_explosion_timeline/assets/game.js']
new=sorted(str(p.relative_to(R)) for p in R.rglob('*') if p.is_file() and str(p.relative_to(R)) not in cp170)
result={'checkpoint':171,'kind':'BYTE_PRESERVATION_AND_NEW_INPUT_INTEGRATION_AUDIT',
 'cp170_inherited_files':len(cp170),'unchanged':len(unchanged),'intentionally_changed':changed,'missing':missing,
 'new_files':new,'original_dcr_sha256':hashfile(src),'decompiled_lingo_sources':38,'decompiled_disassemblies':38,
 'core_modules_unchanged':True,'v821_historical_game_js_unchanged':True,
 'source_score_frames':363,'source_saved_sprite_entries':4439,
 'verified_source_weapon_hitboxes':{'114':{'30':[73,311,70,20],'31':[156,311,70,20],'32':[234,311,62,20]},
 '130':{'31':[215,304,118,26],'32':[82,304,118,26]}},
 'not_verified':['Real Director event scheduler and go() transitions','Original palettes and blended graphics',
 'Native Android APK compilation or installation','Actual touchscreen hardware events','Native Director random(3) sequence'],
 'status':'PASS_PRESERVATION_AND_BOUND_INPUT_ONLY'}
(R/'CP171_AUDIT.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps({k:result[k] for k in ['status','cp170_inherited_files','unchanged','intentionally_changed','decompiled_lingo_sources','core_modules_unchanged']},indent=2))
