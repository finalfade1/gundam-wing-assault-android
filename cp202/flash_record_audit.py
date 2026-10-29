#!/usr/bin/env python3
"""Lossless CP201 FLSH record comparison, not a guessed semantic decoder."""
import json,struct,hashlib,pathlib,argparse
ROOT=pathlib.Path(__file__).resolve().parents[1]
RECORDS=ROOT/'reports/CP201_NATIVE_FLSH_FULL_RECORDS.json'

def parse(data):
    report=json.loads(RECORDS.read_text()); out=[]
    for x in report['records']:
        b=bytes.fromhex(x['rawHex']); assert b[:4]==b'FLSH' and struct.unpack('>I',b[4:8])[0]==len(b)
        assert hashlib.sha256(b).hexdigest()==x['recordSha256']
        words=[dict(offset=f'0x{i:03x}',u32=struct.unpack_from('>I',b,i)[0],raw=b[i:i+4].hex()) for i in range(0,len(b)-3,4)]
        out.append(dict(resource=x['castResourceIndex'],length=len(b),sha256=x['recordSha256'],serialVersion=struct.unpack('>I',b[8:12])[0],words=words))
    return out

def audit():
    members=parse(None); common=[m for m in members if m['length']==200]; groups={}
    for w in common[0]['words']:
        o=w['offset']; values={str(m['resource']):m['words'][int(o,16)//4]['raw'] for m in common}
        if len(set(values.values()))>1:groups[o]=values
    return {'notice':'Offset/value equality is evidence only. No native Director 7 Flash Xtra runtime was executed.',
     'records':[{'resource':m['resource'],'bytes':m['length'],'sha256':m['sha256'],'serialVersion':m['serialVersion']} for m in members],
     'variableOffsetsAmong200ByteRecords':groups,
     'byteIdenticalS1S2':next(m for m in members if m['resource']==1880)['sha256']==next(m for m in members if m['resource']==1941)['sha256'],
     'nativeScaleModeKnown':False,'nativeLoopKnown':False,'nativeDirectToStageKnown':False}

def diffs(a,b):
    aa=bytes.fromhex(a);bb=bytes.fromhex(b)
    return {'lengthBefore':len(aa),'lengthAfter':len(bb),'changedByteOffsets':[i for i in range(min(len(aa),len(bb))) if aa[i]!=bb[i]],'changed32BitWords':[{'offset':f'0x{i:03x}','before':aa[i:i+4].hex(),'after':bb[i:i+4].hex()} for i in range(0,min(len(aa),len(bb))-3,4) if aa[i:i+4]!=bb[i:i+4]]}
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--before');p.add_argument('--after');p.add_argument('--output');a=p.parse_args()
    r=diffs(pathlib.Path(a.before).read_text().strip(),pathlib.Path(a.after).read_text().strip()) if a.before and a.after else audit()
    o=json.dumps(r,indent=2)+'\n'
    if a.output:pathlib.Path(a.output).write_text(o)
    else:print(o)
