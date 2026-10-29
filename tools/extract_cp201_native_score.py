#!/usr/bin/env python3
"""Decode original D7 VWSC Score main channel deltas, not screenshot/video guesses.
Reference: ScummVM engines/director/frame.cpp readMainChannelsD7,
engines/director/score.cpp loadFrames/readOneFrame (retrieved 2026-10-22).
Original resource bytes are not modified.
"""
from pathlib import Path
import struct, hashlib, json, collections
R=Path(__file__).resolve().parents[1]
DIR=R/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir'
b=DIR.read_bytes()
assert hashlib.sha256(b).hexdigest()=='1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c'
i=3358;p=76+i*20
assert b[p:p+4]==b'VWSC'
n,o=struct.unpack_from('>II',b,p+4)
assert b[o:o+4]==b'VWSC' and struct.unpack_from('>I',b,o+4)[0]==n
score=b[o+8:o+8+n]
assert hashlib.sha256(score).hexdigest()=='4c22763228617a2d0c1cfd7cd5029db125fff2cbd7a4b8bdcc963a2f52f4c9f0'
u32=lambda x:struct.unpack_from('>I',score,x)[0]
u16=lambda x:struct.unpack_from('>H',score,x)[0]
assert u32(8)==12
list_start=u32(8); nentries=u32(list_start); list_size=u32(list_start+4)
assert nentries==17198 and list_size==17199
idx=list_start+12; data_at=idx+4*list_size; off=u32(idx)
hdr=data_at+off
stream_size,frame1_off,num_frames,version,record_size,channel_count,display_count=struct.unpack_from('>IIIHHHH',score,hdr)
assert num_frames==363 and version==13 and record_size==48 and display_count==361
pos=hdr+20
main=bytearray(288)
rows=[]; changes=[]
for frame in range(1,364):
 beginning=pos
 size=u16(pos);pos+=2
 assert size>=2 and beginning+size<=len(score),(frame,size)
 end=beginning+size
 while pos<end:
  delta_size,delta_offset=struct.unpack_from('>HH',score,pos);pos+=4
  assert delta_size>=1 and delta_size<= end-pos,(frame,delta_size,delta_offset)
  payload=score[pos:pos+delta_size];pos+=delta_size
  a=max(0,delta_offset);z=min(288,delta_offset+delta_size)
  if a<z:main[a:z]=payload[a-delta_offset:z-delta_offset]
 assert pos==end,(frame,pos,end)
 tempo=main[54]; cue=struct.unpack_from('>H',main,52)[0]
 # D7: sound2 at 144-191, sound1 at 192-239. Either castLib/member==0 implies absent
 snd2=struct.unpack_from('>HH',main,144)
 snd1=struct.unpack_from('>HH',main,192)
 # main script action cast member
 script=struct.unpack_from('>HH',main,0)
 rows.append({'frame':frame,'tempo':tempo,'tempoCuePoint':cue,
  'sound1':{'castLib':snd1[0],'member':snd1[1]},'sound2':{'castLib':snd2[0],'member':snd2[1]},
  'mainScript':{'castLib':script[0],'member':script[1]},'scoreBytes':size})
 if frame==1 or any(rows[-1][key]!=rows[-2][key] for key in ('tempo','tempoCuePoint','sound1','sound2')):
  changes.append(rows[-1])
# independent source action map should match decoded frame scripts; compare all frames
mapping=json.loads((R/'CP175_ORIGINAL_SCORE_ACTION_MAP.json').read_text())['score_frame_actions']
verified=0
for key,item in mapping.items():
 frame=int(key);actual=rows[frame-1]['mainScript']
 assert actual['member']==item['script_member'],(frame,actual,item['script_member'])
 verified+=1
# sound and explicit tempo spans
spans=[]
for row in rows:
 typ='fps' if 1<=row['tempo']<=120 else ({0:'inherit',255:'waitSound1',254:'waitSound2',248:'waitClick',247:'delaySeconds',246:'setFps'}.get(row['tempo'],'videoOrUnsupported'))
 state=(row['tempo'],row['tempoCuePoint'],typ,tuple(row['sound1'].values()),tuple(row['sound2'].values()))
 if not spans or spans[-1]['key']!=state:spans.append({'start':row['frame'],'end':row['frame'],'key':state})
 else:spans[-1]['end']=row['frame']
for s in spans:
 t,c,kind,a,b=s.pop('key');s.update({'tempo':t,'cue':c,'kind':kind,'sound1':list(a),'sound2':list(b)})
report={'evidence':'D7 original 363-frame VWSC native main channel binary deltas; ScummVM frame.cpp D7 schema','source_sha256':hashlib.sha256(score).hexdigest(),
 'layout':{'resourceIndex':i,'numFrames':num_frames,'frameVersion':version,'spriteRecordSize':record_size,'numChannelsDisplayed':display_count,'scoreMainChannelBytes':288},
 'handlerBindingCrossChecks':verified,
 'tempoCounts':dict(collections.Counter(str(r['tempo']) for r in rows)),
 'sound1MemberCounts':dict(collections.Counter(str(r['sound1']['member']) for r in rows)),
 'sound2MemberCounts':dict(collections.Counter(str(r['sound2']['member']) for r in rows)),
 'tempoSoundSpans':spans,'tempoSoundChanges':changes,
 'frames':rows,'nativePlaybackCallbackOrderingProven':False}
out=R/'reports/CP201_NATIVE_SCORE_TEMPO_SOUND.json';out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps(report,indent=2)+'\n')
print('frames',len(rows),'scripts validated',verified,'tempo counts',report['tempoCounts'],'sound1 counts',report['sound1MemberCounts'],'sound2 counts',report['sound2MemberCounts'],'spans',len(spans))
for x in spans[:65]:print(x)
