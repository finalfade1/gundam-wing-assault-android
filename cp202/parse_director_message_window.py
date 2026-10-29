#!/usr/bin/env python3
"""Parse copied Message-window CP202 markers; never claims their provenance."""
import sys,json,argparse,pathlib

def convert(lines):
    out=[]
    for line in lines:
        if 'CP202|' not in line:continue
        x=line[line.index('CP202|'):].strip().split('|');event=x[1];d={'event':event}
        for v in x[2:]:
            if '=' not in v:continue
            k,value=v.split('=',1)
            d[k]=int(value) if k in {'frame','ticks','sprite'} and value.lstrip('-').isdigit() else value
        if 'frame' not in d:raise ValueError('Native probe line missing frame: '+line)
        out.append(d)
    return out
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('input');p.add_argument('output');a=p.parse_args();out=convert(pathlib.Path(a.input).read_text().splitlines());
    if not out:sys.exit('ERROR: no CP202 native events found; no historical validation possible')
    pathlib.Path(a.output).write_text(''.join(json.dumps(x)+'\n' for x in out))
    print('Parsed',len(out),'event rows. Provenance requires native Director 7 recorded evidence.')
