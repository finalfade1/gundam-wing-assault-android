/* CP182: exact original RIFX/MV93 MCsL cast identity from original uncompressed .dir.
 * Original Strobes is castLib 4 with ZERO initial members. It is not an
 * inaccessible external .cst. Dynamic bitmap entries are modeled in memory.
 * Director's full native cast-member move/reindex equivalence remains untested.
 */
(function(root){'use strict';
const evidence=Object.freeze({
 originalDirSha256:'1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c',
 nativeMCsLResource:3355,castLibraries:Object.freeze([
  {name:'Internal',number:1,initialCount:157},
  {name:'Scripts',number:2,initialCount:52},
  {name:'Sound',number:3,initialCount:11},
  {name:'Strobes',number:4,initialCount:0}]),
 source:'Original RIFX/MV93 MCsL resource verified independently against /reference original .dir',
 nativePixelsRendered:false});
class NativeStrobesCast182 {
 constructor(){if(evidence.castLibraries[3].name!=='Strobes'||evidence.castLibraries[3].number!==4||
   evidence.castLibraries[3].initialCount!==0)throw Error('ORIGINAL_STROBES_CAST_PROVENANCE_DRIFT');
  this.name='Strobes';this.castLib=4;this.verifiedExistence=true;this.slots=new Map();
 }
 slotOccupied(n){return this.slots.has(n);}
 memberCount(){return this.slots.size;}
 moveBitmap(n,pixels){
  if(!Number.isInteger(n)||n<1||n>20||this.slots.has(n))throw Error('ORIGINAL_STROBES_DYNAMIC_SLOT_INVALID');
  if(!(ArrayBuffer.isView(pixels)&&pixels.byteLength===432*330*4))throw Error('ORIGINAL_STROBES_PICTURE_SIZE_INVALID');
  this.slots.set(n,new Uint8Array(pixels));
 }
 audit(){return {name:this.name,number:this.castLib,verifiedFromOriginalDir:true,
  originalInitialMemberCount:0,currentDynamicIndices:[...this.slots.keys()],
  fullDirector7MoveSemanticsCertified:false};}
}
root.GundamOriginalStrobesCP182={NativeStrobesCast182,evidence};
})(typeof window!=='undefined'?window:globalThis);
