#!/usr/bin/env python3
"""CP184: original source score + native SWF-derived candidate stage frames.

Four explicit Flash scale modes are emitted; no mode is labeled Director-authentic.
The opted-in research provider uses showAll because original gameplay comparison favors it;
this is a hypothesis, not an authentic captured Director bitmap.
"""
from __future__ import annotations
from pathlib import Path
import sys, hashlib, json, struct, base64, io, zlib
from PIL import Image
import cairosvg
P=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(P/'tools'))
from render_original_flash import parse_swf,compose_svg
sha=lambda b:hashlib.sha256(b).hexdigest()
dir_bytes=(P/'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir').read_bytes()
assert sha(dir_bytes)=='1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c'
def native_chunk(idx,tag):
 pos=76+idx*20;n=struct.unpack('>I',dir_bytes[pos+4:pos+8])[0];offset=struct.unpack('>I',dir_bytes[pos+8:pos+12])[0]
 assert dir_bytes[pos:pos+4]==tag and dir_bytes[offset:offset+4]==tag
 assert struct.unpack('>I',dir_bytes[offset+4:offset+8])[0]==n
 return dir_bytes[offset+8:offset+8+n]
cast1=native_chunk(1941,b'CASt');cast2=native_chunk(1880,b'CASt')
assert len(cast1)==353 and len(cast2)==353
assert [i for i,(x,y) in enumerate(zip(cast1,cast2)) if x!=y]==[92]
assert cast1[92]==ord('1') and cast2[92]==ord('2')
assert cast1[153:157]==cast2[153:157]==b'FLSH'
assert cast1[157:161]==cast2[157:161]==struct.pack('>I',200)
flsh1=cast1[153:353];flsh2=cast2[153:353]
assert flsh1==flsh2
score=json.loads((P/'android_studio/app/src/main/assets/data.json').read_text())
recipes=json.loads((P/'reference/historical_cp84/CP83_363_FRAME_SOURCE_COMPOSITION_RECIPES.json').read_text())
pal=json.loads((P/'reference/historical_cp84/PALETTE_TIMELINE_AND_INK_FLAGS.json').read_text())
assert pal['source_score_sha256']=='4c22763228617a2d0c1cfd7cd5029db125fff2cbd7a4b8bdcc963a2f52f4c9f0'
assert len(score['frames'])==len(recipes['frames'])==363
assert pal['palette_runs'][0]['value']==-8 and pal['palette_runs'][0]['end_frame']>=104
out=P/'rendered/cp184';out.mkdir(parents=True,exist_ok=True)
mode_order=['exactFit','showAll','noBorder','noScale']
frames=[];encoded={};source_svg_hash={};encoded_adler={}
for frame,name,mem in [(103,'s1',138),(104,'s2',139)]:
 swf_path=P/f'reference/original_flash/{name}.swf';swf=parse_swf(swf_path);svg,_=compose_svg(swf)
 actual=score['frames'][str(frame)];recipe=recipes['frames'][str(frame)];
 assert len(actual)==len(recipe)==1 and actual[0]['slot']==recipe[0]['channel']==1
 sp=actual[0]
 assert (sp['member'],sp['cx'],sp['cy'],sp['ink'],sp['stretch'])==(mem,216,165,0,False)
 assert recipe[0]['member']==mem and recipe[0]['parent_ink']==0
 assert sp['w']>431 and sp['h']>=330
 left=sp['cx']-sp['w']/2;top=sp['cy']-sp['h']/2
 native_w=(swf['bounds'][1]-swf['bounds'][0])/20;native_h=(swf['bounds'][3]-swf['bounds'][2])/20
 assert (native_w,native_h)==(431.1,329.0) and swf['frame_count']==1
 inner=svg[svg.index('>')+1:-6]
 modes=[]
 for mode in mode_order:
  if mode=='exactFit':sx,sy=sp['w']/native_w,sp['h']/native_h
  elif mode=='showAll':sx=sy=min(sp['w']/native_w,sp['h']/native_h)
  elif mode=='noBorder':sx=sy=max(sp['w']/native_w,sp['h']/native_h)
  else:sx=sy=1.0
  cx=left+(sp['w']-native_w*sx)/2;cy=top+(sp['h']-native_h*sy)/2
  # Stage full-size saved score image: single full-covering Xtra sprite, copy ink 0.
  stage=f'<svg xmlns="http://www.w3.org/2000/svg" width="432" height="330" viewBox="0 0 432 330"><defs><clipPath id="clip"><rect x="{left}" y="{top}" width="{sp["w"]}" height="{sp["h"]}"/></clipPath></defs><g clip-path="url(#clip)"><rect x="{left}" y="{top}" width="{sp["w"]}" height="{sp["h"]}" fill="#{swf["background"][0]:02x}{swf["background"][1]:02x}{swf["background"][2]:02x}"/><g transform="translate({cx:.12f},{cy:.12f}) scale({sx:.12f},{sy:.12f})">{inner}</g></g></svg>'
  image=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=stage.encode(),output_width=432,output_height=330))).convert('RGBA')
  assert image.size==(432,330)
  fn=f'frame{frame}_{name}_{mode}.png';image.save(out/fn)
  raw=image.tobytes()
  assert all(raw[i]==255 for i in range(3,len(raw),4)),('unexpected transparent pixel',frame,mode)
  # deterministic lossless RLE RGBA, runs with 16-bit length plus 4-byte pixel.
  stream=bytearray();pos=0
  while pos<len(raw):
   px=raw[pos:pos+4];run=1
   while run<65535 and pos+4*run<len(raw) and raw[pos+4*run:pos+4*run+4]==px:run+=1
   stream.extend(struct.pack('>H',run));stream.extend(px);pos+=run*4
  decoded=bytearray()
  for k in range(0,len(stream),6):decoded.extend(stream[k+2:k+6]*int.from_bytes(stream[k:k+2],'big'))
  assert decoded==raw
  modes.append({'name':mode,'stage_png':fn,'sha256':sha(raw),'png_sha256':sha((out/fn).read_bytes()),'x':cx,'y':cy,'sx':sx,'sy':sy,'fidelity':'CANDIDATE_SOURCE_VECTOR_UNCERTIFIED_DIRECTOR_SCALEMODE'})
  if mode=='showAll': encoded[str(frame)]=base64.b64encode(stream).decode();encoded_adler[str(frame)]=format(zlib.adler32(raw)&0xffffffff,'08x');source_svg_hash[str(frame)]=sha(svg.encode())
 frames.append({'frame':frame,'swf':name,'swf_sha256':swf['sha256'],'resource_cast_member':mem,'score_rect':{'x':left,'y':top,'width':sp['w'],'height':sp['h']},'source_viewport':[native_w,native_h], 'score_ink':0,'source_palette_instruction':-8,'all_source_layers_known':True,'modes':modes})
report={'checkpoint':184,'evidence':{'original_dir_sha256':sha(dir_bytes),'s1_cast_sha256':sha(cast1),'s2_cast_sha256':sha(cast2),'shared_FLSH_200bytes_sha256':sha(flsh1),'shared_flash_options_byte_equal':True,'native_FLSH_scaleMode_byte_index':'UNRESOLVED_NO_DOCUMENTED_SERIALIZATION_MAP','source_score_sha256':pal['source_score_sha256'],'prior_cp84_recipes_reused':True,'prior_cp84_palette_witness_reused':True},'source_consistent_frames':frames,'default_candidate':'showAll','default_mode_certification':'NOT_NATIVE_DIRECTOR_VERIFIED','native_director_pixel_parity':False,'original_video_evidence':'original 31.9-32.2s gameplay favors showAll or noScale over exactFit, not decisive','explicit_runtime_opt_in_required':True}
(P/'CP184_STAGE_EVIDENCE.json').write_text(json.dumps(report,indent=2)+'\n')
# A transport-only image buffer. All art generated from unchanged s1/s2 SWF using the same CP183 parser.
js='/* Generated from unchanged original s1/s2 using source score and native RIFX cast hashes.\n * These are SOURCE-BACKED RESEARCH CANDIDATES, not certified Adobe Director stage.pictures. */\n(function(root){"use strict";\nconst data={\n'
for f,value in encoded.items():js+=f'  "{f}":"{value}",\n'
js+='};\nroot.GundamCP184EncodedStage=Object.freeze({format:"RLE_RGBA_6BYTES",width:432,height:330,mode:"showAll",sourceScoreSha:"'+pal['source_score_sha256']+'",frames:Object.freeze(data),rgbaAdler:Object.freeze('+json.dumps(encoded_adler)+'),rgbaSha:Object.freeze({'+','.join(f'"{f}":"{next(v["sha256"] for v in frames[int(f)==104]["modes"] if v["name"]=="showAll")}"' for f in encoded)+'})});\n})(typeof window!=="undefined"?window:globalThis);\n'
(P/'android_studio/app/src/main/assets/source_stage_pixels_cp184.js').write_text(js)
print('CP184 generated native score candidate frames 103,104 in 4 explicit modes. showAll research buffers encoded losslessly; Director scaling unresolved.')
