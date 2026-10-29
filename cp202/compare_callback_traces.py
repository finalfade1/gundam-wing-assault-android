#!/usr/bin/env python3
"""Native Director 7 vs reconstructed callbacks. Never fabricates native observations."""
import argparse,json,pathlib,sys
KINDS={'prepareMovie','startMovie','beginSprite','stepFrame','prepareFrame','enterFrame','idle','exitFrame','endSprite','stopMovie','mouseDown','mouseUp','timeOut','spritePrepareFrame','spriteEnterFrame','spriteExitFrame','BEFORE_NESTED_GO','AFTER_NESTED_GO','SPRITE_BEFORE_GO','SPRITE_AFTER_GO'}
def load(path):
    s=pathlib.Path(path).read_text().strip(); obj=json.loads(s) if s.startswith('[') or (s.startswith('{') and len(s.splitlines())==1) else [json.loads(x) for x in s.splitlines() if x.strip()]
    if isinstance(obj,dict):obj=obj.get('events',obj.get('trace',[]))
    res=[]
    for x in obj:
        kind=x.get('event') or x.get('name') or x.get('callback');
        if kind not in KINDS:continue
        res.append({'event':kind,'frame':int(x['frame']),'sprite':x.get('sprite',x.get('slot')),'handler':x.get('handler')})
    return res

def compare(native,replica):
    a,b=load(native),load(replica)
    for i in range(min(len(a),len(b))):
        if a[i]['event']!=b[i]['event'] or a[i]['frame']!=b[i]['frame'] or (a[i]['sprite'] is not None and b[i]['sprite'] is not None and a[i]['sprite']!=b[i]['sprite']):
            return {'verified':False,'status':'FIRST_DIVERGENCE','index':i,'native':a[i],'replica':b[i],'nativeEvents':len(a),'replicaEvents':len(b)}
    return {'verified':len(a)==len(b) and len(a)>0,'status':'IDENTICAL' if len(a)==len(b) and a else 'LENGTH_OR_EMPTY_MISMATCH','nativeEvents':len(a),'replicaEvents':len(b),'nextNative':a[len(b)] if len(a)>len(b) else None,'nextReplica':b[len(a)] if len(b)>len(a) else None}
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('native');p.add_argument('replica');p.add_argument('--output');a=p.parse_args();result=compare(a.native,a.replica)
    s=json.dumps(result,indent=2)+'\n'
    if a.output:pathlib.Path(a.output).write_text(s)
    else:print(s)
    sys.exit(0 if result['verified'] else 2)
