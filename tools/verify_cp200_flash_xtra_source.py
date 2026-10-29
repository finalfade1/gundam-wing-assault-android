#!/usr/bin/env python3
"""CP200 source-byte proof: configuration shared by s1/s2, not decoded."""
from pathlib import Path
import struct,hashlib,json
R=Path(__file__).resolve().parents[1]
b=(R/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir').read_bytes()
assert hashlib.sha256(b).hexdigest()=='1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c'
def chunk(idx):
 p=76+idx*20;tag=b[p:p+4];n,o=struct.unpack('>II',b[p+4:p+12]);assert b[o:o+4]==tag
 assert struct.unpack('>I',b[o+4:o+8])[0]==n
 return b[o+8:o+8+n]
a,z=chunk(1941),chunk(1880)
assert len(a)==len(z)==353
assert [i for i,(x,y) in enumerate(zip(a,z)) if x!=y]==[92]
assert a[153:157]==z[153:157]==b'FLSH'
assert struct.unpack('>I',a[157:161])[0]==200
assert a[153:353]==z[153:353]
swf=json.loads((R/'CP182_ORIGINAL_SWF_TAG_AUDIT.json').read_text())
by={v['name']:v for v in swf['nativeSwfs']}
assert by['s1']['showFrames']==by['s2']['showFrames']==1
assert by['kaboom']['showFrames']==25 and by['kaboom']['fps']==12
assert by['LaserBeam']['showFrames']==1 and by['LaserBeam']['declaredFrames']==2
report={'source':'original uncompressed Director RIFX project',
 's1_s2_FLSH_option_bytes_equal':True,'FLSH_record_bytes':200,
 'FLSH_SHA256':hashlib.sha256(a[153:353]).hexdigest(),
 'nativeFlashMovieFrameCountsVerified':{k:{'fps':v['fps'],'declaredFrames':v['declaredFrames'],'physicalShowFrames':v['showFrames']} for k,v in by.items()},
 'originalScaleModeNumericDecoded':False,'originalLoopFlagDecoded':False,
 'originalDirectToStageFlagDecoded':False,
 'originalDirector7XtraRenderingConfirmed':False,
 'remark':'Physical native SWF content confirmed; Director 7 Flash Asset Xtra settings and in-process playback still require a historical runtime probe.'}
out=R/'reports/CP200_FLASH_XTRA_SOURCE_EVIDENCE.json'
out.write_text(json.dumps(report,indent=2)+'\n')
print('PASS CP200 original Director source FLSH 200-byte parity, SWF ShowFrame bounds, unresolved behavior labeled')
