#!/usr/bin/env python3
"""Generate executable read-only evidence of original score sound and native FLSH option bytes."""
from pathlib import Path
import json,struct,hashlib,collections
R=Path(__file__).resolve().parents[1]
a=R/'android_studio/app/src/main/assets'; report=json.loads((R/'reports/CP201_NATIVE_SCORE_TEMPO_SOUND.json').read_text());rows=report['frames']
assert len(rows)==363 and report['handlerBindingCrossChecks']==21
assert all(row['tempo'] in (0,246) for row in rows)
assert rows[0]['tempoCuePoint']==20 and all(r['tempoCuePoint']==20 for r in rows[:259])
assert all(r['tempo']==0 for r in rows[259:])
# Authored tempo is not a count of callbacks: it is an intended frame rate; Lingo can loop the same frame.
payload={'basis':'Original .dir VWSC raw native bytes (Score D7 channel offsets), sha256 '+report['source_sha256'],
 'nativeScoreFps':20,'directorTempoCode':246,'tempoExplicitToFrame':259,'tempoInheritedFromFrame':260,
 'status':'AUTHORED_FRAME_RATE_AND_SAVED_SOUND_CHANNELS_ONLY; live Director7 scheduling unverified',
 'frames':{str(r['frame']):{'tempo':r['tempo'],'cue':r['tempoCuePoint'],'sound1':[r['sound1']['castLib'],r['sound1']['member']],
  'sound2':[r['sound2']['castLib'],r['sound2']['member']]} for r in rows}}
(a/'wing_native_score201.js').write_text('/* CP201: original VWSC binary main channels, exact saved Score values. */\n(function(root){\'use strict\';root.GundamNativeScore201='+json.dumps(payload,separators=(',',':'))+';})(typeof window!==\'undefined\'?window:globalThis);\n')
# Every original Flash member, complete FLSH settings record preserved without invented field names.
b=(R/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir').read_bytes();rec=[]
for idx in range(9000):
 p=76+20*idx
 if p+20>len(b):break
 if b[p:p+4]!=b'CASt':continue
 n,o=struct.unpack_from('>II',b,p+4)
 if o+8+n>len(b):continue
 d=b[o+8:o+8+n];k=d.find(b'FLSH')
 if k<0:continue
 assert d[k:k+4]==b'FLSH'
 expected_length=struct.unpack_from('>I',d,k+4)[0]
 # Larger original special case has 326 bytes, 4 others 200 bytes; keep its real length.
 assert k+expected_length<=len(d)
 raw=d[k:k+expected_length]
 rec.append({'castResourceIndex':idx,'nativeSettingRecordBytes':expected_length,'recordSha256':hashlib.sha256(raw).hexdigest(),
  'rawHex':raw.hex(), 'serialVersionWord':struct.unpack_from('>I',raw,8)[0],
  'flagVectorWords':list(struct.unpack_from('>5I',raw,140)) if len(raw)>=160 else []})
assert len(rec)==5
assert [x['castResourceIndex'] for x in rec]==[1321,1332,1880,1941,2012]
assert rec[2]['rawHex']==rec[3]['rawHex']
report2={'originalDirSha256':hashlib.sha256(b).hexdigest(), 'records':rec,
 'verified':['All five native original FLSH record bytes recovered','s1/s2 original settings are byte identical','Native Flash movie fps and ShowFrame counts preserved separately'],
 'notEstablished':['scaleMode enumeration/offset','loop flag/offset','directToStage flag/offset','quality flag/offset','Director7 native flash playback rendering and interpolation'],
 'doNotGuessEnum':True}
(R/'reports/CP201_NATIVE_FLSH_FULL_RECORDS.json').write_text(json.dumps(report2,indent=2)+'\n')
print('PASS 363 native score cells, 20-fps authored instruction, five complete original Flash Xtra records; xtra flags remain unclassified')
