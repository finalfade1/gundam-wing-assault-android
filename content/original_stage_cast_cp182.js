/* CP182: original Lingo stage-picture / bitmap / cast move data model.
 * NO default source of pixels, and NO implicit creation of a "Strobes" cast.
 * This source-level adapter can consume authentic stage pixels when a certified
 * Director-compatible compositor exists. Test snapshots are clearly non-native.
 * Not a Director 7 compositor; do not use to certify image or timing parity.
 */
(function(root){'use strict';
const SIZE={width:432,height:330};
const require182=(test,code)=>{if(!test)throw Error('CP182_STAGE_CAST: '+code);};
function checksum(bytes){ // Diagnostic checksum only; not a cryptographic provenance claim.
 let a=1,b=0;for(let i=0;i<bytes.length;i++){a=(a+bytes[i])%65521;b=(b+a)%65521;}
 return ((b*65536+a)>>>0).toString(16).padStart(8,'0');
}
class OriginalStageCast182 {
 constructor({snapshotProvider=null,castProvider=null}={}){
  require182(snapshotProvider===null||typeof snapshotProvider==='function','BAD_SNAPSHOT_PROVIDER');
  require182(castProvider===null||typeof castProvider==='function','BAD_CAST_PROVIDER');
  this.snapshotProvider=snapshotProvider;this.castProvider=castProvider;
  this.slots=new Map();this.captures=[];this.originalPixelsCertified=false;
 }
 preflight(frame,nextIndex){
  require182(frame===103||frame===104,'NATIVE_FRAME_MISMATCH');
  require182(nextIndex===frame-102,'ORIGINAL_STROBE_COUNTER_ORDER');
  if(!this.snapshotProvider)throw Error('ORIGINAL_FLASH_XTRA_STAGE_PIXELS_NOT_IMPLEMENTED: saved source score frames 103/104 use s1/s2 Flash Xtra members 138/139; CP84 compositor is diagnostic only');
  if(!this.castProvider)throw Error('ORIGINAL_NAMED_STROBES_CAST_UNAVAILABLE: no verified Strobes cast instance, do not create one silently');
  const snapshot=this.snapshotProvider({frame,stage:SIZE,operation:'(the stage).picture'});
  require182(snapshot&&snapshot.frame===frame,'STAGE_FRAME_DRIFT');
  require182(snapshot.width===432&&snapshot.height===330,'STAGE_DIMENSIONS_DRIFT');
  require182(snapshot.format==='RGBA8888','CAPTURE_PIXEL_FORMAT_UNSUPPORTED');
  const pixels=snapshot.pixels;
  require182(ArrayBuffer.isView(pixels)&&pixels.BYTES_PER_ELEMENT===1&&
   (Object.prototype.toString.call(pixels)==='[object Uint8Array]'||
    Object.prototype.toString.call(pixels)==='[object Uint8ClampedArray]'),'REQUIRES_ACTUAL_PIXEL_BYTES');
  require182(pixels.length===SIZE.width*SIZE.height*4,'INCOMPLETE_STAGE_IMAGE');
  require182(typeof snapshot.provenance==='string'&&snapshot.provenance.length>3,'MISSING_CAPTURE_PROVENANCE');
  const cast=this.castProvider({name:'Strobes',frame});
  require182(cast&&cast.name==='Strobes'&&cast.verifiedExistence===true,'NAMED_CAST_NOT_RESOLVED');
  require182(typeof cast.slotOccupied==='function'&&typeof cast.moveBitmap==='function'&&typeof cast.memberCount==='function',
   'DIRECTOR_CAST_OPERATIONS_UNIMPLEMENTED');
  require182(cast.slotOccupied(nextIndex)===false,'NATIVE_DESTINATION_CAST_SLOT_NOT_VERIFIED_EMPTY');
  require182(!this.slots.has(nextIndex),'STROBE_SLOT_ALREADY_WRITTEN');
  // Preflight before *any* mutation, including the original counter; source
  // external effects cannot be safely committed under missing-resource tests.
  return {frame,nextIndex,unusedOriginalN:cast.memberCount()+1,pixels:new Uint8Array(pixels),provenance:snapshot.provenance,
   fixture:!!snapshot.isTestFixture,cast,checksum:checksum(pixels)};
 }
 commit(staged){
  require182(staged&&staged.nextIndex===this.slots.size+1,'STROBE_COMMIT_OUT_OF_ORDER');
  require182(!this.slots.has(staged.nextIndex),'STROBE_DOUBLE_COMMIT');
  staged.cast.moveBitmap(staged.nextIndex,staged.pixels);
  const record={frame:staged.frame,slot:staged.nextIndex,name:'Strobes',
   sourceOperations:['new(#bitmap)','member(mem).picture = (the stage).picture',
    'n = the number of castMembers of castLib "Strobes" + 1',
    'move(member(mem), member(gStobeN,"Strobes"))'],
   rgbaBytes:staged.pixels.length,unusedOriginalN:staged.unusedOriginalN,checksum:staged.checksum,
   pixelsFromActualDirector:false,fixture:staged.fixture,provenance:staged.provenance};
  this.slots.set(staged.nextIndex,staged.pixels);this.captures.push(record);
  return {...record};
 }
 audit(){return {checkpoint:182,strobeSlots:[...this.slots.keys()],records:this.captures.map(x=>({...x})),
  nativeDirectorStagePixelsCertified:this.originalPixelsCertified,
  sourceStageCompositorImplemented:false,originalFlashXtraRenderingImplemented:false};}
}
root.GundamOriginalStageCastCP182={OriginalStageCast182,SIZE,checksum};
})(typeof window!=='undefined'?window:globalThis);
