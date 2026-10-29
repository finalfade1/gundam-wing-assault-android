#!/usr/bin/env python3
"""CP182 independent SHA-preservation, original-media, source-behavior, and test audit.
Never claims synthetic stage image fixtures are original or Android device-verified.
"""
import hashlib,json,pathlib,subprocess,shutil,time,zipfile
P=pathlib.Path(__file__).resolve().parents[1]
H=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
prev=json.loads((P/'CP181_FILE_MANIFEST.json').read_text())['files']
miss=[];changed=[]
for name,item in prev.items():
 p=P/name
 if not p.is_file():miss.append(name)
 elif H(p)!=item['sha256']:changed.append(name)
assert not miss,miss
assert changed==['android_studio/app/src/main/assets/index.html'],changed
orig=P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr'
assert H(orig)=='7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'
ls=sorted(P.glob('original_lingo/**/*.ls'));asm=sorted(P.glob('original_lingo/**/*.lasm'))
assert len(ls)==len(asm)==38
cat=json.loads((P/'CP175_SOURCE_HANDLER_CATALOG.json').read_text())
assert cat['handler_count']==118
for s in cat['scripts']:
 assert H(P/'original_lingo'/s['file'])==s['sha256'],s['file']
asset=P/'android_studio/app/src/main/assets'
score=json.loads((asset/'data.json').read_text());assert len(score['frames'])==363
for frame,member,name in [(98,138,'s1'),(103,138,'s1'),(104,139,'s2'),(105,140,'Strobe1'),(127,141,'Strobe2')]:
 background=next(row for row in score['frames'][str(frame)] if row['slot']==1)
 assert background['member']==member,(frame,background)
 assert score['member_types'][str(member)]['name']==name
for n in (138,139):assert score['member_types'][str(n)]['kind']=='xtra' and score['member_types'][str(n)]['media']=='Flash FWS'
for n in (140,141):assert score['member_types'][str(n)]['kind']=='filmLoop'
cast=json.loads((P/'historical_reference/cp75/CAST_MEMBER_NAME_PROVENANCE.json').read_text())
assert len(cast)==3
assert cast['1']['members'] and any(m['name']=='s1' and m['member']==138 for m in cast['1']['members'])
assert any(m['name']=='s2' and m['member']==139 for m in cast['1']['members'])
# The original cast name 'Strobes' appears in the recovered Lingo; absence
# of separate .cst isn't proof that the movie cannot construct/load it.
externals=list(P.rglob('*.cst'))+list(P.rglob('*.cct'))+list(P.rglob('*.cxt'))
assert not externals,'New unreviewed cast files need provenance'
assert 'member(mem).picture = (the stage).picture' in (P/'original_lingo/Scripts/BehaviorScript 23 - ConvertTopict.ls').read_text()
assert 'nme && "big"' in (P/'original_lingo/Scripts/BehaviorScript 7 - BATTLEINIT.ls').read_text()
old=['tests/verify_cp'+str(n)+'.js' for n in range(167,175)]+[
 'tests/verify_cp175_runtime.js','tests/verify_cp176_live_bridge.js',
 'tests/verify_cp177_startup.js','tests/verify_cp177_dom.js',
 'tests/verify_cp178_battlefield.js','tests/verify_cp178_dom.js',
 'tests/verify_cp171_dom.js','tests/verify_cp172_dom.js',
 'tests/verify_cp173_dom.js','tests/verify_cp174_dom.js',
 'historical_reference/v821/smoke_v821.cjs',
 'tests/verify_cp179_source_turn.js','tests/verify_cp179_dom.js',
 'tests/verify_cp180_guard_reentrancy.js','tests/verify_cp180_native_collision_bridge.js',
 'tests/verify_cp180_dom.js','tests/verify_cp181_collision_go.js',
 'tests/verify_cp181_navigation_safety.js','tests/verify_cp181_dom.js']
new=['tests/verify_cp182_capture_safety.js','tests/verify_cp182_fixture_bridge.js',
     'tests/verify_cp182_battleinit_matrix.js','tests/verify_cp182_dom.js',
     'tests/verify_cp182_original_dir.js']
assert len(old)==27
results=[]
for name in old+new:
 r=subprocess.run(['node',name],cwd=P,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True,timeout=90)
 assert r.returncode==0,(name,r.stdout[-500:],r.stderr[-1700:])
 results.append({'file':name,'status':'PASS','last_line':r.stdout.strip().splitlines()[-1]})
for filename in ['original_stage_cast_cp182.js','source_transition_cp182.js','source_battleinit_cp182.js','source_transition_cp182_ui.js']:
 r=subprocess.run(['node','--check',str(asset/filename)],capture_output=True,text=True)
 assert r.returncode==0,(filename,r.stderr)
assert (asset/'index.html').read_text().count('src="source_transition_cp182.js"')==1
native=[{'frame':frame,'slot1_member':next(s['member'] for s in score['frames'][str(frame)] if s['slot']==1),
 'kind':score['member_types'][str(next(s['member'] for s in score['frames'][str(frame)] if s['slot']==1))]['kind']}
 for frame in range(98,106)]
deps={'checkpoint':182,'original_stage_dimensions':[432,330],'backgrounds':native,
 'saved_stage_frame_103_flash_member':138,'saved_stage_frame_104_flash_member':139,
 'native_flash_SWF_payloads':{'s1':'RECOVERED exact original 987-byte FWS at reference/original_flash/s1.swf from original .dir XMED-3178',
 's2':'RECOVERED exact original 883-byte FWS at reference/original_flash/s2.swf from original .dir XMED-3180'},
 'original_picture_source':'(the stage).picture, not equivalent to CP84 diagnostic Canvas screenshot',
 'strobes_named_cast_identity':'VERIFIED castLib 4 (initial count zero) via original .dir MCsL 3355',
 'source_BATTLEINIT_new_frame':105,'original_ink_palette_SWF_timing_parity':False,
 'recoveredOriginalDirSHA256':H(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir'),
 'originalStrobesCastLib':4,'originalStrobesInitialMembers':0,
 'original_stage_capture_implemented':False,'test_bitmap_byte_copy_implemented':True}
(P/'CP182_SOURCE_DEPENDENCIES.json').write_text(json.dumps(deps,indent=2)+'\n')
# Recheck the recovered .dir native cast and five original Flash tags against resource bytes.
rr=subprocess.run(['python','tools/recover_cp182_original_dir.py'],cwd=P,capture_output=True,text=True,timeout=20)
assert rr.returncode==0,(rr.stdout,rr.stderr)
swf=subprocess.run(['python','tools/audit_cp182_original_swf.py'],cwd=P,capture_output=True,text=True,timeout=20)
assert swf.returncode==0,(swf.stdout,swf.stderr)
assert json.loads((P/'CP182_ORIGINAL_DIR_RECOVERY.json').read_text())['native_strobes_cast_initial_members']==0
assert len(json.loads((P/'CP182_ORIGINAL_SWF_TAG_AUDIT.json').read_text())['nativeSwfs'])==5
probes={name:shutil.which(name) for name in ('java','javac','gradle','adb','aapt2','apksigner','zipalign')}
result={'checkpoint':182,'time_utc':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),
 'original_DCR_SHA256':H(orig),'recovered_original_Lingo_sources':38,'source_handler_declarations':118,
 'original_score_frames':363,'prior_CP181_manifest_files':len(prev),
 'inherited_file_preserved_byte_identical':len(prev)-len(changed),'intentionally_edited_inherited_files':changed,
 'new_test_commands':new,'all_regression_commands':len(results)+2,'results':results+[{'file':'tools/recover_cp182_original_dir.py','status':'PASS'},
 {'file':'tools/audit_cp182_original_swf.py','status':'PASS'}],
 'original_swf_stage_s1_s2_identified':True,
 'originalUncompressedDirectorDirRecovered':True, 'originalInternalStrobesCast4WithZeroMembersVerified':True,
 'fiveOriginalEmbeddedSWFPayloadsRecoveredAndByteVerified':True,'original_native_stage_renderer_verified':False,
 'source_bitmap_copy_and_two_cast_slots_verified_with_explicit_test_fixture':True,
 'synthetic_stage_fixture_is_original_pixels':False,'source_BATTLEINIT_new_ported':True,
 'synthetic_stage_fixture_reaches_frame106':True,
 'no_fabricated_stage_in_real_program':True,'actual_full_native_battle_playthrough':False,
 'historical_Director7_event_parity':False,'apk_compiled':False,'Razr_Fold_tested':False,
 'modern_android_build_tools':probes}
(P/'CP182_AUDIT_RESULTS.json').write_text(json.dumps(result,indent=2)+'\n')
allfiles={str(p.relative_to(P)):p for p in P.rglob('*') if p.is_file() and p.name!='CP182_FILE_MANIFEST.json'}
manifest={'checkpoint':182,'files':{name:{'size':p.stat().st_size,'sha256':H(p)} for name,p in sorted(allfiles.items())}}
(P/'CP182_FILE_MANIFEST.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('CP182 PASS:',len(results)+2,'test commands including original .dir and SWF re-extraction;',len(prev)-len(changed),'of',len(prev),'inherited files identical; original sources intact; stage Flash boundary isolated')
