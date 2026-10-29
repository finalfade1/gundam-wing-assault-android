#!/usr/bin/env python3
"""Independent, reproducible CP181 preservation and regression audit.
Does not rewrite inherited files, and does not assert Macromedia D7 parity.
"""
import hashlib,json,pathlib,subprocess,shutil,time,re,zipfile
P=pathlib.Path(__file__).resolve().parents[1]
H=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
old=json.loads((P/'CP180_FILE_MANIFEST.json').read_text())['sha256_per_file']
missing=[];changed=[]
for name,row in old.items():
 p=P/name
 if not p.is_file():missing.append(name)
 elif H(p)!=row['sha256']:changed.append(name)
assert not missing,missing
assert changed==['android_studio/app/src/main/assets/index.html'],('modified prior work unexpectedly',changed)
DCR=P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr'
assert H(DCR)=='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'
orig=sorted(P.glob('original_lingo/**/*.ls'))
assert len(orig)==38 and len(list(P.glob('original_lingo/**/*.lasm')))==38
catalog=json.loads((P/'CP175_SOURCE_HANDLER_CATALOG.json').read_text())
assert catalog['handler_count']==118 and len(catalog['scripts'])==38
for item in catalog['scripts']:
 target=P/'original_lingo'/item['file']
 assert target.is_file() and H(target)==item['sha256'],('Script changed',item['file'])
sc=json.loads((P/'CP175_ORIGINAL_SCORE_ACTION_MAP.json').read_text())
assert sc['count']==21 and sc['interval_count']==20
for frame,member in {89:10,103:23,104:23,114:14,130:16}.items():
 assert sc['score_frame_actions'][str(frame)]['script_member']==member
assert sc['score_frame_actions']['103']['script_detail_index']==sc['score_frame_actions']['104']['script_detail_index']
# The native media archive stores the original DCR, NOT an independent cast.
assert not any(p.suffix.lower() in {'.cst','.cct','.cxt','.dir'} for p in P.rglob('*') if p.is_file())
scripts=(P/'original_lingo/Scripts/BehaviorScript 23 - ConvertTopict.ls').read_text()
assert all(x in scripts for x in ['on new me','gStobeN = 0','on exitFrame','new(#bitmap)','(the stage).picture','"Strobes"'])
for member,filename in [(10,'BehaviorScript 10 - LoopOop.ls'),(14,'BehaviorScript 14 - WeaponSelecterScript.ls'),(16,'BehaviorScript 16 - AttackScript.ls')]:
 s=(P/'original_lingo/Scripts'/filename).read_text()
 assert 'sendAllSprites(#doyourthing)' in s and 'go(the frame)' in s
 assert s.index('sendAllSprites(#doyourthing)')<s.index('go(the frame)')
base=[f'tests/verify_cp{i}.js' for i in range(167,175)]+[
 'tests/verify_cp175_runtime.js','tests/verify_cp176_live_bridge.js',
 'tests/verify_cp177_startup.js','tests/verify_cp177_dom.js',
 'tests/verify_cp178_battlefield.js','tests/verify_cp178_dom.js',
 'tests/verify_cp171_dom.js','tests/verify_cp172_dom.js',
 'tests/verify_cp173_dom.js','tests/verify_cp174_dom.js',
 'historical_reference/v821/smoke_v821.cjs',
 'tests/verify_cp179_source_turn.js','tests/verify_cp179_dom.js',
 'tests/verify_cp180_guard_reentrancy.js','tests/verify_cp180_native_collision_bridge.js','tests/verify_cp180_dom.js']
new=['tests/verify_cp181_collision_go.js','tests/verify_cp181_navigation_safety.js','tests/verify_cp181_dom.js']
assert len(base)==24
commands=[]
for path in base+new:
 r=subprocess.run(['node',path],cwd=P,capture_output=True,text=True,timeout=85)
 assert r.returncode==0,(path,r.stdout[-1200:],r.stderr[-2000:])
 commands.append({'command':'node '+path,'status':'PASS','last_line':r.stdout.strip().splitlines()[-1]})
asset=P/'android_studio/app/src/main/assets'
for file in ['director_navigation_cp181.js','source_transition_cp181.js','director_navigation_cp181_ui.js']:
 r=subprocess.run(['node','--check',str(asset/file)],capture_output=True,text=True)
 assert r.returncode==0,(file,r.stderr)
html=(asset/'index.html').read_text()
for file in ['director_navigation_cp181.js','source_transition_cp181.js','director_navigation_cp181_ui.js']:
 assert html.count('src="'+file+'"')==1
assert html.index('src="director_guard_reentrancy_cp180.js"')<html.index('src="director_navigation_cp181.js"')<html.index('src="director_navigation_cp181_ui.js"')
probes={name:shutil.which(name) for name in ['java','javac','gradle','adb','aapt2','apksigner','zipalign']}
allfiles={str(p.relative_to(P)):p for p in P.rglob('*') if p.is_file() and p.name not in ['CP181_FILE_MANIFEST.json','CP181_AUDIT_RESULTS.json']}
added=sorted(set(allfiles)-set(old))
report={'checkpoint':181,'time_utc':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),
 'inherited_file_count':len(old),'unchanged_original_files':len(old)-len(changed),
 'changed_inherited_files':changed,'lost_inherited_files':missing,'new_files':added,
 'original_DCR_SHA256':H(DCR),'original_Lingo_scripts':38,'recovered_handlers':118,
 'score_frames':363,'source_script_assignments':21,'regression_commands_passed':len(commands),
 'regressions':commands,'originalDirector7GoParityProven':False,
 'ScummVM_correlated_navigation_resume_scope':[89,114,130],
 'prior_collision_stopped_on_competing_go':True,
 'CP181_collision_reaches_native_frame90':True,'CP181_collided_player_bot':[93,99],
 'source_last_frame_reached':103,'source_stop_code':'ORIGINAL_STAGE_PICTURE_AND_STROBES_CAST_UNAVAILABLE',
 'ConvertTopict_new_ported':True,'ConvertTopict_stage_pixels_captured':False,
 'CP170_encounter_opened_once':True,'source_battle_scene_reached':False,
 'damage_committed_during_navigation':False,'original_rng_reproduced':False,
 'rendered_original_game':False,'modern_android_tools':probes,
 'new_APK_built':False,'Razr_Fold_tested':False,
 'external_Strobes_cast_in_archive':False,
 'ScummVM_reference':'https://raw.githubusercontent.com/scummvm/scummvm/master/engines/director/lingo/lingo-funcs.cpp',
 'primary_Director_documentation':'https://www.manualslib.com/manual/389808/Macromedia-Director-Mx-2004-Director-Scripting.html?page=79'}
(P/'CP181_AUDIT_RESULTS.json').write_text(json.dumps(report,indent=2)+'\n')
manifest={'checkpoint':181,'files':{name:{'sha256':H(p),'size':p.stat().st_size} for name,p in sorted(allfiles.items())}}
manifest['files']['CP181_AUDIT_RESULTS.json']={'sha256':H(P/'CP181_AUDIT_RESULTS.json'),'size':(P/'CP181_AUDIT_RESULTS.json').stat().st_size}
(P/'CP181_FILE_MANIFEST.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('CP181 PASS:',len(commands),'regression commands;',len(old)-len(changed),'of',len(old),'inherited SHA256s unchanged, all original Lingo/DCR preserved, current source blocker verified')
