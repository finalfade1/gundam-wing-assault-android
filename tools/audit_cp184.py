#!/usr/bin/env python3
"""Full original-byte preservation + 38 inherited suites + CP184 stage/combat tests.
Inherits CP183 audit unchanged; restores its generated report files after the run.
"""
from pathlib import Path
import hashlib,subprocess,sys,json,zipfile,time
P=Path(__file__).resolve().parents[1]
H=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
parent=json.loads((P/'CP183_FILE_MANIFEST.json').read_text())['files']
exceptions=['android_studio/app/src/main/assets/index.html']
def inspect():
 missing=[];changed=[]
 for name,v in parent.items():
  q=P/name
  if not q.is_file():missing.append(name)
  elif H(q)!=v['sha256']:changed.append(name)
 return missing,changed
m,c=inspect()
assert not m and c==exceptions,('PRE_AUDIT_INHERITANCE_VIOLATION',m,c)
for f,expected in {'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr':'7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa',
'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir':'1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c',
'reference/original_flash/s1.swf':'b4506e676f560ad93162c3ca7f64be5a2e6d54a271860598f4ee321adce06372',
'reference/original_flash/s2.swf':'573195f3cb3fbb0d5c492d9e2378d87426d3d4ea226cd19730fcd68f648249e9'}.items():
 assert H(P/f)==expected,('ORIGINAL_GAME_RESOURCE_CHANGED',f)

# Run exactly the CP183 independent audit's inherited 38 commands. That command regenerates
# two CP183 report files; restore the archived originals so CP184 is a clean additive diff.
mutable=[P/'CP183_AUDIT_RESULTS.json',P/'CP183_FILE_MANIFEST.json']
before={q:q.read_bytes() for q in mutable}
r=subprocess.run([sys.executable,'tools/audit_cp183.py'],cwd=P,capture_output=True,text=True,timeout=250)
try:
 assert r.returncode==0,('CP183_FULL_REGRESSION_FAILED',r.stdout[-4000:],r.stderr[-5000:])
 inherited=json.loads((P/'CP183_AUDIT_RESULTS.json').read_text())
 assert inherited['validation_commands']==38 and all(z['status']=='PASS' for z in inherited['checks'])
finally:
 for q,b in before.items():q.write_bytes(b)
print('38 inherited CP183 validation commands passed')

# The CP184 source-byte generator must deterministically reproduce candidate pixel buffers.
a=P/'CP184_STAGE_EVIDENCE.json';b=P/'android_studio/app/src/main/assets/source_stage_pixels_cp184.js'
prev=(H(a),H(b));r=subprocess.run([sys.executable,'tools/build_cp184_stage.py'],cwd=P,capture_output=True,text=True,timeout=90)
assert r.returncode==0,(r.stdout,r.stderr);assert (H(a),H(b))==prev,'SOURCE_CANDIDATE_GENERATOR_NONDETERMINISTIC'
rep=json.loads(a.read_text());assert rep['evidence']['shared_flash_options_byte_equal']
assert rep['evidence']['native_FLSH_scaleMode_byte_index'].startswith('UNRESOLVED')
assert rep['native_director_pixel_parity'] is False
for fr in rep['source_consistent_frames']:
 assert len(fr['modes'])==4 and fr['score_ink']==0 and fr['all_source_layers_known']
 for mode in fr['modes']:
  assert H(P/'rendered/cp184'/mode['stage_png'])==mode['png_sha256']

additional=['tests/verify_cp184_stage_safety.js','tests/verify_cp184_dom.js','tests/verify_cp184_strict_collision.js','tests/verify_cp184_source_research_bridge.js','tests/verify_cp184_prior_handler_reuse.js']
checks=[]
for name in additional:
 r=subprocess.run(['node',name],cwd=P,capture_output=True,text=True,timeout=70)
 assert r.returncode==0,(name,r.stdout[-2000:],r.stderr[-2000:])
 checks.append({'script':name,'status':'PASS','message':r.stdout.strip().splitlines()[-1]})
 print(checks[-1]['message'])
m,c=inspect();assert not m and c==exceptions,('POST_AUDIT_INHERITANCE_VIOLATION',m,c)
original=json.loads((P/'CP175_SOURCE_HANDLER_CATALOG.json').read_text())
assert len(original['scripts'])==38 and original['handler_count']==118
for s in original['scripts']:assert H(P/'original_lingo'/s['file'])==s['sha256']
assert len(list((P/'original_lingo').rglob('*.lasm')))==38
score=json.loads((P/'android_studio/app/src/main/assets/data.json').read_text())
assert len(score['frames'])==363 and score['saved_sprite_count']==4439
source_video=json.loads((P/'reference/original_video_audit_cp183/video_comparison_metrics.json').read_text())
assert source_video['not_pixel_parity']==True
result={'checkpoint':184,'timestamp_utc':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),
 'inherited_cp183_files':len(parent),'inherited_identical':len(parent)-len(c),'intentionally_modified_inherited':c,'lost_files':m,
 'inherited_regression_commands':38,'additional_tests':checks,'total_verified_commands':38+len(checks)+1,
 'source_generator_reproducible':True,'all_swf_original_hashes_verified':True,
 'full_original_score_frames':363,'original_lingo_scripts':38,'declared_original_lingo_handlers':118,
 'historical_cp84_palette_composition_reused':True,'original_FLSH_options_equal':True,
 'original_flash_scale_mode_certified':False,'native_director_stage_picture_pixel_parity_certified':False,
 'source_research_explicit_showAll_frames':[103,104],
 'research_mode_original_battle_progress':'frame89 legal collision -> frame103 and frame104 cast captures -> BATTLEINIT -> frame114 unported ScoreScript14.new',
 'strict_mode_original_battle_progress':'frame103 blocks before Strobes or damage change',
 'reached_original_weapon_selecter_new_handler':True,'existing_cp176_weapon_selector_new_registered_in_reuse_test':True,'next_source_handler_to_port':'Scripts/BehaviorScript 8 - WeaponInit.ls:new',
 'modern_android_apk_compiled':False,'physical_motorola_razr_fold_tested':False}
(P/'CP184_AUDIT_RESULTS.json').write_text(json.dumps(result,indent=2)+'\n')
files={str(q.relative_to(P)):q for q in P.rglob('*') if q.is_file() and q.name!='CP184_FILE_MANIFEST.json'}
(P/'CP184_FILE_MANIFEST.json').write_text(json.dumps({'checkpoint':184,'files':{n:{'sha256':H(q),'size':q.stat().st_size} for n,q in sorted(files.items())}},indent=2)+'\n')
print('CP184 COMPLETE:',result['inherited_identical'],'/',len(parent),'inherited identical; 38 original tests +',len(additional),'new suites + rebuild =>',result['total_verified_commands'],'commands; native Director scaleMode remains unverified.')
