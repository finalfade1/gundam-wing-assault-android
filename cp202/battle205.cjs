// Rebuild an indexed battle atlas from the supplied uncolored BITD exports
// and their original edge-connected white mattes, without runtime readback.
'use strict';
const fs=require('node:fs'),path=require('node:path'),z=require('node:zlib'),assert=require('node:assert/strict');
const A=path.resolve(__dirname,'../android_studio/app/src/main/assets');
global.window=globalThis;
require(path.join(A,'data.js'));require(path.join(A,'wing_battle205.js'));
const ending=process.argv.includes('--ending');
const {rects,width,height}=ending?GundamEnd209:GundamBattle205;
assert.equal(SOURCE_84.native_palette_commands[114],-8);
assert.equal(rects.size,ending?9:33);
for(const f of [176,266])assert.equal(SOURCE_84.native_palette_commands[f],-8);
// Frame 114 uses Web216 in Windows order, starting at index 10.
// The endpoint colors outside the cube are approximations. In particular
// 244 is dark outline ink in the Director 7 Sandrock reference.
const palette=Buffer.alloc(768);
for(let n=0;n<216;n++)for(let j=0;j<3;j++)
 palette[(n+10)*3+j]=255-51*(Math.floor(n/(6**(2-j)))%6);
const endpoints={0:'ffffff',4:'ffff00',5:'00ff00',6:'ff0000',7:'808080',8:'a0a0a4',9:'fffbf0',
 244:'111111',245:'dfdfdf',246:'a6caf0',247:'c0dcc0',248:'c0c0c0',249:'008080',
 251:'000080',252:'808000',253:'008000',254:'800000',255:'000000'};
for(const [i,c] of Object.entries(endpoints))palette.write(c,i*3,3,'hex');
function paeth(a,b,c){
 const p=a+b-c,d=Math.abs(p-a),e=Math.abs(p-b),f=Math.abs(p-c);
 return d<=e&&d<=f?a:e<=f?b:c;
}
function read(name,w,h,bpp){
 const png=fs.readFileSync(path.join(A,'assets',name+'.png')),parts=[];
 assert.equal(png.readUInt32BE(16),w);assert.equal(png.readUInt32BE(20),h);
 assert.deepEqual([...png.subarray(24,29)],[8,bpp===4?6:2,0,0,0]);
 for(let i=8;i<png.length;){
  const n=png.readUInt32BE(i);
  if(png.toString('ascii',i+4,i+8)==='IDAT')parts.push(png.subarray(i+8,i+8+n));
  i+=12+n;
 }
 const data=z.inflateSync(Buffer.concat(parts)),pitch=w*bpp+1;
 assert.equal(data.length,pitch*h);
 const out=Buffer.alloc(w*h);
 for(let y=0;y<h;y++){
  const f=data[y*pitch];assert(f<=4);
  for(let x=0;x<w*bpp;x++){
   const i=y*pitch+1+x,a=x>=bpp?data[i-bpp]:0,b=y?data[i-pitch]:0,c=y&&x>=bpp?data[i-pitch-bpp]:0;
   data[i]+=[0,a,b,(a+b)>>1,paeth(a,b,c)][f];
   if(x%bpp===bpp-1){
    if(bpp===3)assert(data[i]===data[i-1]&&data[i]===data[i-2]);
    out[y*w+Math.floor(x/bpp)]=data[i];
   }
  }
 }
 return out;
}
// Index 1 is unused in the battle art. Reserve it for transparent pixels,
// so opaque white inside the silhouettes and black linework both survive.
const pixels=Buffer.alloc((width+1)*height,1);
for(let y=0;y<height;y++)pixels[y*(width+1)]=0;
for(const [id,[x,y,w,h]] of rects){
 const name='m'+String(id).padStart(3,'0'),src=read(name,w,h,3);
 const opaque=ending?![122,131,135,136].includes(id):id===1||id>=58&&id<=62;
 const mask=opaque?null:read(name+'_mt0',w,h,4);
 let count=0;
 for(let i=0;i<src.length;i++){
  const k=src[i];assert((k>=10&&k<=225)||Object.hasOwn(endpoints,k));
  if(mask&&mask[i]===0){assert.equal(k,0);continue;}
  if(mask)assert.equal(mask[i],255);
  pixels[(y+Math.floor(i/w))*(width+1)+1+x+i%w]=k;count++;
 }
 assert(count>0);
}
function chunk(type,bytes){
 const out=Buffer.alloc(bytes.length+12);out.writeUInt32BE(bytes.length);out.write(type,4);bytes.copy(out,8);
 let crc=-1;
 for(const b of out.subarray(4,-4)){
  crc^=b;
  for(let n=0;n<8;n++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
 }
 out.writeUInt32BE((~crc)>>>0,out.length-4);return out;
}
const header=Buffer.alloc(13);header.writeUInt32BE(width);header.writeUInt32BE(height,4);header[8]=8;header[9]=3;
const start=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),
 chunk('PLTE',palette),chunk('tRNS',Buffer.from([255,0]))]);
const file=path.join(A,ending?'ending209.png':'battle205.png');
if(process.argv.includes('--write'))fs.writeFileSync(file,Buffer.concat([start,
 chunk('IDAT',z.deflateSync(pixels,{level:9})),chunk('IEND',Buffer.alloc(0))]));
const packed=fs.readFileSync(file),n=start.length;
assert(packed.subarray(0,n).equals(start));
assert(z.inflateSync(packed.subarray(n+8,n+8+packed.readUInt32BE(n))).equals(pixels));
console.log('PASS',rects.size,ending?'ending':'battle and transition','bitmaps, RGB palette and source mattes',width,height);
