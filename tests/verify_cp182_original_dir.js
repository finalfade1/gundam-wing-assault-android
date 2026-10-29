'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),vm=require('node:vm');
const base=path.join(__dirname,'..'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const x=fs.readFileSync(path.join(base,'reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir'));
const data=JSON.parse(fs.readFileSync(path.join(base,'CP182_ORIGINAL_DIR_RECOVERY.json'),'utf8'));
assert.equal(x.length,1244550);assert.equal(sha(x),data.source_dir_sha256);
assert.equal(x.toString('latin1',0,4),'RIFX');assert.equal(x.toString('latin1',8,12),'MV93');
function get(index,tag){const p=76+index*20,off=x.readUInt32BE(p+8),size=x.readUInt32BE(p+4);
 assert.equal(x.toString('latin1',p,p+4),tag);assert.equal(x.toString('latin1',off,off+4),tag);
 assert.equal(x.readUInt32BE(off+4),size);return x.subarray(off+8,off+8+size);}
const cast=get(3355,'MCsL');assert.equal(cast.length,161);assert.equal(sha(cast),data.MCsL_sha256);
const names=['Internal','Scripts','Sound','Strobes'],counts=[157,52,11,0];
for(let i=0;i<names.length;i++){
 const token=Buffer.concat([Buffer.from([names[i].length]),Buffer.from(names[i])]);const p=cast.indexOf(token);
 assert(p>=0);assert.equal(cast.readUInt16BE(p+token.length+5),counts[i]);
 assert.equal(cast[p+token.length+8],i+1);
}
for(const a of data.recovered_embedded_SWF_resources){
 const r=get(a.mmap_index,'XMED'),f=fs.readFileSync(path.join(base,a.file));
 assert.equal(r.readUInt32BE(8),f.length);assert(r.subarray(12).equals(f));
 assert.equal(f.toString('latin1',0,3),'FWS');assert.equal(f.readUInt32LE(4),f.length);
 assert.equal(sha(f),a.swf_sha256);
}
const ctx=vm.createContext({window:{},console});
vm.runInContext(fs.readFileSync(path.join(base,'android_studio/app/src/main/assets/native_strobes_cast_cp182.js'),'utf8'),ctx);
const ctor=ctx.window.GundamOriginalStrobesCP182.NativeStrobesCast182;
const lib=new ctor();assert.equal(lib.castLib,4);assert.equal(lib.verifiedExistence,true);
assert.equal(lib.slots.size,0);assert.equal(lib.slotOccupied(1),false);
console.log(JSON.stringify({checkpoint:182,passed:true,originalDirBytes:x.length,
 originalNativeStrobesCast:{number:4,initialCount:0},originalEmbeddedFWSCount:5,
 allOriginalAssetsByteVerified:true,originalNativePixelParity:false}));
