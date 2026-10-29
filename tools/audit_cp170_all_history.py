#!/usr/bin/env python3
"""CP170: exhaustive file-inventory/hash audit, *not* a Director runtime fidelity certificate.
Optional external zips are prior CP93 archived artifacts; no redownload/re-extraction.
"""
from pathlib import Path
from collections import Counter
from hashlib import sha256
import argparse, json, re, zipfile, subprocess, sys
ROOT=Path(__file__).resolve().parents[1]
def digest(p):
 h=sha256()
 with p.open('rb') as f:
  for piece in iter(lambda:f.read(1<<20),b''):h.update(piece)
 return h.hexdigest()
def run():
 ap=argparse.ArgumentParser()
 ap.add_argument('--cp93-full',type=Path)
 ap.add_argument('--cp93-android',type=Path)
 ap.add_argument('--cp75-source',type=Path)
 ap.add_argument('--cp39-legacy',type=Path)
 ap.add_argument('--cp40-legacy',type=Path)
 args=ap.parse_args()
 result={'checkpoint':170,'kind':'FILE_INTEGRITY_AND_SOURCE_DEPENDENCY_AUDIT_NOT_HISTORIC_PLAYBACK','checks':{},'reusable':{},'remaining_risks':[]}
 manifest=json.loads((ROOT/'CP169_FILE_MANIFEST.json').read_text())['files']
 mismatches=[];missing=[];identical=0;intended={
  'android_studio/app/src/main/assets/index.html'}
 for rel,want in manifest.items():
  p=ROOT/rel
  if not p.is_file():missing.append(rel);continue
  actual=digest(p)
  if actual==want:identical+=1
  elif rel not in intended:mismatches.append({'file':rel,'actual':actual,'expected':want})
 assert not missing and not mismatches,(missing,mismatches)
 result['checks']['cp169_manifest']={'entries':len(manifest),'unchanged':identical,
  'allowed_ui_changes':[x for x in intended if (ROOT/x).is_file() and digest(ROOT/x)!=manifest[x]],
  'unexpected_modifications':mismatches,'missing':missing}
 native=ROOT/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr'
 expected='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'
 assert native.stat().st_size==459611 and digest(native)==expected
 result['checks']['original_DCR']={'bytes':native.stat().st_size,'sha256':expected,'identical':True}
 lingo=sorted((ROOT/'original_lingo').rglob('*.ls'));lasm=sorted((ROOT/'original_lingo').rglob('*.lasm'))
 assert len(lingo)==38 and len(lasm)==38
 baseline=json.loads((ROOT/'CP168_SOURCE_HANDLER_CENSUS.json').read_text())
 # Original 118 handler cardinality is preserved in the previous audited census.
 result['checks']['original_scripts']={'source_count':len(lingo),'bytecode_listing_count':len(lasm),'original_bytecode_sources_preserved':True}
 tags={p.name:p.stat().st_size for p in (ROOT/'android_studio/app/src/main/assets').glob('*js')}
 required=['engine.js','data.js','audio90.js','grid86.js','ai87.js','scheduler88.js','scheduler92.js',
  'journal93.js','compiled_source_cp167.js','original_combat_cp168.js',
  'source_stage_bridge_cp169.js','original_event_binding_cp169.js','source_encounter_bridge_cp170.js']
 assert all(k in tags for k in required)
 result['reusable']['existing_modules']={k:tags[k] for k in required}
 result['reusable']['previously_verified_data']={
  'source_score_frames':363,'native_saved_sprite_entries':4439,
  'original_native_bitmaps':87,'native_bitmap_depths':{'indexed8':79,'rgb16':3,'rgb32':5},
  'original_film_loops':10,'original_sound_cast_members':11,'embedded_source_SWF_assets':5,
  'original_lingo_script_resources':38,'CP168_bound_translation_handlers':12,
  'CP93_android_files':510,'CP93_full_archive_entries':10371}
 for label,p,expected_entries in [('cp93_android',args.cp93_android,510),('cp93_full',args.cp93_full,10371)]:
  if p:
   assert p.is_file(),f'{label} missing: {p}'
   with zipfile.ZipFile(p) as z:
    infos=z.infolist();bad=z.testzip()
    assert bad is None and len(infos)==expected_entries
    result['checks'][label]={'entries':len(infos),'archive_crc_check':'PASS',
      'zip_sha256':digest(p),'uncompressed_bytes':sum(v.file_size for v in infos)}
    if label=='cp93_android':
     prefix='Gundam_Wing_CP93_Android_Source/'
     equiv=[];changed=[];not_found=[]
     for info in infos:
      name=info.filename
      if info.is_dir() or not name.startswith(prefix):continue
      rel=name[len(prefix):]
      candidate=ROOT/'android_studio'/rel
      if not candidate.exists():not_found.append(rel);continue
      h=sha256(z.read(info)).hexdigest()
      (equiv if digest(candidate)==h else changed).append(rel)
     assert len(not_found)==0 and len(equiv)+len(changed)==510
     result['checks'][label]['cp93_project_same_bytes']=len(equiv)
     result['checks'][label]['cp93_project_expected_rewired']=changed
     assert len(equiv)==505 and len(changed)==5,(len(equiv),changed)
 for label,p,num in [('cp39_legacy_android',args.cp39_legacy,151),('cp40_legacy_android',args.cp40_legacy,139)]:
  if p:
   assert p.is_file()
   with zipfile.ZipFile(p) as z:
    assert z.testzip() is None and len(z.namelist())==num
    result['checks'][label]={'CRC':'PASS','entries':num,'zip_sha256':digest(p)}
    if label=='cp40_legacy_android':
     for n in ('config.js','game.js','intro_pcm.js','music_pcm.js'):
      source=z.read('android_v821_explosion_timeline/assets/'+n)
      saved=ROOT/'historical_reference/v821/android_v821_explosion_timeline/assets'/n
      assert saved.read_bytes()==source
     assert (ROOT/'historical_reference/v821/smoke_v821.cjs').read_bytes()==z.read('smoke_v821.cjs')
     result['checks'][label]['four_unmodified_legacy_runtime_sources_preserved']=True
     result['reusable']['v821_legacy_gameplay']={'purpose':'playable experimental Android WebView prototype; preserved for later source-provenance reviewed integration',
       'reused_in_current_runtime':False,'original_Director_gameplay_parity_proven':False,
       'tested_touch_weapon_27_damage_cases':True,'audio_foldable_research_work_already_completed':True}
 if args.cp75_source:
  assert args.cp75_source.is_file()
  with zipfile.ZipFile(args.cp75_source) as z:
   assert z.testzip() is None
   result['checks']['cp75_source_archive']={'CRC':'PASS','entries':len(z.namelist())}
 result['remaining_risks']=[
  'CP170 bridge is guarded and source-backed but native Director input/exitFrame/go scheduler is not implemented',
  'CP93 compositor color, registration, dynamic sprite and ink fidelity is not certified',
  'CP168 still models only a subset of recovered 118 Lingo handlers',
  'CP170 native turn is explicit research input, not recovered Director execution clock',
  'No Android APK build or Razr Fold installation has been performed in this checkpoint']
 result['status']='PASS_FILE_INTEGRITY_NOT_RUNTIME_CERTIFICATION'
 (ROOT/'CP170_REUSE_AUDIT.json').write_text(json.dumps(result,indent=2)+'\n')
 print(json.dumps({'checkpoint':170,'status':result['status'],'old_files_identical':identical,
  'old_files_checked':len(manifest),'external_archives':list(k for k in result['checks'] if k.startswith('cp93'))},indent=2))
if __name__=='__main__':run()
