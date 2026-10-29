#!/usr/bin/env python3
"""CP185 strict CP184 inheritance / regression / original weapon handoff audit."""
from pathlib import Path
import hashlib,json,subprocess,sys,time,zipfile
P=Path(__file__).resolve().parents[1]
sha=lambda q:hashlib.sha256(q.read_bytes()).hexdigest()
pre=json.loads((P/'CP184_FILE_MANIFEST.json').read_text())['files']
allowed=['android_studio/app/src/main/assets/index.html']
def preservation():
 missing=[];changed=[]
 for name,v in pre.items():
  q=P/name
  if not q.is_file():missing.append(name)
  elif sha(q)!=v['sha256']:changed.append(name)
 return missing,changed
m,c=preservation();assert not m and c==allowed,('INHERITED_ORIGINAL_CHANGED',m,c)
# Run CP184's complete 44-command audit, restoring the inherited report and
# manifest afterward so a transient audit timestamp is never mistaken for a source modification.
mutable=[P/'CP184_AUDIT_RESULTS.json',P/'CP184_FILE_MANIFEST.json']
backups={p:p.read_bytes() for p in mutable}
try:
 r=subprocess.run([sys.executable,'tools/audit_cp184.py'],cwd=P,capture_output=True,text=True,timeout=250)
 assert r.returncode==0,('INHERITED_CP184_REGRESSION_FAILED',r.stdout[-2800:],r.stderr[-2800:])
 inherited=json.loads((P/'CP184_AUDIT_RESULTS.json').read_text())
 assert inherited['total_verified_commands']==44
 assert not inherited['original_flash_scale_mode_certified']
 print('PASS: 44 inherited CP184 source/render/combat tests and generator checks')
finally:
 for p,data in backups.items():p.write_bytes(data)
additional=['tests/verify_cp185_weapon_path.js','tests/verify_cp185_dom.js']
checks=[]
for name in additional:
 r=subprocess.run(['node',name],cwd=P,capture_output=True,text=True,timeout=75)
 assert r.returncode==0,('NEW_CP185_TEST_FAILED',name,r.stdout[-2000:],r.stderr[-2500:])
 checks.append({'script':name,'status':'PASS','summary':r.stdout.strip().splitlines()[-1]})
 print('PASS:',name)
for name in ['android_studio/app/src/main/assets/source_weapon_init_cp185.js',
             'android_studio/app/src/main/assets/source_weapon_init_cp185_ui.js']:
 r=subprocess.run(['node','--check',name],cwd=P,capture_output=True,text=True,timeout=15)
 assert r.returncode==0,(name,r.stderr)
checks.append({'script':'two CP185 JavaScript syntax checks','status':'PASS'})
# No replacement of original packed resources, Lingo, native Android Java code, or older adapters.
originals={
 'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr':'7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa',
 'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir':'1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c',
 'reference/original_flash/s1.swf':'b4506e676f560ad93162c3ca7f64be5a2e6d54a271860598f4ee321adce06372',
 'reference/original_flash/s2.swf':'573195f3cb3fbb0d5c492d9e2378d87426d3d4ea226cd19730fcd68f648249e9',
}
for name,expected in originals.items():assert sha(P/name)==expected,('SOURCE_RESOURCE_DRIFT',name)
source=json.loads((P/'CP175_SOURCE_HANDLER_CATALOG.json').read_text())
assert source['handler_count']==118 and len(source['scripts'])==38
for s in source['scripts']:
 assert sha(P/'original_lingo'/s['file'])==s['sha256'],('ORIGINAL_LINGO_DRIFT',s['file'])
assert len(list((P/'original_lingo').rglob('*.lasm')))==38
score=json.loads((P/'android_studio/app/src/main/assets/data.json').read_text())
assert len(score['frames'])==363 and score['saved_sprite_count']==4439
assert all('source_weapon_init_cp185.js' not in p for p in pre), 'Prior baseline already includes CP185 adapter?'
m,c=preservation();assert not m and c==allowed,('POST_TEST_INHERITANCE_DRIFT',m,c)
results={
 'checkpoint':185,'audited_at_utc':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),
 'inherited_cp184_manifest_files':len(pre),'inherited_byte_identical':len(pre)-len(c),
 'intentional_modified_inherited':c,'missing_inherited':m,
 'original_lingo_scripts':38,'original_declared_handlers':118,'original_main_score_frames':363,
 'original_S1_S2_stage_source_data_integrity':True,'inherited_cp184_validation_runs':44,
 'new_cp185_test_commands':len(additional),'new_cp185_test_groups':6,
 'new_cp185_syntax_checks':2,'source_validation_runs_including_new':44+len(additional)+2,
 'new_cp185_tests':checks,
 'original_frame114_weaponinit_slots':[5,6],
 'original_frame114_weaponbuttons':[30,31,32],
 'original_frame130_attackbuttons':[31,32],
 'original_frame130_continueinit_slots':[51],
 'non_tie_reachable_original_frame':130,
 'tie_reached_original_winner_frame':146,
 'attack_clicked_reached_original_frame':131,
 'non_tie_next_missing_callback':'Scripts/BehaviorScript 16 - AttackScript.ls:exitFrame',
 'after_attack_click_next_missing_callback':'Scripts/BehaviorScript 19 - Continue Fight script.ls:exitFrame',
 'source_weaponinit_new_ported':True,'source_continue_new_ported':True,
 'reused_cp175_frame_exit_loop':True,'reused_cp176_weapon_and_attack_handlers':True,
 'source_battle_armor_committed_to_grid':False,'native_Adobe_Director7_event_order_certified':False,
 'native_Flash_scaleMode_verified':False,'research_stage_mode':'#showAll (explicitly experimental)',
 'modern_android_apk_built':False,'android_foldable_tested':False
}
(P/'CP185_AUDIT_RESULTS.json').write_text(json.dumps(results,indent=2)+'\n')
files={str(q.relative_to(P)):q for q in P.rglob('*') if q.is_file() and q.name!='CP185_FILE_MANIFEST.json'}
(P/'CP185_FILE_MANIFEST.json').write_text(json.dumps({'checkpoint':185,'files':{name:{'sha256':sha(q),'size':q.stat().st_size} for name,q in sorted(files.items())}},indent=2)+'\n')
print('CP185 PASS:',results['source_validation_runs_including_new'],'checks;',results['inherited_byte_identical'],'/',len(pre),'inherited byte-identical, original sources intact')
