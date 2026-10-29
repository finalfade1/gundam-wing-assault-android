'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const P=path.join(__dirname,'..'),base=path.join(P,'android_studio/app/src/main/assets'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function load(){const c=vm.createContext({window:{},console});for(const f of ['data.js','source_stage_pixels_cp184.js','source_stage_compositor_cp184.js'])vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),c,{filename:f});return c.window;}
const info=JSON.parse(fs.readFileSync(path.join(P,'CP184_STAGE_EVIDENCE.json'))),w=load(),spec=w.GundamDirectorStageCP184;
function sourceFrame(){return new spec.SourceStageCompositor184({score:w.SOURCE_84,allowResearchCandidate:true});}
const context={stage:{width:432,height:330},operation:'(the stage).picture'};
let count=0;
function check(desc,fn){fn();count++;console.log('PASS',desc);}
check('Source native data properties and 363-frame score',()=>{
 assert.equal(info.evidence.shared_flash_options_byte_equal,true);
 assert.equal(info.source_consistent_frames.length,2);
 assert.equal(info.evidence.native_FLSH_scaleMode_byte_index,'UNRESOLVED_NO_DOCUMENTED_SERIALIZATION_MAP');
 assert.equal(Object.keys(w.SOURCE_84.frames).length,363);
});
check('Default production stage renderer refuses unverified Flash scaling',()=>{
 const s=new spec.SourceStageCompositor184({score:w.SOURCE_84});
 assert.throws(()=>s.snapshot({frame:103,...context}),/NATIVE_FLASH_SCALE_MODE_NOT_CERTIFIED/);
 assert.equal(s.snapshots.length,0);assert.equal(s.audit().nativeDirectorStagePictureCertified,false);
});
check('Explicit research snapshot per original score identity and per-frame content',()=>{
 const s=sourceFrame();for(const fr of [103,104]){
  const px=s.snapshot({frame:fr,...context});assert.equal(px.pixels.length,432*330*4);
  assert.equal(px.isTestFixture,false);assert.equal(px.scaleModeVerified,false);
  assert.match(px.provenance,/EXPERIMENTAL_NOT_NATIVE_DIRECTOR/);
  const match=info.source_consistent_frames.find(x=>x.frame===fr).modes.find(x=>x.name==='showAll');
  assert.equal(sha(Buffer.from(px.pixels)),match.sha256);assert.equal(spec.adler32(px.pixels),w.GundamCP184EncodedStage.rgbaAdler[String(fr)]);
 }
 assert.notEqual(s.snapshots[0].checksum,s.snapshots[1].checksum);
});
check('Every native source score sprite property enforced',()=>{
 const badProps=[['member',1],['w',1],['h',20],['cx',215],['cy',167],['ink',36],['stretch',true],['slot',5]];
 for(const [key,value] of badProps){
  const altered=structuredClone(JSON.parse(JSON.stringify(w.SOURCE_84)));altered.frames['103'][0][key]=value;
  const compositor=new spec.SourceStageCompositor184({score:altered,allowResearchCandidate:true});
  assert.throws(()=>compositor.snapshot({frame:103,...context}),/SAVED_NATIVE_SCORE_LAYER_CHANGED/);
 }
});
check('Invalid score layer count and bogus source member type refuse capture',()=>{
 const score=structuredClone(JSON.parse(JSON.stringify(w.SOURCE_84)));score.frames['103'].push({...score.frames['103'][0],slot:2});
 assert.throws(()=>new spec.SourceStageCompositor184({score,allowResearchCandidate:true}).snapshot({frame:103,...context}),/NOT_SINGLE_FULL_STAGE_BACKGROUND/);
 const c=structuredClone(JSON.parse(JSON.stringify(w.SOURCE_84)));c.member_types['138'].kind='bitmap';
 assert.throws(()=>new spec.SourceStageCompositor184({score:c,allowResearchCandidate:true}).snapshot({frame:103,...context}),/NATIVE_FLASH_CAST_TYPE_MISMATCH/);
});
check('Invalid stage and unsupported candidate mode fail closed',()=>{
 const a=sourceFrame();assert.throws(()=>a.snapshot({frame:102,...context}),/UNSUPPORTED_FRAME/);
 assert.throws(()=>a.snapshot({frame:103,stage:{width:431,height:330},operation:'(the stage).picture'}),/STAGE_CAPTURE_CONTEXT_DRIFT/);
 assert.throws(()=>new spec.SourceStageCompositor184({score:w.SOURCE_84,allowResearchCandidate:true,mode:'exactFit'}).snapshot({frame:103,...context}),/MODE_NOT_BUILT_FOR_SOURCE_RESEARCH/);
});
check('Mutated original candidate transport is rejected before handoff',()=>{
 const c=vm.createContext({window:{},console});
 const raw=fs.readFileSync(path.join(base,'source_stage_pixels_cp184.js'),'utf8');
 const tampered=raw.replace(/("103":")([A-Za-z0-9+/=]+)/,(_m,prefix,payload)=>prefix+'*'+payload.slice(1));
 assert.notEqual(tampered,raw);
 vm.runInContext(fs.readFileSync(path.join(base,'data.js'),'utf8'),c);
 vm.runInContext(tampered,c);
 vm.runInContext(fs.readFileSync(path.join(base,'source_stage_compositor_cp184.js'),'utf8'),c);
 assert.throws(()=>c.window.GundamDirectorStageCP184.decode(103),/BAD_BASE64_SYMBOL|RLE_/);
 assert.equal(spec.decode(103).length,432*330*4);
});
check('Rendered candidates have opaque original stage background',()=>{
 const a=spec.decode(103),b=spec.decode(104);
 for(const x of [a,b])for(let i=3;i<x.length;i+=4)assert.equal(x[i],255);
 assert.notEqual(sha(a),sha(b));
});
check('Native palette/ink witnesses remain source-scoped, not RGBA parity',()=>{
 assert.equal(info.source_consistent_frames[0].source_palette_instruction,-8);
 assert.equal(info.source_consistent_frames[1].score_ink,0);
 assert.equal(info.native_director_pixel_parity,false);
});
console.log('PASS CP184 stage safety: '+count+' groups; opt-in source candidate is not native Director raster certification.');
