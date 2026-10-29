#!/usr/bin/env python3
"""Inventory only actual recovered original Lingo source; never synthesize handlers."""
from pathlib import Path
import hashlib,json,re
p=Path(__file__).resolve().parents[1]
scripts=[]
for f in sorted((p/'original_lingo').rglob('*.ls')):
    m=re.match(r'(MovieScript|BehaviorScript|CastScript)\s+(\d+)',f.name)
    if not m: raise ValueError('Unknown script resource '+f.name)
    src=f.read_text(encoding='utf8')
    handlers=[x.group(1) for x in re.finditer(r'^\s*on\s+([A-Za-z_]\w*)\b',src,flags=re.I|re.M)]
    if not handlers: raise ValueError('No source handlers in '+f.name)
    scripts.append({'kind':m[1],'member':int(m[2]),'file':str(f.relative_to(p/'original_lingo')),'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'handlers':handlers})
assert len(scripts)==38,len(scripts)
handlers=sum(len(x['handlers']) for x in scripts)
# CP168 .ls audit reported 118; if the file inventory differs, do not pretend count agrees.
catalog={'source':'Recovered original user DCR decompilation preserved through CP174','scripts':scripts,'handler_count':handlers}
path=p/'android_studio/app/src/main/assets/source_handler_catalog_cp175.js'
path.write_text('/* Auto-derived from unchanged original_lingo/Scripts/*.ls. No implementation assumed. */\n(function(root){\'use strict\';root.GundamDirector7SourceCatalogCP175='+json.dumps(catalog,sort_keys=True,separators=(',',':'))+';})(typeof window!==\'undefined\'?window:globalThis);\n',encoding='utf8')
(p/'CP175_SOURCE_HANDLER_CATALOG.json').write_text(json.dumps(catalog,indent=2)+'\n')
print('scripts',len(scripts),'handlers',handlers,'catalog',path)
