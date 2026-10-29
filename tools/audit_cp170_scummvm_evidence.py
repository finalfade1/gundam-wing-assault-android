#!/usr/bin/env python3
"""CRC catalogue of prior CP135–166 Windows result archives; no runtime reexecution.
This is evidence preservation, NOT proof that prior diagnostic interpretations are correct.
"""
from pathlib import Path
import argparse,hashlib,zipfile,json,re
root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--dir',type=Path,default=Path('.'))
args=parser.parse_args()
files=sorted(p for p in args.dir.glob('CP*RESULT_UPLOAD_THIS*.zip')
             if re.match(r'CP1(?:3[5-9]|4\d|5\d|6[0-6])',p.name))
if not files:raise SystemExit('NO_RESULT_ZIPS; supply folder containing prior CP135–166 results')
entries=[]
for p in files:
 with zipfile.ZipFile(p) as z:
  assert z.testzip() is None,p.name
  names=z.namelist()
  assert names
  sha=hashlib.sha256(p.read_bytes()).hexdigest()
  entries.append({'name':p.name,'sha256':sha,'size_bytes':p.stat().st_size,
     'CRC':'PASS','files':len(names),'key_reports':[n for n in names if 'report' in n.lower()][:6]})
by_sha={}
for p in entries:by_sha.setdefault(p['sha256'],[]).append(p['name'])
latest={}
for checkpoint,file,patterns in [
 ('CP147','CP147_RESULT_UPLOAD_THIS.zip',['CP147_']),
 ('CP149','CP149_RESULT_UPLOAD_THIS.zip',['CP149_']),
 ('CP162','CP162_RESULT_UPLOAD_THIS.zip',['CP161_KILL_CLEARED','CP163_MOUSE_EVENT','CP156_INPUT_RECEIVED']),
 ('CP164','CP164_RESULT_UPLOAD_THIS.zip',['gGundamWeapon','gBotWeapon']),
 ('CP166','CP166_RESULT_UPLOAD_THIS.zip',['CP165_PHASE_RESOLVE','CP165_FRAME_BOUNDARY'])]:
 p=args.dir/file
 if not p.exists():continue
 with zipfile.ZipFile(p) as z:
  hits={s:0 for s in patterns}
  for info in z.infolist():
   if info.file_size>8_000_000 or not info.filename.lower().endswith(('.txt','.log','.json','.out')):continue
   raw=z.read(info).decode('utf-8','replace')
   for s in patterns:hits[s]+=raw.count(s)
  latest[checkpoint]={'archive':file,'trace_marker_occurrences':hits,'meaning':'marker presence only; interpreter historical fidelity remains unverified'}
report={'scope':'preserved uploaded Windows diagnostic evidence CP135-166, CRC and index only',
 'result_archives':len(entries),'unique_zip_sha256':len(by_sha),
 'duplicate_identical_groups':[v for v in by_sha.values() if len(v)>1],
 'archives':entries,'selected_trace_presence':latest,
 'warnings':['CRC proves transport integrity, not that any previous root-cause theory was correct',
             'The original Lingo bytecode and CP93 research engine remain separate from patched Windows ScummVM sources',
             'Not all earlier patch source ZIPs are in this results-only catalogue']}
(root/'CP170_SCUMMVM_EVIDENCE_CATALOG.json').write_text(json.dumps(report,indent=2)+'\n')
print('PASS CP170 prior Windows results',len(entries),'zip archives, unique',len(by_sha),'all CRC valid')
