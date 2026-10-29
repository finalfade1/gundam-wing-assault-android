#!/usr/bin/env python3
"""CP187 independent preservation regression and original-source gate audit."""
from pathlib import Path
import hashlib,json,subprocess,time,sys,zipfile
P=Path(__file__).resolve().parents[1]
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
cp186=json.loads((P/'CP186_FILE_MANIFEST.json').read_text())['files']

def preservation():
 missing=[];changed=[]
 for name,attributes in cp186.items():
  f=P/name
  if not f.is_file():missing.append(name)
  elif sha(f)!=attributes['sha256']:changed.append(name)
 return missing,changed
assert preservation()==([],['android_studio/app/src/main/assets/index.html']),preservation()
for name in ['CP186_FILE_MANIFEST.json','CP186_AUDIT_RESULTS.json']:
 assert (P/name).is_file()
# Running previous audits regenerates their own report+manifest, even after
# correct tests. Preserve the original artifacts exactly as originally saved.
preserved={x:(P/x).read_bytes() for x in ['CP186_FILE_MANIFEST.json','CP186_AUDIT_RESULTS.json']}
try:
 r=subprocess.run([sys.executable,'tools/audit_cp186.py'],cwd=P,capture_output=True,text=True,timeout=360)
 assert r.returncode==0,(r.stdout[-1200:],r.stderr[-1500:])
 print(r.stdout.strip().splitlines()[-1])
finally:
 for x,v in preserved.items():(P/x).write_bytes(v)
assert preservation()==([],['android_studio/app/src/main/assets/index.html']),preservation()
checks=52
for t in ['tests/verify_cp187_routing.js','tests/verify_cp187_dom.js']:
 r=subprocess.run(['node',t],cwd=P,capture_output=True,text=True,timeout=100)
 assert r.returncode==0,(t,r.stdout[-1200:],r.stderr[-1400:]);checks+=1
 print(r.stdout.strip().splitlines()[-1])
for t in ['android_studio/app/src/main/assets/source_event_routing_cp187.js',
          'android_studio/app/src/main/assets/source_event_routing_cp187_ui.js']:
 r=subprocess.run(['node','--check',t],cwd=P,capture_output=True,text=True,timeout=15)
 assert r.returncode==0,(t,r.stderr);checks+=1;print('PASS syntax',t)
assert checks==56
# Explicit audit of original source witnesses and bindings.
originals=[
 ('original_lingo/Scripts/BehaviorScript 19 - Continue Fight script.ls','2d54023e840d8b3aef1b7df3c67e6bcc8199a44464c9c9cc3c391ade807f5014'),
 ('original_lingo/Scripts/BehaviorScript 18 - Back to the grid Script.ls','c10a74b09dbf417cf0a83802723dc40a4d69cd1737fac445ad8795eff49518b7'),
 ('original_lingo/Scripts/BehaviorScript 20 - Showall.ls','5c5e6151e606a2dac220f01d33ccebdbdfa75ab63a1b38c84afdb53579c7188f'),
 ('reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr','7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa')]
for name,value in originals:assert sha(P/name)==value,('ORIGINAL_HASH_CHANGED',name)
assert 'sendSprite(51, #BattleOver)' in (P/'original_lingo/Scripts/MovieScript 1 - Start Script.ls').read_text()
assert 'if Cycle > 30 then' in (P/'original_lingo/Scripts/BehaviorScript 19 - Continue Fight script.ls').read_text()
assert 'go("GridPlay")' in (P/'original_lingo/Scripts/BehaviorScript 18 - Back to the grid Script.ls').read_text()
assert preservation()==([],['android_studio/app/src/main/assets/index.html'])
result={
 'checkpoint':187,'audited_at_utc':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),
 'published_cp186_manifest_files':len(cp186),'identical_inherited_files':len(cp186)-1,
 'changed_inherited_files':['android_studio/app/src/main/assets/index.html'],
 'prior_validation_runs':52,'new_integration_test_commands':1,'new_dom_test_commands':1,
 'new_js_syntax_checks':2,'total_passed_validation_runs':checks,
 'new_behavior_test_groups':7,
 'original_source_verified':True,'original_Lingo_scripts_preserved':38,
 'cp175_runtime_source_unchanged':True,'cp168_damage_source_unchanged':True,'cp170_commit_source_unchanged':True,
 'battleOver_delivered_only_on_source_neutralization':True,
 'score149_sprite_timer_advances_in_optin_mode':True,
 'research_lethal_auto_choice_frame150_reached':True,
 'original_frame150_showall_reused':True,'research_score165_reached':True,
 'grid_armor_committed':False,'returned_to_grid89':False,'nativeDirector7ParityVerified':False,
 'historical_flash_scalemode_certified':False,'modern_android_apk_built':False}
(P/'CP187_AUDIT_RESULTS.json').write_text(json.dumps(result,indent=2)+'\n')
files={str(f.relative_to(P)):f for f in P.rglob('*') if f.is_file() and f.name!='CP187_FILE_MANIFEST.json'}
(P/'CP187_FILE_MANIFEST.json').write_text(json.dumps({'checkpoint':187,'files':{x:{'sha256':sha(f),'size':f.stat().st_size} for x,f in sorted(files.items())}},indent=2)+'\n')
print('CP187 AUDIT PASSED:',checks,'validation runs; inherited files',len(cp186)-1,'/',len(cp186))
