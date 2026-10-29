"""CP199 self-contained regression run.

Reconstruct preserved CP198 launcher metadata in a disposable COPY of the
CP199 tree, then execute unchanged CP198 baseline audit. Afterwards run newly
introduced CP199 palette/Flash/audio/clock checks against active source.
Never changes the live project files or original media.
"""
from pathlib import Path
import subprocess,tempfile,shutil,hashlib,sys
R=Path(__file__).resolve().parent
command=lambda c,cwd: subprocess.run(c,cwd=cwd,check=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
ORIGINALS={
 'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir':'1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c',
 'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr':'7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'}
for name,sha in ORIGINALS.items():
 assert hashlib.sha256((R/name).read_bytes()).hexdigest()==sha,name
print('PASS Original DIR/DCR SHA256 unchanged',flush=True)
with tempfile.TemporaryDirectory(prefix='gundam_cp198_baseline_') as t:
 W=Path(t)/'source';shutil.copytree(R,W,ignore=shutil.ignore_patterns('.git','__pycache__','*.pyc'))
 paths=[('tests/baselines_cp198/build.gradle','android_studio/app/build.gradle'),
        ('tests/baselines_cp198/MainActivity.java','android_studio/app/src/main/java/org/finalfade1/wingassault/source/MainActivity.java')]
 for original,dest in paths:shutil.copy2(W/original,W/dest)
 r=command([sys.executable,'audit198.py'],W)
 print(r.stdout.strip(),flush=True)
 count=0
 for cmd in ([sys.executable,'tools/generate_candidate_palette199.py'],
             [sys.executable,'tests/test_cp199_swf_headers.py'],
             ['node','tests/test_cp199_media_runtime.js'],
             ['node','tests/test_cp199_app_boot.js']):
  r=command(cmd,R);print(r.stdout.strip(),flush=True);count+=1
 print(f'PASS: inherited CP198 audit 165 + 6 checks; {count} CP199 independent checks; original media intact',flush=True)
