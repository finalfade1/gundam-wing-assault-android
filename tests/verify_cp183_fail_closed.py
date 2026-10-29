#!/usr/bin/env python3
from pathlib import Path
import tempfile,sys
P=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(P/'tools'))
from render_original_flash import parse_swf,SWFUnsupported
for name in ['s1','s2']:
 d=(P/f'reference/original_flash/{name}.swf').read_bytes()
 mutants=[('bad_length',d[:4]+(len(d)+1).to_bytes(4,'little')+d[8:]),('truncation',d[:-3]),('bad_magic',b'ABC'+d[3:]),('changed_version',d[:3]+b'\x05'+d[4:]),('unsupported_tag',d[:-2]+b'\x80\x02')]
 for label,data in mutants:
  with tempfile.TemporaryDirectory() as tmp:
   fp=Path(tmp)/(name+'.swf');fp.write_bytes(data)
   try:parse_swf(fp)
   except (ValueError,SWFUnsupported):pass
   else:raise AssertionError((name,label,'mutant unexpectedly rendered'))
print('PASS: 10 damaged/unsupported native FWS mutations all refuse to render')
