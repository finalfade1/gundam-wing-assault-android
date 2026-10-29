#!/usr/bin/env python3
"""CP179 rigorous reproducible preservation, source and regression audit.
Never claims Android APK, native Director score timing, or Director 7 parity.
"""
from pathlib import Path
import json, zipfile, hashlib, subprocess, shutil, time
P=Path(__file__).resolve().parents[1]
PREV=Path('/mnt/data/Gundam_Wing_CP178_Source_Battlefield_Event_Loop')
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert PREV.is_dir(), 'CP178 baseline absent; cannot establish bytewise preservation'
old={p.relative_to(PREV).as_posix():p for p in PREV.rglob('*') if p.is_file()}
current={p.relative_to(P).as_posix():p for p in P.rglob('*') if p.is_file()}
missing=sorted(set(old)-set(current))
changed=sorted(n for n in old.keys()&current.keys() if sha(old[n])!=sha(current[n]))
new=sorted(set(current)-set(old))
assert not missing,missing
assert changed==['android_studio/app/src/main/assets/index.html'],changed
assert len(old)>=700,len(old)
assert sha(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr')=='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'
catalog=json.loads((P/'CP175_SOURCE_HANDLER_CATALOG.json').read_text())
assert catalog['handler_count']==118 and len(catalog['scripts'])==38
assert len(list((P/'original_lingo').rglob('*.lasm')))==38
for entry in catalog['scripts']:
 f=P/'original_lingo'/entry['file'];assert f.is_file() and sha(f)==entry['sha256'],f
script=P/'original_lingo/Scripts/MovieScript 1 - Start Script.ls'
assert all(t in script.read_text() for t in ['on Ozmove me','on GuardStation me','on ReturnGuards me','on RandomGuardMove me','sendSprite(Bot, #startmoving, dest)'])
for name in ['BehaviorScript 2 - GundamScript.ls','BehaviorScript 3 - BotScript.ls','BehaviorScript 30 - GuardBotScript.ls']:
 s=(P/'original_lingo/Scripts'/name).read_text()
 assert 'sendAllSprites(#CheckGrid)' in s and s.index('sendAllSprites(#CheckGrid)') < s.index('set the loc of sprite sprt to point(h2, v2)')
 assert 'on CheckGrid me' in s
score=json.loads((P/'android_studio/app/src/main/assets/data.json').read_text())
assert len(score['frames'])==363 and len(score['frames']['89'])==95
casts=json.loads((P/'CP178_CAST_EVIDENCE.json').read_text())['grid_members']
assert (casts['20']['name'],casts['32']['name'])==('Grid6','Grid6')
assert (casts['20']['cast_library'],casts['32']['cast_library'])==(1,1)
# Still preserve the original CP75 discovery ('not verified' at that date)
# and record the later externally documented duplicate-name rule SEPARATELY.
oldWitness=json.loads((P/'historical_reference/cp75/DUPLICATE_NATIVE_CAST_LINKS.json').read_text())
assert oldWitness['1:grid6']['runtime_name_lookup_precedence']=='NOT_VERIFIED'
manual=json.loads((P/'CP179_CAST_LOOKUP_PRIMARY_SOURCES.json').read_text())
assert manual['policy']['same_library_duplicate']=='minimum cast member number'
assert manual['project_evidence']['candidates']==[20,32]
prior=[f'tests/verify_cp{i}.js' for i in range(167,175)] + [
 'tests/verify_cp175_runtime.js','tests/verify_cp176_live_bridge.js',
 'tests/verify_cp177_startup.js','tests/verify_cp177_dom.js',
 'tests/verify_cp178_battlefield.js','tests/verify_cp178_dom.js',
 'tests/verify_cp171_dom.js','tests/verify_cp172_dom.js',
 'tests/verify_cp173_dom.js','tests/verify_cp174_dom.js',
 'historical_reference/v821/smoke_v821.cjs']
newTests=['tests/verify_cp179_source_turn.js','tests/verify_cp179_dom.js']
assert len(prior)==19
runs=[]
for file in prior+newTests:
 p=subprocess.run(['node',file],cwd=P,text=True,capture_output=True,timeout=80)
 assert p.returncode==0,(file,p.stdout[-1200:],p.stderr[-3000:])
 runs.append({'command':'node '+file,'exit_code':0,'last_line':p.stdout.strip().splitlines()[-1]})
for file in ['director_battlefield_cp179.js','director_battlefield_cp179_ui.js']:
 p=subprocess.run(['node','--check',str(P/'android_studio/app/src/main/assets'/file)],cwd=P,capture_output=True,text=True)
 assert p.returncode==0,(file,p.stderr)
coverage=json.loads((P/'tests/CP179_SEED_MATRIX_RESULTS.json').read_text())
assert len(coverage)==35 and len({(x['draw'],x['player']) for x in coverage})==35
assert all(x['status']=='GO_APPLIED' and x['halt'] is None and x['moveCount']==2 and x['ai']==1 for x in coverage)
# APK SDK probes: no claim that this script actually builds, signs, runs APK.
probes={t:shutil.which(t) for t in ['gradle','adb','aapt2','apksigner','zipalign','java','javac']}
report={'checkpoint':179,'timestamp_utc':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),
 'source_preservation':{'previous_files':len(old),'unchanged':len(old)-len(changed),'changed':changed,'deleted':missing,'added_before_audit':new},
 'original_game_sha256':sha(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr'),
 'source_lingo_verified':38,'source_lasm_preserved':38,'original_source_handler_count':118,'score_frames':363,
 'original_score_frame89_layers':95,'manual_precedence_and_cp75_name_evidence':{'policy':'minimum member in minimum cast',
    'cast1_grid6_candidates':[20,32],'chosen_member':20,'authentic_Director7_trace_replayed':False},
 'regression_commands':runs,'passed_commands':len(runs),'source_seed_player_cases_passed':len(coverage),
 'source_before_commit_checkgrid_tested':True,'normal_AI_strategy_sprite_dispatch_tested':True,
 'lazy_rng_consumption_tested':True,'known_ReturnGuards_double_call_remaining_blocked':True,
 'modern_android_build_tools':probes,'apk_built':False,'device_tested':False,'full_director7_compatibility':False,
 'original_rollover_hit_mask_implemented':False,'original_audio_palettes_filmloops_verified':False,
 'known_limits':[
 'Research starts at frame1 but jumps explicitly to frame89; natural original menu progression remains missing.',
 'Macromedia Director documentation gives duplicate-name precedence; no authentic D7 replay yet.',
 'Stage writes are detached property records, not pixel-perfect renderer or source ink tests.',
 'Mouse channels and original random7 drawn from explicit research inputs, not native hit tests/RNG.',
 'GuardStation original double ReturnGuards() call is not reproduced: fail-closed.',
 'CP86 friendly-occupancy safety policy may differ from original Lingo permissive movement.',
 'Damage, attacks, post-battle navigation and complete original movie scheduler not fully end-to-end.',
 'SDK/Gradle and APK device validation outstanding.',
 ]}
(P/'CP179_AUDIT_RESULTS.json').write_text(json.dumps(report,indent=2)+'\n')
print('CP179_AUDIT_PASS',len(runs),'regression commands',len(old)-len(changed),'byte-identical inherited files;',len(coverage),'seed-player source turns')
