#!/usr/bin/env python3
"""Prevent inaccurate 'entire source compiled' claims: census every existing .ls handler.
Authoritative source = already recovered original decompilation; no new extraction.
"""
from pathlib import Path
import re,json,hashlib
ROOT=Path(__file__).resolve().parents[1]
S=ROOT/'original_lingo'
PORTED={
 ('MovieScript 1 - Start Script','startit'):'CP167 exact roster/armor/grid offsets/strategy literal arrays ONLY',
 ('MovieScript 1 - Start Script','FindWinner'):'CP85/CP168 exact numerical rules + CP168 ordered source side effects',
 ('MovieScript 1 - Start Script','Battle'):'CP168 source handler wrapper; Director effects deferred',
 ('BehaviorScript 7 - BATTLEINIT','new'):'CP168 exact original unit/pilot/artwork mapping; stage effects deferred',
 ('BehaviorScript 15 - WeaponButtonScript','mouseDown'):'CP168 original weapon handler; native random(3) result injected',
 ('BehaviorScript 16 - AttackScript','new'):'CP168 source state reset',
 ('BehaviorScript 16 - AttackScript','exitFrame'):'CP168 manual step; no fake Director clock',
 ('BehaviorScript 16 - AttackScript','timeit'):'CP168 original >20 timer condition; manual step',
 ('BehaviorScript 17 - AttackButtonScript','mouseDown'):'CP168 original stance to Battle()',
 ('BehaviorScript 24 - Tie Tester','exitFrame'):'CP168 tie rule and winner navigation request',
 ('BehaviorScript 18 - Back to the grid Script','exitFrame'):'CP168 ordered source navigation PLAN, no autopilot',
 ('BehaviorScript 19 - Continue Fight script','mouseDown'):'CP168 Checkbox2/3 source logic; score changes deferred'
}
files=[];total=0;ported=0
for p in sorted(S.rglob('*.ls')):
 t=p.read_text('utf-8-sig');name=p.stem
 handlers=[]
 for m in re.finditer(r'^on\s+([A-Za-z_]\w*)\b[^\r\n]*',t,re.M|re.I):
  handler=m.group(1); status=PORTED.get((name,handler))
  handlers.append({'handler':handler,'status':'SOURCE_HANDLER_TRANSLATED_OR_PLANNED' if status else 'UNTRANSLATED',
   'scope':status or 'Not yet ported; original script preserved unchanged',
   'line':t.count('\n',0,m.start())+1})
 total+=len(handlers);ported+=sum(v['status']!='UNTRANSLATED' for v in handlers)
 files.append({'file':str(p.relative_to(ROOT)),'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),
  'handlers':handlers})
allkeys={(Path(row['file']).stem,h['handler']) for row in files for h in row['handlers']}
missing=[key for key in PORTED if key not in allkeys]
if missing:raise RuntimeError(f'Claims without exact source handler: {missing}')
data={'checkpoint':168,'decompiled_source_files':len(files),'source_handlers_total':total,
 'source_handlers_cp168_or_earlier_partly_supported':ported,
 'other_source_handlers_NOT_compiled':total-ported,
 'not_general_lingo_compiler':True,
 'legacy_CP93_research_UI_preserved':True,
 'files':files}
(ROOT/'CP168_SOURCE_HANDLER_CENSUS.json').write_text(json.dumps(data,indent=2)+'\n')
print(f'Original source audit: {len(files)} scripts, {total} handlers, {ported} with bounded CP168/older implementations; {total-ported} explicitly unported.')
