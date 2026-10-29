#!/usr/bin/env python3
"""Repeatable CP178 integrity, previous work preservation, CP75 cast provenance,
source contracts and regression tests. No claimed Director runtime equivalence.
"""
from pathlib import Path
import json,zipfile,hashlib,subprocess,csv,re,shutil,time,os
P=Path(__file__).resolve().parents[1]
BASE=Path('/mnt/data/Gundam_Wing_CP177_Original_Startup_And_Complete_Score_Audit')
R=Path('/mnt/data/gundam_recovery')
sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
results={'checkpoint':178,'scope':'CP177 inherited preservation, CP75 complete cast provenance, original DCR/Lingo, 19 regression commands, Android build availability',
 'date_utc':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),'full_Director7_fidelity_certified':False,'native_pixels_certified':False,'apk_built':False}
# Exact comparison of the former checkpoint without running code that changes it.
if BASE.is_dir():
 prev={str(f.relative_to(BASE)):f for f in BASE.rglob('*') if f.is_file()}
 current={str(f.relative_to(P)):f for f in P.rglob('*') if f.is_file()}
 missing=sorted(set(prev)-set(current));changed=sorted(k for k in prev.keys() & current.keys() if sha(prev[k])!=sha(current[k]));new=sorted(set(current)-set(prev))
 assert not missing,missing
 assert changed==['android_studio/app/src/main/assets/index.html'],changed
 results['source_preservation']={'inherited_file_count':len(prev),'unchanged':len(prev)-len(changed),'modified_inherited':changed,'missing':missing,'new_files_before_audit':new}
else:results['source_preservation']={'source_baseline_folder_missing':True}
ref=P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr'
assert sha(ref)=='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'
results['original_dcr_sha256']=sha(ref)
cat=json.loads((P/'CP175_SOURCE_HANDLER_CATALOG.json').read_text());assert cat['handler_count']==118 and len(cat['scripts'])==38
for entry in cat['scripts']:
 f=P/'original_lingo'/entry['file'];assert f.is_file() and sha(f)==entry['sha256'],entry['file']
assert len(list((P/'original_lingo').rglob('*.lasm')))==38
results['original_scripts_hash_verified']=38
score=json.loads((P/'android_studio/app/src/main/assets/data.json').read_text())
assert len(score['frames'])==363 and len(score['frames']['89'])==95
results['saved_original_score_frames']=363
witness=json.loads((P/'CP178_NATIVE_CAST_WITNESSES.json').read_text())
for filename,info in witness.items():
 f=P/'historical_reference/cp75'/filename
 assert f.is_file() and sha(f)==info['sha256'] and f.stat().st_size==info['bytes']
 # Portable witness should also equal raw CP75 archived proof when available.
 if (R/'Gundam_Wing_Checkpoint_75_Palette_Ink_Stage_Source_Verified.zip').exists():
  with zipfile.ZipFile(R/'Gundam_Wing_Checkpoint_75_Palette_Ink_Stage_Source_Verified.zip') as z:
   assert z.read(info['source'])==f.read_bytes(),filename
names=json.loads((P/'historical_reference/cp75/CAST_MEMBER_NAME_PROVENANCE.json').read_text())
grid={int(x['member']):x for x in names['1']['members'] if x['member'] in (*range(16,22),32)}
assert [(i,grid[i]['name']) for i in [16,17,18,19,20,21,32]]==[(16,'Grid1'),(17,'Grid2'),(18,'Grid5'),(19,'Grid4'),(20,'Grid6'),(21,'Grid7'),(32,'Grid6')]
duplicates=json.loads((P/'historical_reference/cp75/DUPLICATE_NATIVE_CAST_LINKS.json').read_text())
assert {x['cast_member'] for x in duplicates['1:grid6']['members']}=={20,32}
assert duplicates['1:grid6']['runtime_name_lookup_precedence']=='NOT_VERIFIED'
assert '1:laser' in duplicates and '1:sword' in duplicates
for member,row in grid.items():
 entry=json.loads((P/'CP178_CAST_EVIDENCE.json').read_text())['grid_members'][str(member)]
 assert entry['sha256']==row['sha256'] and entry['cast_library']==1
results['cast_provenance']={'source_archive':'CP75 original internal CAS_-2893.bin',
 'newly_recovered_dynamic_members':[17,18,19,21],
 'duplicate_grid6':{'candidates':[20,32],'name_lookup_precedence':'NOT_VERIFIED','terminal_move_preflight_blocks_before_commit':True},
 'CP75_portable_witness_files':len(witness),'palette_ink_and_bitmap_research_reused_as_provenance':True}
# All source original GridScript words used to implement CP178 must match.
source=(P/'original_lingo/Scripts/BehaviorScript 4 - Grid Script.ls').read_text()
assert all(p in source for p in ['rollOver(sprt) = 1','rollOver(sprt) = 0', 'member "Grid2"','member "Grid4"','sendSprite(gSelGundam, #startmoving, sprt)'])
reg=[f'tests/verify_cp{i}.js' for i in range(167,175)]+[
 'tests/verify_cp175_runtime.js','tests/verify_cp176_live_bridge.js','tests/verify_cp177_startup.js','tests/verify_cp177_dom.js',
 'tests/verify_cp178_battlefield.js','tests/verify_cp178_dom.js','tests/verify_cp171_dom.js',
 'tests/verify_cp172_dom.js','tests/verify_cp173_dom.js','tests/verify_cp174_dom.js',
 'historical_reference/v821/smoke_v821.cjs']
assert len(reg)==19
runs=[]
for f in reg:
 p=subprocess.run(['node',f],cwd=P,capture_output=True,text=True,timeout=50)
 assert p.returncode==0,(f,p.stdout,p.stderr)
 runs.append({'file':f,'exit':p.returncode,'summary':(p.stdout+'\n'+p.stderr).strip().splitlines()[-1:]})
for f in ['native_cast_evidence_cp178.js','director_battlefield_cp178.js','director_battlefield_cp178_ui.js']:
 p=subprocess.run(['node','--check',str(P/'android_studio/app/src/main/assets'/f)],capture_output=True,text=True)
 assert p.returncode==0,(f,p.stderr)
results['regression_commands_passed']=len(runs);results['regressions']=runs
results['build_toolchain']={t:shutil.which(t) for t in ['gradle','adb','aapt2','apksigner','zipalign','java','javac']}
results['source_blocking_fidelity_gates']=['No original native Director RNG state; test input random(7) required',
 'Original rollOver pixel/ink-aware hit testing not reconstructed; explicit sprite slot pointer only',
 'Original soundBusy(2) requires explicit truth-source input before hovered-Grid4 transition',
 'CP75 source proves duplicate native Grid6 cast members 20 and 32; actual name lookup unknown; source terminal MOVEIT blocked BEFORE CP86 state mutation',
 'GridScript.mouseUp member-object/number Lingo comparison unresolved, source path blocked',
 'Player move noncollision invokes MovieScript.Ozmove; original guard/strategy/NATIVE RNG not yet fully wired',
 'No native Android RGB renderer, Director audio clock, full score navigation, or complete event scheduler',
 'No actual APK compilation or Razr Fold install/test in this checkpoint',
 'CP86 selected-unit and occupancy gates need further comparison to original GridScript hit-mask behavior']
(P/'CP178_AUDIT_RESULTS.json').write_text(json.dumps(results,indent=2)+'\n')
print('CP178_AUDIT_PASS',len(runs),'regression commands',results['source_preservation'].get('unchanged'),'byte-identical inherited files,',len(witness),'CP75 witnesses')
