/* Checkpoint 84 — original-source inspection compositor, NOT Director playback.
 * All source bitmaps originate from verified original resources. The source-to-screen
 * rules of registration, alpha, keys, timing, film nesting, palette are hypotheses.
 * No embedded network, ROM, or dynamic code execution. */
(function (root) {
'use strict';
function assert(b,m) {if(!b)throw Error(m);}
const INK={0:'Copy',2:'Reverse',8:'Matte',36:'BG Transparent'};
function sourceRect(layer,member,mode){
 const w=layer.w,h=layer.h;
 if(!member) return [layer.cx-Math.floor(w/2),layer.cy-Math.floor(h/2),w,h];
 const sx=mode==='scale'?Math.trunc(member.regx*w/member.width):member.regx;
 const sy=mode==='scale'?Math.trunc(member.regy*h/member.height):member.regy;
 return [layer.cx-sx,layer.cy-sy,w,h];
}
function rectInsideStage(x,y,w,h){return x<432&&y<330&&x+w>0&&y+h>0&&w>0&&h>0;}
class Engine84 {
 constructor(data,canvas,onUpdate){
  assert(data.frames&&data.members&&data.films&&data.saved_sprite_count===4439,'Malformed source pack');
  this.data=data;this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});
  assert(canvas.width===432&&canvas.height===330,'Unexpected stage shape');
  this.update=onUpdate||function(){};this.images={};this.frame=1;this.frameFilm=1;this.swfFrame=1;
  this.key='0';this.geometry='block';this.unknown=true;this.masks=true;this.nested=true;this.swf=true;
  this.rendererStats={};this.lastOps=[];this.render();
 }
 lookup(path){if(!path)return null;
  if(this.images[path])return this.images[path].done?this.images[path].img:null;
  let img=new Image();let record={img,done:false};this.images[path]=record;
  img.onload=()=>{record.done=true;this.render();};
  img.onerror=()=>{record.error=true;this.update('Missing source asset: '+path);};
  img.src=path;return null;
 }
 options(o){Object.assign(this,o);this.render();}
 fillUnknown(rect,reason,opacity=0.2){
  const [x,y,w,h]=rect,ctx=this.ctx;if(!rectInsideStage(x,y,w,h))return;
  if(!this.unknown)return;
  ctx.save();ctx.fillStyle=`rgba(248,169,67,${opacity})`;ctx.fillRect(x,y,w,h);
  ctx.lineWidth=1;ctx.strokeStyle='rgba(255,189,84,.68)';ctx.strokeRect(x+.5,y+.5,w,h);ctx.restore();
 }
 film(layer,film,depth){
  if(!film||depth>2)return {why:'film absent or nested too deeply'};
  const fIndex=film.frames.length===1?0:(this.frameFilm-1)%film.frames.length;
  const children=film.frames[fIndex];
  // Hypothetical transform: align film-native score rect center with parent sprite center.
  // Verified child coordinates only; placement transform is explicitly NOT Director-certified.
  const [top,left,bottom,right]=film.rect,fx=(left+right)/2,fy=(top+bottom)/2;
  let drawn=0,blocked=0;
  for(const child of children){
   const rel={...child,cx:Math.round(layer.cx+child.cx-fx),cy:Math.round(layer.cy+child.cy-fy)};
   const ans=this.drawLayer(rel,depth+1,'film:'+film.name);
   if(ans.drawn)drawn++;else blocked++;
  }
  if(film.frames.length>1)this.fillUnknown(sourceRect(layer,null),`film clock phase`,0.07);
  return {drawn:true,filmchildren:drawn,blockedchildren:blocked,why:'candidate nested placement / clock unverified'};
 }
 drawLayer(layer,depth=0,origin='score') {
  const type=this.data.member_types[String(layer.member)]||null;
  const member=this.data.members[String(layer.member)]||null;
  const kind=member?'bitmap':(type?type.kind:'unresolved');
  const nativeSame=!!member && member.width===layer.w&&member.height===layer.h;
  const rect=sourceRect(layer,member,this.geometry==='scale'?'scale':'native');
  const info={frame:this.frame,channel:layer.slot,member:layer.member,name:(type&&type.name)||(member&&member.name)||'unknown',kind,ink:layer.ink,origin,
     geometry_native_equal:nativeSame,hypothesis:true,rectangle:rect,drawn:false,why:''};
  // NOTE: scoreboard saved layers do not establish playback order/events.
  if(kind==='filmLoop'){
   if(!this.nested){info.why='film display disabled';this.fillUnknown(rect,info.why);}
   else Object.assign(info,this.film(layer,this.data.films[String(layer.member)],depth));
   return info;
  }
  if(kind==='xtra'){
   if(type?.name?.toLowerCase()==='kaboom' && this.swf){
    const i=((this.swfFrame-1)%25)+1;
    const v=this.lookup('assets/kaboom_'+String(i).padStart(2,'0')+'.png');
    if(v){this.ctx.drawImage(v,rect[0],rect[1],rect[2],rect[3]);info.drawn=true;info.why='native-vector diagnostic PNG, Flash and Director transforms unverified';}
    else {info.why='SWF vector diagnostic loading';this.fillUnknown(rect,info.why);}
   } else {info.why='XMED runtime renderer unavailable';this.fillUnknown(rect,info.why);}
   return info;
  }
  if(kind!=='bitmap') {info.why='native '+kind+' backend not yet implemented';this.fillUnknown(rect,info.why);return info;}
  if(layer.stretch){info.why='stretch flagged; historical sprite transform unknown';this.fillUnknown(rect,info.why);return info;}
  if(!nativeSame&&this.geometry==='block'){
   info.why='size mismatch blocked (choose geometry hypothesis to inspect)';this.fillUnknown(rect,info.why);return info;
  }
  let path=member.asset;
  if(layer.ink===8||layer.ink===36){
   if(!this.masks){info.why='conditional masks disabled';this.fillUnknown(rect,info.why);return info;}
   const k=member.depth===8?this.key:'w';
   const op=layer.ink===8?'mt':'bt';
   path=member.key_images[k]&&member.key_images[k][op];
   if(!path){info.why='requested conditional mask not present';this.fillUnknown(rect,info.why);return info;}
  } else if(layer.ink!==0){info.why='unverified ink '+layer.ink;this.fillUnknown(rect,info.why);return info;}
  const source=this.lookup(path);
  if(!source){info.why='asset loading';this.fillUnknown(rect,info.why,0.08);return info;}
  // The RGBA pixels here encode a source-key hypothesis, NOT original Stage opacity.
  this.ctx.drawImage(source,rect[0],rect[1],rect[2],rect[3]);
  info.drawn=true;
  info.why=member.depth===8?'8-bit source INDEX displayed as grayscale; key model not certified':'native high-depth RGB candidate; alpha model not certified';
  return info;
 }
 render(){
  const ctx=this.ctx;ctx.fillStyle='#17283d';ctx.fillRect(0,0,432,330);
  const layers=this.data.frames[String(this.frame)];
  assert(Array.isArray(layers),'missing frame');
  let drawn=0,blocked=0,child=0;this.lastOps=[];
  for(const l of layers){
   const info=this.drawLayer(l);if(info.drawn)drawn++;else blocked++;child+=info.filmchildren||0;
   this.lastOps.push(info);
  }
  ctx.save();ctx.fillStyle='rgba(13,23,35,.8)';ctx.fillRect(0,311,432,19);
  ctx.fillStyle='#f5bf71';ctx.font='10px sans-serif';
  ctx.fillText('SOURCE-DERIVED DIAGNOSTIC | NOT ORIGINAL GAME PIXELS',8,324);
  ctx.restore();
  this.rendererStats={frame:this.frame,layers:layers.length,drawn,blocked,filmChildrenRendered:child,imageCacheCount:Object.keys(this.images).length,
    certainty:'Source bitmap bytes verified; stage transforms and displayed pixels are hypothetical'};
  this.update(this.rendererStats);
 }
 setFrame(n){this.frame=Math.max(1,Math.min(363,Number(n)||1));this.render();}
 screenshot(){return this.canvas.toDataURL('image/png');}
}
root.SourceEngine84={Engine84,sourceRect,INK};
})(window);
