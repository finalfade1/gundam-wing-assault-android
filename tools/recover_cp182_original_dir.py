#!/usr/bin/env python3
"""Recover exact original SWF payloads & named cast library from owner RIFX/MV93.
Uses mmap entries rather than binary signature proximity or fake media.
"""
from pathlib import Path
import hashlib,struct,json
P=Path(__file__).resolve().parents[1]
file=P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir'
x=file.read_bytes()
SHA=lambda b:hashlib.sha256(b).hexdigest()
assert len(x)==1244550 and SHA(x)=='1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c'
assert x[:4]==b'RIFX' and x[8:12]==b'MV93' and x[44:48]==b'mmap'
# imap points at mmap in the uncompressed native movie.
assert struct.unpack('>I',x[24:28])[0]==44
base=76

def get(index,tag):
 p=base+index*20
 actual,length,offset=x[p:p+4],*struct.unpack('>II',x[p+4:p+12])
 assert actual==tag,(index,actual,tag)
 assert x[offset:offset+4]==tag and struct.unpack('>I',x[offset+4:offset+8])[0]==length
 return x[offset+8:offset+8+length],offset,length

# Exact original CP67 independently mapped XMED indices (not inferred by order).
names={'kaboom':3158,'LaserBeam':3160,'s1':3178,'s2':3180,'BanDai':3194}
rec=[]
for name,index in names.items():
 payload,offset,length=get(index,b'XMED')
 assert len(payload)>=12
 assert struct.unpack('>I',payload[:4])[0]==length
 assert struct.unpack('>I',payload[4:8])[0]==1
 swflen=struct.unpack('>I',payload[8:12])[0]
 swf=payload[12:]
 assert swf.startswith(b'FWS') and len(swf)==swflen and struct.unpack('<I',swf[4:8])[0]==len(swf)
 out=P/f'reference/original_flash/{name}.swf';out.write_bytes(swf)
 rec.append({'name':name,'mmap_index':index,'XMED_chunk_file_offset':offset,
  'XMED_payload_bytes':length,'swf_length':len(swf),'swf_sha256':SHA(swf),
  'swf_version':swf[3], 'file':str(out.relative_to(P))})
# Native cast directory MCsL index: 3355. This *is the original fourth cast*,
# not a speculative standalone Strobes.cst.
raw,offset,length=get(3355,b'MCsL')
assert length==161
assert struct.unpack('>I',raw[4:8])[0]==4
names_src=['Internal','Scripts','Sound','Strobes']
counts=[157,52,11,0]
for i,name in enumerate(names_src,1):
 token=bytes([len(name)])+name.encode('ascii')
 assert raw.count(token)==1,(name,raw)
 pos=raw.index(token)
 assert raw[pos+len(token)+8]==i,(name,raw[pos:pos+35].hex())
 assert struct.unpack('>H',raw[pos+len(token)+5:pos+len(token)+7])[0]==counts[i-1]
# There is no cast list for cast 4 in the saved CP75 bitmap catalogs because
# that library starts empty. Its identity is directly proved by MCsL.
manifest={'checkpoint':182,'source_file':str(file.relative_to(P)),'source_dir_sha256':SHA(x),
 'MCsL_resource_index':3355,'MCsL_file_offset':offset,'MCsL_sha256':SHA(raw),
 'native_cast_libraries':[{'name':name,'cast_number':i,'cast_member_count':counts[i-1],'evidence':'MCsL'} for i,name in enumerate(names_src,1)],
 'original_named_strobes_cast_verified':True,'native_strobes_cast_initial_members':0,
 'external_Strobes_cast_required':False,'recovered_embedded_SWF_resources':rec,
 'director_flash_runtime_pixel_parity_certified':False}
(P/'CP182_ORIGINAL_DIR_RECOVERY.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('Original uncompressed Director .dir verified; casts:',[(i,n) for i,n in enumerate(names_src,1)],'; SWFs:',[(r['name'],r['swf_length']) for r in rec])
