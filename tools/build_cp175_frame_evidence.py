"""Summarize positive/negative CP166 evidence; a patched ScummVM log is NOT Adobe ground truth."""
from pathlib import Path
from collections import Counter
import zipfile,hashlib,re,json
p=Path(__file__).resolve().parents[1]
zip_path=Path('/mnt/data/CP166_RESULT_UPLOAD_THIS.zip')
if not zip_path.exists():raise SystemExit('Original CP166 zip not mounted')
with zipfile.ZipFile(zip_path) as z: b=z.read('cp166_focus.log')
observed=Counter()
for line in b.decode('utf8',errors='replace').splitlines():
 m=re.search(r'CP165_PHASE_RESOLVE frame=(\d+) event=exitFrame source=4 channel=0 scriptType=(-?\d+) script=member (\d+) of castLib (\d+)',line)
 if m:observed[(int(m[1]),int(m[2]))]+=1
seen=sorted({f for (f,t) in observed})
positive=sorted({f for (f,t) in observed if t==0});negative=sorted({f for (f,t) in observed if t==-1})
ledger={'source':'CP166 original user gameplay test, modified ScummVM runtime trace',
        'runtime_is_Adobe_Director7':False,'original_frame_script_source_recovered':False,
        'cp166_focus_sha256':hashlib.sha256(b).hexdigest(),
        'activeExitFrame':positive,'observedNoFrameScriptExitFrame':negative,'observedFrameSet':seen,
        'meaning':'ScummVM reported score-script method on those four frames; original score frame-script code is not recovered. Do not silently skip.'}
(p/'CP175_SCUMMVM_FRAME_TRACE_EVIDENCE.json').write_text(json.dumps(ledger,indent=2)+'\n')
(p/'android_studio/app/src/main/assets/source_frame_evidence_cp175.js').write_text(
 "/* Prior modified ScummVM evidence, NOT original Adobe event proof. */\n(function(root){'use strict';root.GundamCP175FrameEvidence="+json.dumps(ledger,sort_keys=True,separators=(',',':'))+";})(typeof window!=='undefined'?window:globalThis);\n")
print('frames seen:',len(seen),'active score script:',positive)
