#!/usr/bin/env python3
"""Reuse CP55/CP93 recovered *original-score* frame action map. No guesses."""
from pathlib import Path
import re,zipfile,json,hashlib
p=Path(__file__).resolve().parents[1]
archive=Path('/mnt/data/gundam_recovery/Gundam_Wing_Checkpoint_93_Full_Implementation_2.zip')
if not archive.exists():raise SystemExit('Need CP93 full source archive from Library')
with zipfile.ZipFile(archive) as z:
 b=z.read('checkpoint93/results/EVENT_FRAME_INTERVALS.json')
data=json.loads(b)
assert data['frame_count']==363
assert data['raw_vwsc_sha256']=='4c22763228617a2d0c1cfd7cd5029db125fff2cbd7a4b8bdcc963a2f52f4c9f0'
cat=json.loads((p/'CP175_SOURCE_HANDLER_CATALOG.json').read_text())
res=[]; byframe={}
for entry in data['main_frame_script_intervals']:
 assert 1<=entry['start']<=entry['end']<=363,entry
 lib,mem=entry['cast'];src=entry['source_script']
 candidates=[s for s in cat['scripts'] if s['member']==mem and s['kind']=='BehaviorScript' and Path(s['file']).name==src]
 assert len(candidates)==1,(src,candidates)
 original=candidates[0]
 assert hashlib.sha256((p/'original_lingo'/original['file']).read_bytes()).hexdigest()==original['sha256']
 for frame in range(entry['start'],entry['end']+1):
  record={'frame':frame,'cast_lib':lib,'script_member':mem,'script_file':original['file'],
         'source_sha256':original['sha256'],'available_handlers':original['handlers'],
         'script_detail_index':entry['script_detail_index'],
         'native_saved_assignment':True,'original_runtime_callback_verified':False}
  assert str(frame) not in byframe
  byframe[str(frame)]=record
 res.append({'first':entry['start'],'last':entry['end'],'script_member':mem})
assert len(res)==20
assert all(x in byframe for x in ('114','126','130','149'))
map={'basis':'Original VWSC native script span identification recovered in CP55, preserved CP93',
     'historic_Director_playback_certified':False,'vwsc_sha256':data['raw_vwsc_sha256'],
     'upstream_evidence_sha256':hashlib.sha256(b).hexdigest(),
     'score_frame_actions':byframe,'count':len(byframe),'interval_count':len(res)}
(p/'CP175_ORIGINAL_SCORE_ACTION_MAP.json').write_text(json.dumps(map,indent=2)+'\n')
(p/'android_studio/app/src/main/assets/source_score_actions_cp175.js').write_text(
 "/* Original score action IDs: CP55->CP93 original VWSC; 20 authored assignments. */\n(function(root){'use strict';root.GundamCP175OriginalScoreActions="+json.dumps(map,sort_keys=True,separators=(',',':'))+";})(typeof window!=='undefined'?window:globalThis);\n")
print('Recovered original score action assignments',len(res),'frames',sorted(int(x) for x in byframe))
