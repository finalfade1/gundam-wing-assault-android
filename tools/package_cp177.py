#!/usr/bin/env python3
"""Construct source checkpoint archive with immutable file list and CRC verification."""
import pathlib,json,hashlib,zipfile
root=pathlib.Path(__file__).resolve().parents[1]
out=root.parent/'Gundam_Wing_CP177_Original_Startup_Audit_Source_Port.zip'
exclusions={'CP177_FILE_MANIFEST.json'}
files=sorted(p for p in root.rglob('*') if p.is_file() and p.name not in exclusions)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
manifest={'checkpoint':177,'scope':'All CP176 inherited files + CP177 source, copied raw native CP70 binding witness, audit and test','files':{str(p.relative_to(root)):{'bytes':p.stat().st_size,'sha256':sha(p)} for p in files}}
(root/'CP177_FILE_MANIFEST.json').write_text(json.dumps(manifest,indent=2)+'\n')
files=sorted(p for p in root.rglob('*') if p.is_file())
with zipfile.ZipFile(out,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for p in files:z.write(p,p.relative_to(root).as_posix())
with zipfile.ZipFile(out) as z:
 assert z.testzip() is None
 assert len(z.namelist())==len(files)
 loaded=json.loads(z.read('CP177_FILE_MANIFEST.json'))
 for fn,meta in loaded['files'].items():
  actual=z.read(fn);assert hashlib.sha256(actual).hexdigest()==meta['sha256']
print('PACKAGE',out,'bytes',out.stat().st_size,'files',len(files),'SHA256',sha(out))
