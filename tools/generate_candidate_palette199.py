"""Generate clearly labeled *candidate* RGB maps from original indexed BITD PNGs.

The 8-bit PNG grayscale channel is source INDEX (CP84 extraction), not color.
Palette model uses the classic Director Mac/system index ordering (Director 4
Mac built-in palette as documented by ScummVM graphics-data.h), with the web-
safe cube, colored ramps, and black at 255. The game's native -8 Web216
mapping/tail and actual Director7 palette remap are NOT independently proven.
No ScummVM source code is redistributed; only derived color data is emitted.
"""
import json,subprocess
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/'android_studio/app/src/main/assets'
OUT=ASSETS/'assets/palette199';OUT.mkdir(exist_ok=True)
MEMBERS=json.loads(subprocess.check_output(['node','-e',
 'global.window=global;require(process.argv[1]);process.stdout.write(JSON.stringify(global.SOURCE_84.members))',str(ASSETS/'data.js')]))
# 215 web-safe RGB combinations, with black (0,0,0) reserved for index 255.
L=[(255-51*(i//36),255-51*((i%36)//6),255-51*(i%6)) for i in range(215)]
for channel in range(3):
 for level in (238,221,187,170,136,119,85,68,34,17):
  triplet=[0,0,0];triplet[channel]=level;L.append(tuple(triplet))
for v in (238,221,187,170,136,119,85,68,34,17):L.append((v,v,v))
L.append((0,0,0));assert len(L)==256
assert L[0]==(255,255,255) and L[214]==(0,0,51)
assert L[215]==(238,0,0) and L[224]==(17,0,0)
assert L[225]==(0,238,0) and L[255]==(0,0,0)
count=0
for id,m in MEMBERS.items():
 if m.get('depth')!=8 or not m.get('indexed_RGB_is_just_numeric_index'):continue
 src=Image.open(ASSETS/m['asset']).convert('RGB');pix=list(src.getdata())
 assert all(r==g==b for r,g,b in pix),m['name']
 img=Image.new('RGB',src.size);img.putdata([L[r] for r,g,b in pix]);img.save(OUT/f'm{int(id):03d}_macweb_candidate.png',optimize=True);count+=1
assert count==79
(OUT/'palette_caveat.json').write_text(json.dumps({
 'source':'CP84 verified BITD numeric 8-bit index PNGs',
 'color_table_model':'Classic Director Mac/system palette (ScummVM Director4 reference), Web216-compatible first 215 entries, native Web216 system-color tail not certified',
 'reference':'https://github.com/scummvm/scummvm/blob/master/engines/director/graphics-data.h',
 'native_Web216_director7_certified':False,'native_system_mac_director7_certified':False,
 'palette_entries':L,'converted_bitmaps':count},indent=2))
print('PASS candidate indexed palette:',count,'bitmaps; direct palette lookups 215',L[215],'224',L[224],'255',L[255])
