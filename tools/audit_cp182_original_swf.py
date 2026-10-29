#!/usr/bin/env python3
"""Strict source SWF signature, frame and tag boundary census. NOT a renderer."""
import pathlib,struct,json
P=pathlib.Path(__file__).resolve().parents[1]
original=json.loads((P/'CP182_ORIGINAL_DIR_RECOVERY.json').read_text())
expected={'kaboom':(4,12,25,25),'LaserBeam':(1,12,2,1),'s1':(4,12,1,1),'s2':(4,12,1,1),'BanDai':(3,15,1,1)}

def tags(data,start,end,depth=0):
 assert depth<5
 p=start;seen=[];finished=False
 while p+2<=end:
  short=struct.unpack_from('<H',data,p)[0];p+=2
  code=short>>6;size=short&63
  if size==63:
   assert p+4<=end;size=struct.unpack_from('<I',data,p)[0];p+=4
  assert p+size<=end,(depth,code,p,size,end)
  body=data[p:p+size]
  if code in [12,59,82]:raise AssertionError('Original SWF action found')
  if code==39: # DefineSprite character ID, frame count, nested tags
   assert size>=4
   children=tags(body,4,size,depth+1)
   seen.extend([('nested:'+str(z[0]),z[1]) for z in children])
  seen.append((code,size));p+=size
  if code==0:
   finished=True
   break
 assert finished,'No SWF End tag'
 assert p==end,('SWF trailing undecoded data',depth,p,end)
 return seen

out=[]
for entry in original['recovered_embedded_SWF_resources']:
 name=entry['name'];data=(P/entry['file']).read_bytes()
 assert data[:3]==b'FWS' and data[3]==expected[name][0]
 assert struct.unpack_from('<I',data,4)[0]==len(data)
 nbits=data[8]>>3
 rect_bytes=(5+4*nbits+7)//8
 pos=8+rect_bytes
 fps=struct.unpack_from('<H',data,pos)[0]/256;frames=struct.unpack_from('<H',data,pos+2)[0]
 assert fps==expected[name][1] and frames==expected[name][2],(name,fps,frames)
 alltags=tags(data,pos+4,len(data));show=sum(k==1 for k,l in alltags)
 assert show==expected[name][3],(name,show)
 record={'name':name,'version':data[3],'fps':fps,'declaredFrames':frames,
 'showFrames':show,'shapeTags':sum(k in [2,22,32,46,83] for k,l in alltags),
 'nestedSpriteTags':sum(k==39 for k,l in alltags),'nativeByteLength':len(data)}
 out.append(record)
(P/'CP182_ORIGINAL_SWF_TAG_AUDIT.json').write_text(json.dumps({'checkpoint':182,
 'source':'uncompressed original .dir XMED bytes','nativeSwfs':out,
 'authoredActionCodeFound':False,'originalPixelsRendered':False},indent=2)+'\n')
print('CP182 recovered native FWS tag boundary census PASS:',[(a['name'],a['showFrames']) for a in out])
