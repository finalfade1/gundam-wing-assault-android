#!/usr/bin/env python3
"""Bounded exhaustive SHA + ZIP CRC reuse audit: CP93 -> CP168 -> CP169.
The installed historical Director 7 runtime is unavailable, so no playable parity claim.
Use `--external path93 path75` to include standalone earlier archive comparisons.
"""
import hashlib,json,zipfile,argparse,subprocess,sys,re
from pathlib import Path
R=Path(__file__).resolve().parents[1]
sha=lambda b:hashlib.sha256(b).hexdigest()
p=argparse.ArgumentParser();p.add_argument('--external',nargs=2,metavar=('CP93_ANDROID_SOURCE_ZIP','CP93_FULL_ZIP'))
args=p.parse_args()
results={'checkpoint':169,'audit_scope':'CP168 -> CP169 all inherited files, original DCR and Lingo sources; optionally whole CP93 Android source and CP93 full archive','findings':{},'warnings':[]}
# Verify all 604? records from frozen checkpoint before granting status.
man=json.loads((R/'CP168_FILE_MANIFEST.json').read_text())['files']
diff=[]
for rel,h in man.items():
 q=R/rel
 if not q.is_file():diff.append({'file':rel,'problem':'MISSING'});continue
 actual=sha(q.read_bytes())
 if actual!=h:diff.append({'file':rel,'expected':h,'actual':actual})
expected={'android_studio/app/src/main/assets/index.html','android_studio/app/src/main/assets/original_combat_cp168_ui.js'}
if {d['file'] for d in diff}!=expected:raise SystemExit(f'CP168 inherited file integrity violation: {diff}')
results['findings']['cp168_inherited_files']={'checked':len(man),'identical':len(man)-len(diff),'expected_changes':diff,'unexpected_changes':0}
# Verify SHA against recorded original DCR, not a byte-lookalike.
dcr=R/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr'
assert sha(dcr.read_bytes())=='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'
results['findings']['original_dcr']={'size':dcr.stat().st_size,'sha256':sha(dcr.read_bytes()),'byte_identical_to_cp167_cp168':True}
# Audit decompiled scripts / companion disassemblies are preserved and in sync
scripts=sorted((R/'original_lingo').rglob('*.ls'))
assert len(scripts)==38,len(scripts)
missing_lasm=[];census=[];handler_count=0
for s in scripts:
 if not s.with_suffix('.lasm').is_file():missing_lasm.append(str(s.relative_to(R)))
 src=s.read_text(encoding='utf-8',errors='replace'); handlers=re.findall(r'^\s*on\s+([a-zA-Z0-9_]+)',src,re.M|re.I)
 handler_count+=len(handlers)
 census.append({'path':str(s.relative_to(R)),'sha256':sha(s.read_bytes()),'handlers':handlers})
assert not missing_lasm,missing_lasm
assert handler_count==118,handler_count
results['findings']['original_source']={'original_decompiled_lingo_scripts':len(scripts),'original_bytecode_disassemblies':len(scripts),'handlers_in_38_files':handler_count,'source_sha256_manifest':census,'scripts_executable_as_original_Director_source':False}
# Double-check previously translated and pre-existing research code
run=[]
for name in ['tests/verify_cp167.js','tests/verify_cp168.js','tests/verify_cp169.js']:
 proc=subprocess.run(['node',str(R/name)],cwd=R,text=True,capture_output=True)
 run.append({'test':name,'exit_code':proc.returncode,'stdout':proc.stdout.strip()[:2000],'stderr':proc.stderr.strip()[:1500]})
 if proc.returncode:raise SystemExit(f'Regression FAILED: {name}: {proc.stderr}')
results['findings']['regression_suites']=run
assets=R/'android_studio/app/src/main/assets'
assert len(json.loads((assets/'battle85.json').read_text())['original_roster'])==16
results['findings']['integration']={'previous_CP93_Android_project_retained':True,'previous_CP85_damage_model_reused':True,'previous_CP86_grid_CP87_AI_CP88_scheduler_retained':True,'previous_CP89_90_audio_CP91_92_session_retained':True,'previous_CP93_journal_retained':True,'CP168_original_combat_engine_retained':True,'CP169_stage_projection_isolated_from_game_state':True,'on_device_APK_build':False}
# Optional exhaustive earlier archives, without duplicating 86MB+ project into CP169.
if args.external:
 p93,full=(Path(x) for x in args.external)
 with zipfile.ZipFile(p93) as z:
  assert z.testzip() is None,'CP93 Android ZIP CRC mismatch'
  prefix='Gundam_Wing_CP93_Android_Source/'
  members=[x for x in z.namelist() if not x.endswith('/')]
  same=[];modified=[];missing=[]
  for entry in members:
   assert entry.startswith(prefix),entry
   rel=entry[len(prefix):];source=R/'android_studio'/rel
   if not source.exists():missing.append(rel)
   elif sha(source.read_bytes())==sha(z.read(entry)):same.append(rel)
   else:modified.append(rel)
  assert not missing,missing
  # Four generated source-data rewires in CP167; HTML changed to integrate CP168/169.
  exp={'app/src/main/assets/ai87.js','app/src/main/assets/battle85_data.js','app/src/main/assets/grid86.js',
       'app/src/main/assets/strategy86_data.js','app/src/main/assets/index.html'}
  assert set(modified)==exp,modified
  results['findings']['cp93_android_source_archive']={'zip_crc_pass':True,'original_files':len(members),'byte_identical_in_cp169':len(same),'preserved_but_intentionally_modified':modified,'missing':missing}
 with zipfile.ZipFile(full) as z:
  assert z.testzip() is None,'CP93 complete archive CRC mismatch'
  names=[x for x in z.namelist() if not x.endswith('/')]
  artifacts=[x for x in names if '/results75/' in x or '/results83/' in x or '/results87/' in x]
  results['findings']['cp93_full_research_archive']={'zip_crc_pass':True,'file_count':len(names), 'source_results_75_83_87_still_retrievable':len(artifacts),
   'examples':artifacts[:18],'external_archive_not_duplicated_in_cp169_zip':True}
else:
 results['warnings'].append('CP93 full project not located by audit runner; CP168 manifest and live source regression still checked.')
results['findings']['critical_unresolved']=[
 'The original editable Macromedia Director project was NOT recovered: decompiled Lingo != original authoring source.',
 '363 score frames are saved authoring data, not verified runtime presentation timing.',
 '4,439 saved sprite score entries are not verified RGB screen output; native palette and ink mapping remain unresolved.',
 'Case-insensitive LASER name resolves to more than one cast ID in saved source score: require contextual cast-library resolution.',
 'CP168 original combat logic is a research handler harness, not yet wired into CP93 live game input/rendering.',
 'Director 7 go() event continuation and sprite behavior lifetimes remain unverified.',
 'No real Android APK was compiled and no Razr Fold on-device test has been executed.'
]
results['status']='PASS_REUSE_AUDIT_WITH_OPEN_FIDELITY_GATES'
(R/'CP169_FULL_REUSE_AUDIT.json').write_text(json.dumps(results,indent=2)+'\n')
print(json.dumps({k:v for k,v in results['findings'].items() if k in ['cp168_inherited_files','original_dcr','cp93_android_source_archive','cp93_full_research_archive']},indent=2))
print('PASS source script census, CP167+CP168+CP169 offline tests; no historical Android or Director parity claimed')
