#!/usr/bin/env python3
"""Evidence-bound fix for CP85 GuardBotScript hash collision with internal score script 30."""
import zipfile,csv,io,hashlib,json,pathlib
base=pathlib.Path(__file__).resolve().parents[1]
zpath=pathlib.Path('/mnt/data/gundam_recovery/Gundam_Wing_Checkpoint_70_Bytecode_CFG_SOURCE_ONLY.zip')
name='checkpoint70/results56/SPRITE_BEHAVIOR_FRAME_BINDINGS.csv'
local=base/'historical_reference/cp70_native_binding_witness.csv'
assert local.exists(), 'CP70 original native binding witness must ship with CP177'
raw=local.read_bytes()
if zpath.exists():
    with zipfile.ZipFile(zpath) as z:
        assert z.read(name)==raw,'CP70 preserved witness differs from archive'
records=list(csv.DictReader(io.StringIO(raw.decode('utf-8'))))
orig=[r for r in records if r['frame']=='89' and r['channel']=='sprite' and r['sprite_slot'] in ('104','105','106')]
assert len(orig)==3 and {int(r['sprite_slot']) for r in orig}=={104,105,106}
assert all(r['script_library']=='2' and r['script_member']=='30' and r['script_name']=='GuardBotScript' for r in orig)
for o in orig: assert o['detail_start']=='89' and o['detail_end']=='89'
cat=json.loads((base/'CP175_SOURCE_HANDLER_CATALOG.json').read_text())
guard=next(x for x in cat['scripts'] if x['file']=='Scripts/BehaviorScript 30 - GuardBotScript.ls')
internal=next(x for x in cat['scripts'] if x['file']=='Internal/BehaviorScript 30.ls')
assert guard['sha256']!=internal['sha256']
old=json.loads((base/'android_studio/app/src/main/assets/behavior85.json').read_text())
for o in orig:
    b=next(x for x in old['bindings']['89'] if x['slot']==int(o['sprite_slot']))
    assert b['script_member']==30 and b['script_name']=='GuardBotScript' and b['source_sha256']==internal['sha256']
result={'issue':'CP85 SHA collision — cast library 1 internal BehaviorScript30 versus library 2 GuardBotScript30',
 'recovered_archive':zpath.name,'recovered_archive_sha256':hashlib.sha256(zpath.read_bytes()).hexdigest() if zpath.exists() else None,
 'source_csv':name,'source_csv_sha256':hashlib.sha256(raw).hexdigest(),
 'source_script_library':2,'source_script_member':30,'wrong_cp85_hash':internal['sha256'],
 'verified_guard_source_hash':guard['sha256'],'authoritative_source_file':guard['file'],
 'correction_scope':'Only native frame89 sprite bindings 104,105,106; never original DCR or CP85 files',
 'rows':orig,'director_runtime_validated':False}
(base/'CP177_GUARD_BINDING_RECOVERY.json').write_text(json.dumps(result,indent=2)+'\n')
js='window.GundamCP177GuardBindingEvidence='+json.dumps(result,separators=(',',':'))+';\n'
(base/'android_studio/app/src/main/assets/original_guard_binding_evidence_cp177.js').write_text(js)
print('RECOVERED CP70 ORIGINAL CAST LIBRARY 2 source binding for sprites 104,105,106')
