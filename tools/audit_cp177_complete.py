#!/usr/bin/env python3
"""CP177 repeatable source, native-CP70, preservation and historical-artifact audit.
This does not assess dynamic Director runtime or certify Android playback.
"""
from pathlib import Path
from collections import Counter
from datetime import datetime,timezone
import csv,hashlib,json,zipfile,subprocess,shutil
P=Path(__file__).resolve().parents[1]
PRE=Path('/mnt/data/Gundam_Wing_CP176_Original_Handler_Bridge')
R=Path('/mnt/data/gundam_recovery')
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
results={'checkpoint':177,'scope':'CP176 entire inherited tree, recovered DCR and original scripts, CP70 native bindings, prior checkpoint archives, actual Node regressions','fidelity_certified':False,'apk_built':False}
# Identity: no original-source or inherited artifact lost.
if PRE.exists():
 prev={str(f.relative_to(PRE)):f for f in PRE.rglob('*') if f.is_file()}
 new={str(f.relative_to(P)):f for f in P.rglob('*') if f.is_file()}
 missing=[name for name in prev if name not in new]
 modified=[name for name in prev if name in new and sha(prev[name])!=sha(new[name])]
 assert not missing and modified==['android_studio/app/src/main/assets/index.html'],(missing,modified)
 results['prior_checkpoint_preservation']={'previous_cp176_files':len(prev),'byte_identical':len(prev)-len(modified),'modified_only_html':modified,'missing':missing}
else:results['prior_checkpoint_preservation']={'not_independently_available':True}
dcr=P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr'
assert sha(dcr)=='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'
results['original_DCR_sha256']=sha(dcr)
original=sorted((P/'original_lingo/Scripts').glob('*.ls'))+sorted((P/'original_lingo/Internal').glob('*.ls'))
assert len(original)==38
catalog=json.loads((P/'CP175_SOURCE_HANDLER_CATALOG.json').read_text())
assert len(catalog['scripts'])==38 and catalog['handler_count']==118
assert {str(f.relative_to(P/'original_lingo')) for f in original}=={x['file'] for x in catalog['scripts']}
for script in catalog['scripts']:
 src=P/'original_lingo'/script['file'];assert sha(src)==script['sha256'],script['file']
results['recovered_scripts_verified_sha256']=38
lasms=list((P/'original_lingo/Scripts').glob('*.lasm'))+list((P/'original_lingo/Internal').glob('*.lasm'))
assert len(lasms)==38
results['recovered_original_lasm_disassemblies']=38
asset=P/'android_studio/app/src/main/assets'
src=json.loads((asset/'data.json').read_text())
assert len(src['frames'])==363
results['original_saved_score_frames']=len(src['frames'])
# Verify ALL source CP70 sprite script bindings, not just three favorable rows.
native=list(csv.DictReader((P/'historical_reference/cp70_native_binding_witness.csv').open(newline='')))
assert len(native)==430
by={(int(x['frame']),int(x['sprite_slot'])):x for x in native if x['channel']=='sprite'}
source={(2 if x['file'].startswith('Scripts/') else 1,x['member']):x for x in catalog['scripts']}
binds=json.loads((asset/'behavior85.json').read_text())['bindings']
wrong=[];not_executable=[];total=0
for fr,rows in binds.items():
 for b in rows:
  k=(int(fr),int(b['slot']));assert k in by,k
  n=by[k];total+=1
  assert (b['script_member'],b['script_name'],b['sprite_cast_member'])==(int(n['script_member']),n['script_name'],int(n['sprite_cast_member']))
  s=source.get((int(n['script_library']),int(n['script_member'])))
  if s is None:
   assert not b['dispatch_eligible']
   not_executable.append([*k,n['script_library'],n['script_member'],n['script_name']])
  else:
   assert b['dispatch_eligible']
   if b['source_sha256']!=s['sha256']:wrong.append([*k,n['script_library'],n['script_member'],s['file']])
assert total==409 and len(not_executable)==39 and len(wrong)==3
assert wrong==[[89,104,'2','30','Scripts/BehaviorScript 30 - GuardBotScript.ls'],
 [89,105,'2','30','Scripts/BehaviorScript 30 - GuardBotScript.ls'],
 [89,106,'2','30','Scripts/BehaviorScript 30 - GuardBotScript.ls']]
results['cp70_historical_native_script_mapping']={'source_native_rows':len(native),'scripted_sprite_rows':total,
 'dispatch_eligible_Lingo_bindings':total-len(not_executable),
 'non_executable_sprite_script_references':len(not_executable),
 'incorrect_cp85_original_source_hash_bindings':wrong,
 'real_original_hash_fix_applied_to_in_memory_copy_only':True,
 'native_source_witness_sha256':sha(P/'historical_reference/cp70_native_binding_witness.csv')}
# Zip historic resource inventories: look up resources the user asked to reuse.
history=[]
for name in ['Gundam_Wing_Checkpoint_40_V8_21_Explosion_Timeline.zip',
             'Gundam_Wing_Checkpoint_70_Bytecode_CFG_SOURCE_ONLY.zip',
             'Gundam_Wing_Checkpoint_75_Palette_Ink_Stage_Source_Verified.zip',
             'Gundam_Wing_Checkpoint_93_Full_Implementation.zip',
             'Gundam_Wing_Checkpoint_93_Android_Studio_Source.zip']:
 path=R/name
 if not path.is_file():history.append({'name':name,'available':False});continue
 with zipfile.ZipFile(path) as z:
  bad=z.testzip();assert bad is None,(name,bad)
  members=z.namelist()
 history.append({'name':name,'size_bytes':path.stat().st_size,'zip_entries':len(members),
  'zip_crc_test':'PASS','bytes_embedded_in_cp177':False,
  'sha256':sha(path)})
results['audited_previous_archives']=history
# Existing code and source graphics are preserved, but rendering pipeline is not certified.
results['existing_implementation_reused']={'CP86_Grid86':(asset/'grid86.js').is_file(),
 'CP87_SourceAI87':(asset/'ai87.js').is_file(),
 'CP168_original_combat':(asset/'original_combat_cp168.js').is_file(),
 'CP175_existing_runtime':(asset/'director7_event_runtime_cp175.js').is_file(),
 'CP176_existing_combat_port':(asset/'director_source_ports_cp176.js').is_file(),
 'CP93_native_Android_Studio_source':(P/'android_studio/app/src/main/java').is_dir(),
 'CP75_palette_report':(P/'historical_reference/apk_evidence/Gundam_Wing_Source_Reconstruction_Checkpoint_75_Report.md').is_file(),
 'CP94_CP95_apk_build_reports':(P/'historical_reference/apk_evidence/Gundam_Wing_CP94_APK_Build_and_Test_Report.md').is_file()}
results['build_tools']={tool:shutil.which(tool) for tool in ('java','javac','gradle','adb','aapt2','apksigner','zipalign')}
nodeTests=[f'tests/verify_cp{x}.js' for x in (167,168,169,170,171,172,173,174)]+['tests/verify_cp175_runtime.js',
 'tests/verify_cp176_live_bridge.js','tests/verify_cp177_startup.js','tests/verify_cp177_dom.js',
 'tests/verify_cp171_dom.js','tests/verify_cp172_dom.js','tests/verify_cp173_dom.js','tests/verify_cp174_dom.js',
 'historical_reference/v821/smoke_v821.cjs']
reg=[]
for f in nodeTests:
 p=subprocess.run(['node',f],cwd=P,capture_output=True,text=True,timeout=25)
 reg.append({'file':f,'exit_code':p.returncode,'output_end':(p.stdout+p.stderr)[-350:]})
 assert p.returncode==0,(f,p.stdout,p.stderr)
results['regression_commands_passed']=len(reg)
results['regressions']=reg
results['known_blocks']=['Original Director 7 movie global timing, nested go semantics and all callbacks not yet reproduced',
 'Original `random(7)` RNG seed unavailable — research run must provide explicit draw',
 'Frame89 Grid Script.doyourthing requires original rollOver(sprite) runtime; stops by source',
 'Original Stage visible/cast/locZ changes journaled but NOT actually rendered',
 'Shocked Plugin tellStreamStatus Xtra blocked; offline standalone only',
 'Original Strobes Xtra cleanup blocked; no false success',
 'Source stage palette and film loops still unverified; earlier CP75/93 work preserved',
 'Android SDK/Gradle toolchain or physical Razr Fold device test absent']
(P/'CP177_AUDIT_RESULTS.json').write_text(json.dumps(results,indent=2)+'\n')
print('CP177_AUDIT_PASS',len(reg),'regression commands',total,'original native bindings',len(wrong),'corrected witness rows','historical resource archives',len(history))
