#!/usr/bin/env python3
"""Source-byte-traceable, fail-closed SWF4 static vector renderer for CP183.
Supports ONLY the tag/style/feature set actually present in original s1/s2.
Unknown/unhandled SWF record types abort, never paint fabricated content.
Outputs stage-size SVG and PNG. SVG is derived from decoded source twips.
This is not Director 7 Flash Xtra pixel-parity certification.
"""
from __future__ import annotations
import sys,struct,json,hashlib,io,html,collections,re
from pathlib import Path
from PIL import Image
import cairosvg

class SWFUnsupported(ValueError):pass
class BitReader:
 def __init__(self,d,pos=0):self.d=d;self.bit=pos*8
 def _bits(self,n):
  if n<0 or self.bit+n>len(self.d)*8:raise ValueError('TRUNCATED_BIT_STREAM')
  v=0
  for _ in range(n):v=(v<<1)|((self.d[self.bit//8]>>(7-self.bit%8))&1);self.bit+=1
  return v
 def u(self,n):return self._bits(n)
 def s(self,n):
  v=self.u(n);return v-(1<<n) if n and (v&(1<<(n-1))) else v
 def align(self):self.bit=(self.bit+7)//8*8
 def byte(self):self.align();return self.u(8)
 def u16(self):self.align();return self.u(8)|(self.u(8)<<8)
 def string(self):
  self.align();j=self.bit//8;k=self.d.find(b'\0',j)
  if k<0:raise ValueError('BAD_STRING')
  self.bit=(k+1)*8;return self.d[j:k].decode('latin1')
 def rect(self):
  n=self.u(5);bounds=tuple(self.s(n) for _ in range(4));self.align();return bounds
 def matrix(self):
  a=d=1.;b=c=0.;tx=ty=0
  if self.u(1):
   n=self.u(5);a=self.s(n)/65536;d=self.s(n)/65536
  if self.u(1):
   n=self.u(5);c=self.s(n)/65536;b=self.s(n)/65536
  n=self.u(5);tx=self.s(n)/20.;ty=self.s(n)/20.;self.align();return (a,b,c,d,tx,ty)
 def cxform(self,has_alpha=True):
  has_add=self.u(1);has_mult=self.u(1);n=self.u(4);channels=4 if has_alpha else 3
  mult=tuple(self.s(n) for _ in range(channels)) if has_mult else (256,)*channels
  adds=tuple(self.s(n) for _ in range(channels)) if has_add else (0,)*channels
  self.align();return (mult,adds)
 def color(self,has_alpha=False):return tuple(self.byte() for _ in range(4 if has_alpha else 3))
 def styles(self,tag):
  count=self.byte();count=self.u16() if count==255 else count
  fills=[None]
  for _ in range(count):
   typ=self.byte()
   if typ!=0:raise SWFUnsupported(f'NON_SOLID_FILL_TYPE_0x{typ:x}')
   fills.append(self.color(tag>=32))
  count=self.byte();count=self.u16() if count==255 else count
  lines=[None]
  for _ in range(count):lines.append((self.u16(),self.color(tag>=32)))
  return fills,lines

def read_tags(data,start=0):
 p=start
 while p<len(data):
  tag_at=p
  if p+2>len(data):raise ValueError('TRUNCATED_TAG_HEADER')
  v=int.from_bytes(data[p:p+2],'little');p+=2;typ=v>>6;n=v&63
  if n==63:
   if p+4>len(data):raise ValueError('TRUNCATED_EXTENDED_TAG_HEADER')
   n=int.from_bytes(data[p:p+4],'little');p+=4
  if p+n>len(data):raise ValueError('TRUNCATED_TAG_PAYLOAD')
  yield {'type':typ,'payload':data[p:p+n],'offset':tag_at,'length':n}
  p+=n
  if typ==0:
   if p!=len(data):raise ValueError('DATA_AFTER_END_TAG')
   return
 raise ValueError('END_TAG_MISSING')

def parse_shape(tag,data):
 r=BitReader(data);cid=r.u16();bounds=r.rect();fills,lines=r.styles(tag)
 nf=r.u(4);nl=r.u(4);x=y=0;f0=f1=line=0;edges=[];states=0
 while True:
  if r.u(1):
   start=(x,y)
   if r.u(1):
    n=r.u(4)+2
    if r.u(1):dx=r.s(n);dy=r.s(n)
    else:
     v=r.u(1);dx=0 if v else r.s(n);dy=r.s(n) if v else 0
    x+=dx;y+=dy;edges.append((start,(x,y),None,f0,f1,line))
   else:
    n=r.u(4)+2;cx=x+r.s(n);cy=y+r.s(n);x=cx+r.s(n);y=cy+r.s(n)
    edges.append((start,(x,y),(cx,cy),f0,f1,line))
  else:
   flag=r.u(5)
   if flag==0:break
   if flag&1:n=r.u(5);x=r.s(n);y=r.s(n)
   if flag&2:f0=r.u(nf)
   if flag&4:f1=r.u(nf)
   if flag&8:line=r.u(nl)
   if flag&16:raise SWFUnsupported('SHAPE_NEWSTYLES_UNSUPPORTED')
   states+=1
 r.align()
 if r.bit != len(data)*8:raise ValueError(f'SHAPE_BYTE_RESIDUE_{cid}_{r.bit//8}_{len(data)}')
 for _,_,_,i,j,k in edges:
  if i>=len(fills) or j>=len(fills) or k>=len(lines):raise ValueError('INVALID_STYLE_INDEX')
 return dict(type='shape',id=cid,bounds=bounds,fills=fills,lines=lines,edges=edges,states=states)

def parse_place(data):
 r=BitReader(data);flags=r.byte();depth=r.u16()
 if flags&0x01:raise SWFUnsupported('PLACE2_CLIP_ACTIONS_UNSUPPORTED')
 if flags&0x02:cid=r.u16()
 else:cid=None
 matrix=r.matrix() if flags&0x04 else None
 cx=r.cxform() if flags&0x08 else None
 ratio=r.u16() if flags&0x10 else None
 name=r.string() if flags&0x20 else None
 clip=r.u16() if flags&0x40 else None
 if flags&0x80:raise SWFUnsupported('PLACE2_RESERVED_FLAG')
 if r.bit!=len(data)*8:raise ValueError('PLACE2_UNCONSUMED_BYTES')
 if clip is not None or ratio is not None:raise SWFUnsupported('MASK_OR_MORPH_UNSUPPORTED')
 return dict(type='place',flags=flags,depth=depth,id=cid,matrix=matrix,cx=cx,name=name)

def parse_swf(path):
 d=Path(path).read_bytes()
 if len(d)<14 or d[:3]!=b'FWS' or d[3]!=4:raise SWFUnsupported('REQUIRES_ORIGINAL_FWS4')
 if int.from_bytes(d[4:8],'little')!=len(d):raise ValueError('SWF_DECLARED_LENGTH_MISMATCH')
 r=BitReader(d,8);bounds=r.rect();fps=r.u16()/256;frame_count=r.u16()
 if frame_count!=1 or fps!=12:raise SWFUnsupported('EXPECTED_STATIC_TWELVE_FPS')
 chars={};scene=[];background=None;counter=collections.Counter()
 def load_tag(record,nested=False):
  nonlocal background
  t=record['type'];p=record['payload'];counter[f'{"nested_" if nested else "root_"}{t}']+=1
  if t in (2,22,32):
   o=parse_shape(t,p)
   if o['id'] in chars:raise ValueError('REDEFINED_CHARACTER')
   chars[o['id']]=o;return None
  if t==39:
   cid=int.from_bytes(p[:2],'little');fc=int.from_bytes(p[2:4],'little')
   if fc!=1:raise SWFUnsupported('MULTIFRAME_SPRITE')
   instances=[]
   for sr in read_tags(p,4):
    ev=load_tag(sr,nested=True)
    if ev:instances.append(ev)
   if cid in chars:raise ValueError('REDEFINED_SPRITE')
   chars[cid]=dict(type='sprite',id=cid,instances=instances);return None
  if t==26:return parse_place(p)
  if t==4:raise SWFUnsupported('PLACE1_NOT_IMPLEMENTED')
  if t==9:
   if nested:raise SWFUnsupported('NESTED_BACKGROUND_CHANGE')
   if len(p)!=3:raise ValueError('BAD_BACKGROUND_TAG')
   background=tuple(p);return None
  if t in (0,1):
   if p:raise ValueError('UNEXPECTED_TAG_PAYLOAD')
   return None
  raise SWFUnsupported(f'UNRECOGNIZED_OR_UNIMPLEMENTED_TAG_{t}')
 for tr in read_tags(d,r.bit//8):
  ev=load_tag(tr)
  if ev:scene.append(ev)
 if background is None:raise ValueError('NO_BACKGROUND')
 for rec in scene:
  if rec['id'] not in chars:raise ValueError('UNDEFINED_ROOT_CHARACTER')
 return dict(name=Path(path).stem,sha256=hashlib.sha256(d).hexdigest(),bounds=bounds,fps=fps,frame_count=frame_count,characters=chars,scene=scene,background=background,tag_counts=counter)

def xml_escape_attr(x):return html.escape(str(x),quote=True)
def fmt(x):return f'{x:.6f}'.rstrip('0').rstrip('.') if isinstance(x,float) else str(x)
def matrix_str(m):return 'matrix('+' '.join(map(fmt,m))+')'
def transform_color(col,transforms):
 rgba=col if len(col)==4 else (*col,255)
 for cx in transforms:
  if not cx:continue
  mul,add=cx;rgba=tuple(max(0,min(255,int(v*mul[i]/256.+add[i]+0.5))) for i,v in enumerate(rgba))
 return rgba

def chain_paths(edges,style_num,reverse=False):
 # Each style's directed edges must be chain-linked for correctly signed holes.
 segments=[]
 for a,b,control,f0,f1,line in edges:
  if (f1 if reverse else f0)==style_num:
   if reverse:
    segments.append((b,a,control))
   else:segments.append((a,b,control))
 todo=list(segments);loops=[]
 while todo:
  start,end,ctrl=todo.pop(0);parts=[('M',start),('Q',(ctrl,end)) if ctrl else ('L',end)];current=end
  while current!=start:
   idx=next((i for i,el in enumerate(todo) if el[0]==current),None)
   if idx is None:raise ValueError(f'OPEN_FILL_CONTOUR_STYLE_{style_num}')
   a,b,ctl=todo.pop(idx);parts.append(('Q',(ctl,b)) if ctl else ('L',b));current=b
  parts.append(('Z',));loops.append(parts)
 return loops

def segment_d(seq):
 def point(p):return f'{fmt(p[0]/20)} {fmt(p[1]/20)}'
 return ' '.join('M '+point(cmd[1]) if cmd[0]=='M' else 'L '+point(cmd[1]) if cmd[0]=='L' else 'Q '+point(cmd[1][0])+' '+point(cmd[1][1]) if cmd[0]=='Q' else 'Z' for cmd in seq)

def emit_shape(obj,transforms,counters):
 rendered=[];edges=obj['edges'];fills=obj['fills'];lines=obj['lines']
 for style in range(1,len(fills)):
  rings=chain_paths(edges,style,False)+chain_paths(edges,style,True)
  if not rings:continue
  rgba=transform_color(fills[style],transforms);color=f'#{rgba[0]:02x}{rgba[1]:02x}{rgba[2]:02x}';opacity=rgba[3]/255.
  rendered.append(f'<path data-character="{obj["id"]}" d="'+xml_escape_attr(' '.join(segment_d(x) for x in rings))+f'" fill="{color}" fill-opacity="{fmt(opacity)}" fill-rule="nonzero"/>')
  counters['fills']+=1
 for sty in range(1,len(lines)):
  w,color=lines[sty];rgba=transform_color(color,transforms)
  # Keep source edge ordering. Lines can be open and cannot be grouped as polygons.
  parts=[]
  for a,b,ctrl,f0,f1,line in edges:
   if line!=sty:continue
   parts.append((('M',a),('Q',(ctrl,b)) if ctrl else ('L',b)))
  if not parts:continue
  d=' '.join(segment_d(seq) for seq in parts)
  rendered.append(f'<path data-character="{obj["id"]}" d="{xml_escape_attr(d)}" fill="none" stroke="#{rgba[0]:02x}{rgba[1]:02x}{rgba[2]:02x}" stroke-opacity="{fmt(rgba[3]/255.)}" stroke-width="{fmt(w/20.)}"/>')
  counters['strokes']+=len(parts)
 return rendered

def compose_svg(parsed):
 shapes=parsed['characters'];counters=collections.Counter()
 def visit(instances,transforms=(),depth=0):
  if depth>8:raise SWFUnsupported('SPRITE_RECURSION_DEPTH')
  result=[];active={}
  for i in instances:
   dd=i['depth'];flag=i['flags'];cid=i['id'];prev=active.get(dd)
   if flag&1:
    if prev is None:raise ValueError('MOVE_UNPLACED_DEPTH')
    active[dd]={**prev,'id':cid if cid is not None else prev['id'],
     'matrix':i['matrix'] or prev['matrix'],'cx':i['cx'] if i['cx'] is not None else prev['cx']}
   else:
    if cid is None or dd in active:raise ValueError('DUPLICATE_PLACEMENT_OR_ID')
    active[dd]=i
  for depth_num,inst in sorted(active.items()):
   cid=inst['id'];m=inst['matrix']
   if cid not in shapes:raise ValueError(f'MISSING_CHARACTER_{cid}')
   if m is None:raise ValueError('MISSING_PLACEMENT_MATRIX')
   chars=shapes[cid];next_transforms=(inst['cx'],)+transforms
   contents=visit(chars['instances'],next_transforms,depth+1) if chars['type']=='sprite' else emit_shape(chars,next_transforms,counters)
   counters['placements']+=1
   result.append(f'<g data-depth="{depth_num}" data-character="{cid}" transform="{matrix_str(m)}">'+''.join(contents)+'</g>')
  return result
 x0,x1,y0,y1=parsed['bounds'];w=(x1-x0)/20;h=(y1-y0)/20
 # Explicit original frame 0 score uses a 432x330 Director stage, even though SWF header is 431.1 x329.
 # SVG viewBox uses SWF authored rect; output scaled to saved Director 432x330 stage dimensions.
 br,bg,bb=parsed['background']
 # Source shape 1 covers the entire SWF rect, tag9 background is retained for completeness.
 body=f'<rect x="{fmt(x0/20)}" y="{fmt(y0/20)}" width="{fmt(w)}" height="{fmt(h)}" fill="#{br:02x}{bg:02x}{bb:02x}"/>' + ''.join(visit(parsed['scene']))
 svg=(f'<svg xmlns="http://www.w3.org/2000/svg" width="432" height="330" viewBox="{fmt(x0/20)} {fmt(y0/20)} {fmt(w)} {fmt(h)}" preserveAspectRatio="none">'
      f'<desc>Original Macromedia Flash 4 vector sources {parsed["name"]}; sha256 {parsed["sha256"]}; emitted by CP183 strict source parser. Not a Director 7 pixel-perfect certification.</desc>'+body+'</svg>')
 return svg,dict(counters)

def produce(source,dest):
 parsed=parse_swf(source);svg,counters=compose_svg(parsed);dest=Path(dest);dest.mkdir(parents=True,exist_ok=True)
 name=parsed['name'];svgpath=dest/(name+'.svg');pngpath=dest/(name+'.png')
 svgpath.write_text(svg,encoding='utf8')
 png=cairosvg.svg2png(bytestring=svg.encode('utf8'),output_width=432,output_height=330)
 pngpath.write_bytes(png);im=Image.open(io.BytesIO(png)).convert('RGBA')
 sha=lambda d:hashlib.sha256(d).hexdigest()
 return dict(name=name,original_sha256=parsed['sha256'],swf_bytes=Path(source).stat().st_size,header={'boundsTwips':parsed['bounds'],'fps':parsed['fps'],'frames':parsed['frame_count']},source_tags=dict(parsed['tag_counts']),characters={str(k):{'type':v['type'],'edge_count':len(v['edges']) if v['type']=='shape' else None,'placements':len(v['instances']) if v['type']=='sprite' else None} for k,v in parsed['characters'].items()},render=counters,source_geometry='ORIGINAL_FWS4',render_backend='CP183 SVG -> CairoSVG',snapshot_size=list(im.size),pixel_sha256=sha(im.tobytes()),png_sha256=sha(png),svg_sha256=sha(svg.encode()),certification='SOURCE_VECTOR_GEOMETRY_RECONSTRUCTED__DIRECTOR_RASTER_PARITY_NOT_PROVEN')

def source_score_stage_projection(name,score_path,output_dir):
 """Candidate score geometry of the original Flash member at frame 103 or 104.
 This does NOT assert Director Flash Xtra bitmap scaling or ink raster parity.
 The actual source score specifies a larger-than-stage centered sprite.
 """
 score=json.loads(Path(score_path).read_text());frame=103 if name=='s1' else 104
 sprites=[x for x in score['frames'][str(frame)] if x['slot']==1]
 if len(sprites)!=1:raise ValueError('FRAME_MISSING_SINGLE_BACKGROUND')
 p=sprites[0];expect=138 if name=='s1' else 139
 if p['member']!=expect or p['ink']!=0 or p['cx']!=216 or p['cy']!=165:raise ValueError('SCORE_PLACEMENT_CHANGED')
 source_svg=(Path(output_dir)/(name+'.svg')).read_text()
 # Unwrap only generated SVG, never arbitrary SVG. Its inner markup is decoded from original SWF.
 root_end=source_svg.index('>');source_content=source_svg[root_end+1:-len('</svg>')]
 twips=(0,8622,0,6580);native_w=twips[1]/20;native_h=twips[3]/20
 x=p['cx']-p['w']/2;y=p['cy']-p['h']/2
 scale_x=p['w']/native_w;scale_y=p['h']/native_h
 # Standard SVG viewport scaling; source-score saved rectangle placement and source SWF viewBox exact.
 stage_svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="432" height="330" viewBox="0 0 432 330">'+  f'<g transform="translate({fmt(x)},{fmt(y)}) scale({fmt(scale_x)},{fmt(scale_y)})">'+source_content+'</g></svg>'
 target=Path(output_dir)/f'frame{frame}_{name}_stage_candidate.png'
 pixels=cairosvg.svg2png(bytestring=stage_svg.encode(),output_width=432,output_height=330)
 target.write_bytes(pixels)
 (Path(output_dir)/f'frame{frame}_{name}_stage_candidate.svg').write_text(stage_svg)
 return dict(frame=frame,member=p['member'],score_sprite={k:p[k] for k in ('slot','member','cx','cy','w','h','ink','stretch')},original_source_viewBox=(0,0,native_w,native_h),native_score_rect=(x,y,p['w'],p['h']),scale_from_Swf_viewBox=(scale_x,scale_y),png_sha256=hashlib.sha256(pixels).hexdigest(),image_projection_certification='SAVED_SCORE_GEOMETRY_ONLY__ORIGINAL_XTRA_RASTER_AND_STRETCH_BEHAVIOR_NOT_YET_CERTIFIED')

def main():
 src=Path(__file__).resolve().parents[1]/'reference/original_flash';dest=Path(__file__).resolve().parents[1]/'rendered'
 result=[produce(src/(name+'.swf'),dest) for name in ('s1','s2')]
 for entry in result: entry['score_stage_projection']=source_score_stage_projection(entry['name'],Path(__file__).resolve().parents[1]/'android_studio/app/src/main/assets/data.json',dest)
 if result[0]['pixel_sha256']==result[1]['pixel_sha256']:raise AssertionError('s1/s2 pixels unexpectedly identical')
 (Path(__file__).resolve().parents[1]/'reports/CP183_SOURCE_RENDER_AUDIT.json').write_text(json.dumps(result,indent=2)+'\n')
 for it in result:print(it['name'],'shapes',len(it['characters']),'placements',it['render']['placements'],'sourceSha',it['original_sha256'][:12],'pixelSha',it['pixel_sha256'][:12])
if __name__=='__main__':main()
