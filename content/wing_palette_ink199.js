/* CP199: native Score palette commands and original BITD ink-mask projection.
 * Original unpaletted PNGs store 8-bit color indices in RGB as diagnostics.
 * A Web216 palette name alone DOES NOT identify the 256 index->RGB entries.
 * The existing transparent BITD mask candidates are source-derived, not proven
 * Macromedia 7 exact key/matte semantics. No silent fake palette mapping.
 */
(function(root){'use strict';
const SCORE=root.SOURCE_84;
if(!SCORE?.native_palette_commands||!SCORE?.members)throw Error('CP199_SCORE_AND_CAST_REQUIRED');
const PALETTES={'-8':'Web216','-1':'System Mac','0':'No explicit palette command'};
function inkBase(op){return Number(op.ink??0)&63;}
function paletteCommand(frame){return Number(SCORE.native_palette_commands[String(frame)]||0);}
function paletteState(frame){const command=paletteCommand(frame);return {frame,command,name:PALETTES[String(command)]||'Unresolved',
 indexToRGBVerified:false,web216CubeKnown:command===-8};}
function maskPath(member,ink,selectedKey){const meta=SCORE.members[String(member)];if(!meta)return null;
 const model=ink===8?'mt':ink===36?'bt':null;
 if(!model)return null;
 const images=meta.depth===8?meta.key_images?.[String(selectedKey)]:meta.key_images?.w;
 return images?.[model]||null;
}
class BitmapInk199 {
 constructor(stage){this.stage=stage;this.cache=new Map();this.inkMaskDraws=0;
  this.unverifiedInks=new Map();this.maskMissing=new Map();this.pendingImages=0;
  this.indexedPaletteFallbacks=0;this.indexCandidateDraws=0;this.paletteLog=[];this.selectedKey='255';
  this.useIndexedPaletteCandidate=true;}
 observe(frame){const p=paletteState(frame);if(!this.paletteLog.length||this.paletteLog[this.paletteLog.length-1].command!==p.command){this.paletteLog.push(p);if(this.paletteLog.length>24)this.paletteLog.shift();}return p;}
 missing(map,id){map.set(String(id),(map.get(String(id))||0)+1);}
 // Keep the already recovered CP40 color restoration when present, but apply
 // a separate source-bitmapped alpha mask for matte/background-transparent ink.
 maskedImage(op,preferLegacy=true){const m=SCORE.members[String(op.member)];if(!m)return null;
  const type=inkBase(op),path=maskPath(op.member,type,m.depth===8?this.selectedKey:'w');
  if(!path){this.missing(this.maskMissing,op.member);return null;}
  const mask=this.stage.extraImage(path);if(!mask){this.pendingImages++;return null;}
  const name='m'+String(op.member).padStart(3,'0')+'.png',entry=this.stage.images?.get(name);
  const indexed=(m.depth===8&&m.indexed_RGB_is_just_numeric_index&&this.useIndexedPaletteCandidate)
   ?this.stage.extraImage('assets/palette199/m'+String(op.member).padStart(3,'0')+'_macweb_candidate.png'):null;
  const colored=indexed||(preferLegacy&&entry?.ready?entry.image:this.stage.extraImage('assets/'+name));
  if(indexed)this.indexCandidateDraws++;
  if(!colored){this.pendingImages++;return null;}
  const sizeW=Number(m.width),sizeH=Number(m.height);
  const cacheKey=[op.member,type,m.depth,this.selectedKey,indexed?'source-index-palette-CANDIDATE':preferLegacy&&entry?.ready?'legacy':'source'].join(':');
  if(this.cache.has(cacheKey))return this.cache.get(cacheKey);
  if(!root.document?.createElement)return mask; // test-only fallback
  const canvas=root.document.createElement('canvas');canvas.width=sizeW;canvas.height=sizeH;
  const g=canvas.getContext('2d');if(!g)return mask;
  g.clearRect(0,0,sizeW,sizeH);g.drawImage(colored,0,0,sizeW,sizeH);
  g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0,sizeW,sizeH);
  g.globalCompositeOperation='source-over';this.cache.set(cacheKey,canvas);
  return canvas;
 }
 choose(op,preferLegacy=true){const ink=inkBase(op),id=Number(op.member),m=SCORE.members[String(id)];
  if(!m)return {status:'NO_SOURCE_MEMBER',image:null};
  if(ink===8||ink===36){const image=this.maskedImage(op,preferLegacy);return {status:image?'SOURCE_INK_MASK_APPLIED':'SOURCE_MASK_LOADING',image};}
  if(ink!==0){this.missing(this.unverifiedInks,ink);return {status:'UNSUPPORTED_NATIVE_INK',image:null};}
  const name='m'+String(id).padStart(3,'0')+'.png',legacy=this.stage.images?.get(name);
  const indexed=(m.depth===8&&m.indexed_RGB_is_just_numeric_index&&this.useIndexedPaletteCandidate)
   ?this.stage.extraImage('assets/palette199/m'+String(id).padStart(3,'0')+'_macweb_candidate.png'):null;
  const image=indexed||(preferLegacy&&legacy?.ready?legacy.image:this.stage.extraImage('assets/'+name));
  if(indexed)this.indexCandidateDraws++;else if(m.depth===8){this.indexedPaletteFallbacks++;}return {status:image?'OPAQUE_SOURCE_OR_CALIBRATION':'IMAGE_LOADING',image};
 }
 audit(){return {scorePaletteCommands:this.paletteLog.slice(),maskBasedInkDraws:this.inkMaskDraws,
  maskKeyHypothesis:this.selectedKey,unsupportedNativeInk:[...this.unverifiedInks],maskUnavailable:[...this.maskMissing],
  sourceIndexBitmapsWithoutVerifiedRGB:this.indexedPaletteFallbacks,indexPaletteCandidateDraws:this.indexCandidateDraws,
  alternateCandidateEnabled:this.useIndexedPaletteCandidate,
  candidateReference:'Mac default Director 4 system RGB table / shared Web216 6-level cube; Director 7 Web216 tail and active re-mapping unverified',
  native8BitPaletteRGBVerified:false,nativeMatteAndBackgroundMaskSemanticsCertified:false};}
}
root.GundamWingPaletteInk199={BitmapInk199,paletteState,maskPath,inkBase};
})(typeof window!=='undefined'?window:globalThis);
