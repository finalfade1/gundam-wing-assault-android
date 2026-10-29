#!/usr/bin/env python3
import sys,hashlib,json,subprocess,tempfile,shutil
from pathlib import Path
from PIL import Image
P=Path(__file__).resolve().parents[1];sys.path.insert(0,str(P/'tools'))
from render_original_flash import parse_swf,compose_svg,SWFUnsupported,source_score_stage_projection
sha=lambda x:hashlib.sha256(x).hexdigest()
reports=json.loads((P/'reports/CP183_SOURCE_RENDER_AUDIT.json').read_text())
assert len(reports)==2
original=json.loads((P/'CP182_ORIGINAL_DIR_RECOVERY.json').read_text())
for entry,expected_n,expected_placements in zip(reports,['s1','s2'],[40,34]):
 name=entry['name'];assert name==expected_n
 data=(P/f'reference/original_flash/{name}.swf').read_bytes()
 assert entry['original_sha256']==sha(data)
 assert len(data) in (987,883)
 swf=parse_swf(P/f'reference/original_flash/{name}.swf')
 assert swf['bounds']==(0,8622,0,6580)
 assert swf['fps']==12 and swf['frame_count']==1
 assert len(swf['characters'])==7
 assert swf['characters'][7]['type']=='sprite' and len(swf['characters'][7]['instances'])==expected_placements
 assert sum(o['type']=='shape' for o in swf['characters'].values())==6
 assert all(len(swf['characters'][j]['edges'])==1 for j in (2,3,4,5,6))
 assert sorted(swf['characters'][j]['lines'][1][0] for j in (2,3,4,5,6))==[20,40,80,160,200]
 assert all(i['cx']==((256,256,256,102),(0,0,0,0)) for i in swf['characters'][7]['instances'])
 assert swf['scene'][1]['cx']==((23,23,23,256),(46,139,232,0))
 png=(P/f'rendered/{name}.png').read_bytes();asset=(P/f'android_studio/app/src/main/assets/original_{name}_cp183.png').read_bytes()
 assert png==asset
 assert entry['png_sha256']==sha(png)
 img=Image.open(P/f'rendered/{name}.png').convert('RGBA')
 assert img.size==(432,330)
 assert img.getpixel((0,0))==(0,0,102,255)
 assert img.getchannel('A').getextrema()==(255,255)
 assert img.getpixel((200,200)) != (0,0,102,255)
 svg=(P/f'rendered/{name}.svg').read_text()
 assert '#45a2ff' in svg and 'fill-rule="nonzero"' in svg
 assert svg.count('data-depth=')==expected_placements+2
 assert (P/f'android_studio/app/src/main/assets/original_{name}_cp183.svg').read_text()==svg
 score=entry['score_stage_projection'];frame=103 if name=='s1' else 104
 assert score['frame']==frame and score['member']==(138 if name=='s1' else 139)
 assert score['score_sprite']['w']==(585 if name=='s1' else 533)
 assert score['score_sprite']['h']==(333 if name=='s1' else 331)
 assert score['score_sprite']['cx']==216 and score['score_sprite']['cy']==165
 assert score['native_score_rect'][0]<0 and score['native_score_rect'][1]<0
 stage=(P/f'rendered/frame{frame}_{name}_stage_candidate.png').read_bytes()
 assert sha(stage)==score['png_sha256']
 assert stage==(P/f'android_studio/app/src/main/assets/original_frame{frame}_source_geometry_cp183.png').read_bytes()
 assert Image.open(P/f'rendered/frame{frame}_{name}_stage_candidate.png').size==(432,330)
 assert stage!=png
 if shutil.which('inkscape'):
  with tempfile.TemporaryDirectory() as tmp:
   out=Path(tmp)/'independent.png'
   t=subprocess.run(['inkscape',str(P/f'rendered/{name}.svg'),'--export-filename='+str(out)],capture_output=True,text=True,timeout=20)
   assert t.returncode==0,t.stderr
   assert Image.open(out).convert('RGBA').tobytes()==img.tobytes(),'TWO_RENDER_BACKENDS_DISAGREE'
 print('PASS:',name,'shapes=6, nested placements='+str(expected_placements),'source SWF geometry and transform and score geometry verified')
assert sha((P/'rendered/s1.png').read_bytes())!=sha((P/'rendered/s2.png').read_bytes())
assert sha((P/'rendered/frame103_s1_stage_candidate.png').read_bytes())!=sha((P/'rendered/frame104_s2_stage_candidate.png').read_bytes())
assert sha((P/'reference/original_flash/s1.swf').read_bytes())=='b4506e676f560ad93162c3ca7f64be5a2e6d54a271860598f4ee321adce06372'
assert sha((P/'reference/original_flash/s2.swf').read_bytes())=='573195f3cb3fbb0d5c492d9e2378d87426d3d4ea226cd19730fcd68f648249e9'
print('PASS: original SWF hashes, distinct native renderings, independent Inkscape parity, source-score frame103/104 projection')
