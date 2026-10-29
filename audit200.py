"""Source and runtime regression; NOT an original Adobe Director runtime test."""
from pathlib import Path
import hashlib,sys,subprocess,json
R=Path(__file__).resolve().parent
sha={'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir':'1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c',
'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr':'7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa'}
for f,x in sha.items():assert hashlib.sha256((R/f).read_bytes()).hexdigest()==x,f
print('PASS original uncompressed DIR and DCR identical to prior checkpoints',flush=True)
for command in ([sys.executable,'audit199.py'],
 ['node','tests/test_cp200_event_audio_flash.js'],
 ['node','tests/test_cp200_app_boot.js'],
 [sys.executable,'tools/verify_cp200_flash_xtra_source.py']):
 p=subprocess.run(command,cwd=R,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
 print(p.stdout[-3500:],flush=True)
 if p.returncode:raise SystemExit(p.returncode)
p=R/'android_studio/app/src/main/assets'
js=['wing_audio_bank200.js','wing_audio200.js','wing_event_clock200.js','wing_flash200.js','wing_score_stage200.js','wing_app200.js']
for f in js:
 x=subprocess.run(['node','--check',str(p/f)],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
 if x.returncode:raise RuntimeError(f+': '+x.stdout)
print('PASS CP200: inherited CP199 regressions + CP200 audio/clock/Xtra tests, source integrity, six JS syntax checks',flush=True)
