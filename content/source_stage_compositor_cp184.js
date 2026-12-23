/* CP184: stage-only compositor for exact native source score frames 103/104.
 * Reuses CP83/CP84 saved score properties and CP183 byte-backed SWF geometry.
 * Default refusal: Director Flash member scaleMode is NOT decoded from FLSH.
 * Opt-in research mode uses #showAll to create source-derived CANDIDATES,
 * not certified native Director stage.picture bytes. */
(function(root){'use strict';
const WIDTH=432,HEIGHT=330,SIZE=WIDTH*HEIGHT*4;
const SPEC={
  103:{member:138,width:585,height:333,name:'s1',sourceSha:'b4506e676f560ad93162c3ca7f64be5a2e6d54a271860598f4ee321adce06372'},
  104:{member:139,width:533,height:331,name:'s2',sourceSha:'573195f3cb3fbb0d5c492d9e2378d87426d3d4ea226cd19730fcd68f648249e9'}
};
const require184=(v,m)=>{if(!v)throw Error('CP184_STAGE:'+m);};
const DATA=root.GundamCP184EncodedStage;
function fromBase64(input){
 require184(typeof input==='string'&&input.length%4===0,'BAD_BASE64_LENGTH');
 const dict='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',out=[];
 for(let i=0;i<input.length;i+=4){
  const a=dict.indexOf(input[i]),b=dict.indexOf(input[i+1]);
  const c=input[i+2]==='='?-1:dict.indexOf(input[i+2]);const d=input[i+3]==='='?-1:dict.indexOf(input[i+3]);
  require184(a>=0&&b>=0&&c>=-1&&d>=-1&&!(c<0&&d>=0),'BAD_BASE64_SYMBOL');
  out.push((a<<2)|(b>>4));if(c>=0)out.push(((b&15)<<4)|(c>>2));if(d>=0)out.push(((c&3)<<6)|d);
 }
 return Uint8Array.from(out);
}
function adler32(bytes){let a=1,b=0;for(let i=0;i<bytes.length;i++){a=(a+bytes[i])%65521;b=(b+a)%65521;}return ((b*65536+a)>>>0).toString(16).padStart(8,'0');}
function decode(frame){
 require184(DATA&&DATA.format==='RLE_RGBA_6BYTES'&&DATA.mode==='showAll'&&DATA.width===WIDTH&&DATA.height===HEIGHT,'ENCODED_SOURCE_MISMATCH');
 require184(DATA.sourceScoreSha==='4c22763228617a2d0c1cfd7cd5029db125fff2cbd7a4b8bdcc963a2f52f4c9f0','SCORE_SOURCE_MISMATCH');
 require184(SPEC[frame]&&DATA.frames[String(frame)],'SOURCE_FRAME_NOT_PRESENT');
 const runs=fromBase64(DATA.frames[String(frame)]);require184(runs.length%6===0,'BAD_RLE_LENGTH');
 const out=new Uint8Array(SIZE);let cursor=0;
 for(let i=0;i<runs.length;i+=6){
  const n=(runs[i]<<8)|runs[i+1];require184(n>0&&cursor+n*4<=SIZE,'RLE_OVERFLOW_OR_ZERO');
  for(let j=0;j<n;j++) {out[cursor++]=runs[i+2];out[cursor++]=runs[i+3];out[cursor++]=runs[i+4];out[cursor++]=runs[i+5];}
 }
 require184(cursor===SIZE,'RLE_TRUNCATED');
 require184(adler32(out)===DATA.rgbaAdler[String(frame)],'CANDIDATE_PIXEL_DIGEST_MISMATCH');
 return out;
}
class SourceStageCompositor184 {
 constructor({score,allowResearchCandidate=false,mode='showAll'}={}){
  require184(score&&score.frames&&score.member_types,'ORIGINAL_CP84_SCORE_NOT_SUPPLIED');
  require184(Object.keys(score.frames).length===363&&score.saved_sprite_count===4439,'SOURCE_SCORE_RECORD_DRIFT');
  this.score=score;this.allowResearchCandidate=!!allowResearchCandidate;this.mode=mode;this.snapshots=[];this.cache=new Map();
 }
 check(frame){
  const s=SPEC[frame];require184(s,'UNSUPPORTED_FRAME');
  const layers=this.score.frames[String(frame)];require184(layers&&layers.length===1,'NOT_SINGLE_FULL_STAGE_BACKGROUND');
  const l=layers[0];require184(l.slot===1&&l.member===s.member&&l.w===s.width&&l.h===s.height&&l.cx===216&&l.cy===165&&l.ink===0&&l.stretch===false,'SAVED_NATIVE_SCORE_LAYER_CHANGED');
  const typ=this.score.member_types[String(s.member)];require184(typ&&typ.kind==='xtra','NATIVE_FLASH_CAST_TYPE_MISMATCH');
  return s;
 }
 snapshot({frame,stage,operation}={}){
  const s=this.check(frame);
  require184(stage&&stage.width===WIDTH&&stage.height===HEIGHT&&operation==='(the stage).picture','STAGE_CAPTURE_CONTEXT_DRIFT');
  // Do not assume unknown native FLSH property layout or pixel-format parity.
  require184(this.allowResearchCandidate,'NATIVE_FLASH_SCALE_MODE_NOT_CERTIFIED');
  require184(this.mode==='showAll','MODE_NOT_BUILT_FOR_SOURCE_RESEARCH');
  if(!this.cache.has(frame))this.cache.set(frame,decode(frame));
  const pixels=new Uint8Array(this.cache.get(frame));
  const capture={frame,width:WIDTH,height:HEIGHT,format:'RGBA8888',pixels,
   provenance:'CP184_SOURCE_SWF_'+s.name+'_SCORE_FRAME_'+frame+'_SHOWALL__EXPERIMENTAL_NOT_NATIVE_DIRECTOR',
   isTestFixture:false,nativeDirectorStagePixelsCertified:false,scaleModeVerified:false};
  this.snapshots.push({frame,checksum:adler32(pixels),source:s.name,mode:this.mode,fidelity:'RESEARCH_UNCERTIFIED_FLASH_SCALING',nativeDirectorStagePixelsCertified:false});
  return capture;
 }
 audit(){return {checkpoint:184,stageSize:[WIDTH,HEIGHT],scaleMode:this.mode,sourceScoreChecked:true,originalFlashCastScaleModeDecoded:false,
  candidateAllowed:this.allowResearchCandidate,sourceMedia:['s1','s2'],stageFrameSnapshots:this.snapshots.slice(),nativeDirectorStagePictureCertified:false};}
}
root.GundamDirectorStageCP184={SourceStageCompositor184,adler32,decode,SPEC};
})(typeof window!=='undefined'?window:globalThis);
