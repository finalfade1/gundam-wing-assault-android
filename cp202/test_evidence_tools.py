import json,sys,tempfile,pathlib,subprocess
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from parse_director_message_window import convert
from flash_record_audit import diffs,audit
from compare_callback_traces import compare
samples=['Director Message> CP202|prepareMovie|frame=1|ticks=23','CP202|exitFrame|frame=2|ticks=30','ignored']
r=convert(samples);assert len(r)==2 and r[1]['frame']==2 and r[1]['ticks']==30
rows=audit();assert rows['byteIdenticalS1S2'] and len(rows['variableOffsetsAmong200ByteRecords'])==6
p=diffs('464c53480000000c00000016','464c53480000000c00000017')
assert p['changedByteOffsets']==[11] and len(p['changed32BitWords'])==1
with tempfile.TemporaryDirectory() as t:
 a=pathlib.Path(t)/'native.jsonl';b=pathlib.Path(t)/'replica.jsonl'
 a.write_text('\n'.join(json.dumps(x) for x in r)+'\n')
 b.write_text(json.dumps(r[0])+'\n'+json.dumps({'event':'enterFrame','frame':2})+'\n')
 q=compare(a,b);assert not q['verified'] and q['index']==1 and q['status']=='FIRST_DIVERGENCE'
 b.write_text(a.read_text());q=compare(a,b);assert q['verified'] and q['status']=='IDENTICAL'
 b.write_text('');q=compare(a,b);assert not q['verified']
print('PASS native log parser, offset mutation diff, first-divergence native comparator, fail-closed empty log')
