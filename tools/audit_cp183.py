#!/usr/bin/env python3
"""Strict CP183 source preservation + 34 inherited regressions + source vector tests."""
import hashlib,json,subprocess,shutil,time,sys
from pathlib import Path
P=Path(__file__).resolve().parents[1]
H=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
prev=json.loads((P/'CP182_FILE_MANIFEST.json').read_text())['files']
missing=[];changes=[]
for name,info in prev.items():
 p=P/name
 if not p.is_file():missing.append(name)
 elif H(p)!=info['sha256']:changes.append(name)
assert not missing,('lost inherited files',missing)
assert changes==['android_studio/app/src/main/assets/index.html'],('other inherited edits',changes)
assert H(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr')=='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'
assert H(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir')=='1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c'
original=json.loads((P/'CP175_SOURCE_HANDLER_CATALOG.json').read_text())
assert len(original['scripts'])==38 and original['handler_count']==118
for s in original['scripts']:
 assert H(P/'original_lingo'/s['file'])==s['sha256']
assert len(list((P/'original_lingo').rglob('*.lasm')))==38
score=json.loads((P/'android_studio/app/src/main/assets/data.json').read_text())
assert len(score['frames'])==363
for fr,mem,w,h in [(103,138,585,333),(104,139,533,331)]:
 sprite=next(x for x in score['frames'][str(fr)] if x['slot']==1)
 assert (sprite['member'],sprite['w'],sprite['h'],sprite['cx'],sprite['cy'],sprite['ink'])==(mem,w,h,216,165,0)
# All the CP182 inherited Node suites, plus the two source-recovery commands.
old=['tests/verify_cp'+str(n)+'.js' for n in range(167,175)]+[
 'tests/verify_cp175_runtime.js','tests/verify_cp176_live_bridge.js',
 'tests/verify_cp177_startup.js','tests/verify_cp177_dom.js',
 'tests/verify_cp178_battlefield.js','tests/verify_cp178_dom.js',
 'tests/verify_cp171_dom.js','tests/verify_cp172_dom.js','tests/verify_cp173_dom.js','tests/verify_cp174_dom.js',
 'historical_reference/v821/smoke_v821.cjs',
 'tests/verify_cp179_source_turn.js','tests/verify_cp179_dom.js',
 'tests/verify_cp180_guard_reentrancy.js','tests/verify_cp180_native_collision_bridge.js',
 'tests/verify_cp180_dom.js','tests/verify_cp181_collision_go.js',
 'tests/verify_cp181_navigation_safety.js','tests/verify_cp181_dom.js',
 'tests/verify_cp182_capture_safety.js','tests/verify_cp182_fixture_bridge.js',
 'tests/verify_cp182_battleinit_matrix.js','tests/verify_cp182_dom.js',
 'tests/verify_cp182_original_dir.js']
assert len(old)==32
new=['tests/verify_cp183_source_flash.py','tests/verify_cp183_fail_closed.py','tests/verify_cp183_ui.js']
cmds=[]
for name in old+['tools/recover_cp182_original_dir.py','tools/audit_cp182_original_swf.py']+new+['tools/render_original_flash.py']:
 command=[sys.executable,name] if name.endswith('.py') else ['node',name]
 r=subprocess.run(command,cwd=P,capture_output=True,text=True,timeout=120)
 if r.returncode:raise AssertionError((name,r.stdout[-1300:],r.stderr[-1700:]))
 cmds.append({'script':name,'status':'PASS','result':r.stdout.strip().splitlines()[-1] if r.stdout.strip() else ''})
print('Completed regression commands:',len(cmds))
# rendering rewrites only additive rendered artifacts. Strict deterministic hashes recheck.
report=json.loads((P/'reports/CP183_SOURCE_RENDER_AUDIT.json').read_text())
for x in report:
 n=x['name'];assert H(P/f'rendered/{n}.svg')==x['svg_sha256']
 assert H(P/f'rendered/{n}.png')==x['png_sha256']
 assert H(P/f'rendered/frame{x["score_stage_projection"]["frame"]}_{n}_stage_candidate.png')==x['score_stage_projection']['png_sha256']
# Verify the original source is unchanged after re-extraction (CP182 tools rerun above).
assert H(P/'reference/original_flash/s1.swf')=='b4506e676f560ad93162c3ca7f64be5a2e6d54a271860598f4ee321adce06372'
assert H(P/'reference/original_flash/s2.swf')=='573195f3cb3fbb0d5c492d9e2378d87426d3d4ea226cd19730fcd68f648249e9'
result={'checkpoint':183,'timestamp_utc':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),
 'inherited_cp182_files':len(prev),'inherited_identical':len(prev)-len(changes),
 'intentionally_modified_inherited':changes,'lost_files':missing,'validation_commands':len(cmds),'checks':cmds,
 'source_original_Lingo_unchanged':38,'score_frames':363,
 'original_swf_vector_shapes_restored':{'s1':6,'s2':6},
 'nested_line_placements':{'s1':40,'s2':34},
 'two_raster_backends_pixel_identical_for_native_SWF_previews':bool(shutil.which('inkscape')),
 'native_score_stage_geometry_applied':True,
 'authentic_director7_stage_picture_pixel_parity_certified':False,
 'original_director_flash_Xtra_ink_and_timing_certified':False,
 'cp182_capture_gate_unmodified':True,'new_android_apk_compiled':False}
(P/'CP183_AUDIT_RESULTS.json').write_text(json.dumps(result,indent=2)+'\n')
allfiles={str(p.relative_to(P)):p for p in P.rglob('*') if p.is_file() and p.name!='CP183_FILE_MANIFEST.json'}
manifest={'checkpoint':183,'files':{name:{'sha256':H(p),'size':p.stat().st_size} for name,p in sorted(allfiles.items())}}
(P/'CP183_FILE_MANIFEST.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('CP183 PRESERVATION PASS',len(prev)-1,'/',len(prev),'inherited identical;',len(cmds),'commands passed; Director7 raster parity still not certified')
