from pathlib import Path
import struct,zlib
root=Path(__file__).resolve().parents[1]
assert (root/'reference/original_flash').exists()
expected={'kaboom.swf':(12,25,25),'s1.swf':(12,1,1),'s2.swf':(12,1,1),'BanDai.swf':(15,1,1),'LaserBeam.swf':(12,2,1)}
for name,(rate,num,show) in expected.items():
 b=(root/'reference/original_flash'/name).read_bytes();assert b[:3] in (b'FWS',b'CWS')
 data=zlib.decompress(b[8:]) if b[:3]==b'CWS' else b[8:]
 nb=data[0]>>3;pos=(5+4*nb+7)//8
 fps=int.from_bytes(data[pos:pos+2],'little')/256;frames=int.from_bytes(data[pos+2:pos+4],'little');pos+=4
 showframes=0
 while pos<len(data):
  hdr=int.from_bytes(data[pos:pos+2],'little');pos+=2;t=hdr>>6;n=hdr&63
  if n==63:n=int.from_bytes(data[pos:pos+4],'little');pos+=4
  if t==1:showframes+=1
  pos+=n
  if t==0:break
 assert (fps,frames,showframes)==(rate,num,show),(name,fps,frames,showframes)
 print(name, 'source fps',fps,'declared frames',frames,'actual ShowFrame',showframes)
print('PASS: all five original SWF header and ShowFrame schedules')
