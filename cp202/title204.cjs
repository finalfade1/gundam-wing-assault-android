// Decode the original lossless numeric cast bitmap into an indexed PNG.
// RGB modes measured under Director 7 on Win98, frame 3, 432x330 origin
// (166,158). Excluded window chrome, cursor and live percentage text.
// Keep every original index, including Windows system colors outside the cube.
'use strict';
const fs=require('node:fs'), path=require('node:path'), zlib=require('node:zlib'), assert=require('node:assert/strict');
const assets=path.join(__dirname,'../android_studio/app/src/main/assets');
const colors=
{"0":"dfdfdf","3":"0000cf","4":"cfcf00","6":"cf0000","11":"cfcf9a","12":"cfcf9a","13":"cfcf65",
"14":"cfcf30","16":"cf9acf","17":"cf9a9a","18":"cf9a9a","19":"cf9a65","20":"cf9a30",
"21":"cf9a00","24":"cf9a9a","25":"cf9a65","26":"cf9a30","27":"cf9a00","31":"cf6565",
"39":"cf3000","46":"a6cbf3","47":"c3dfc3","48":"9acf9a","50":"9acf30","51":"9acf00",
"52":"a6cbf3","53":"c3c3c3","54":"9a9a9a","55":"9a9a65","56":"9a9a30","57":"9a9a00",
"59":"9a9a9a","60":"9a9a9a","61":"9a9a65","62":"9a9a30","63":"9a9a00","66":"9a659a",
"67":"9a6565","68":"9a6530","69":"9a6500","73":"9a3065","74":"9a3030","75":"9a3000",
"80":"9a0030","81":"9a0000","88":"a6cbf3","89":"9a9a9a","90":"9a9a9a","91":"9a9a65",
"93":"9a9a00","95":"9a9acf","96":"828282","97":"9a9a65","98":"9a9a30","99":"828200",
"102":"9a659a","103":"9a6565","104":"9a6530","105":"9a6500","109":"9a3065","110":"9a3030",
"111":"9a3000","116":"9a0030","117":"820000","131":"659acf","132":"659a9a","133":"659a65",
"134":"659a30","135":"659a00","137":"65659a","138":"65659a","139":"656565","140":"656530",
"141":"656500","144":"65309a","145":"653065","146":"653030","147":"653000","151":"650065",
"152":"650030","153":"650000","167":"309a9a","168":"309a9a","169":"309a65","170":"309a30",
"172":"3065ff","173":"30659a","174":"30659a","175":"306565","176":"306530","177":"306500",
"179":"30309a","180":"30309a","181":"303065","182":"303030","183":"303000","185":"30009a",
"186":"30009a","187":"300065","188":"300030","189":"300000","207":"008200","208":"0065cf",
"209":"00659a","210":"00659a","211":"006565","212":"006530","213":"006500","214":"0030cf",
"215":"00309a","216":"00309a","217":"003065","218":"003030","219":"003000","221":"00009a",
"222":"000082","223":"000065","224":"000030","255":"000000"};
const png=fs.readFileSync(path.join(assets,'assets/m002.png'));
const data=[], w=432,h=330;
assert.equal(png.readUInt32BE(16),w);assert.equal(png.readUInt32BE(20),h);
assert.deepEqual([...png.subarray(24,29)],[8,2,0,0,0]);
for(let at=8;at<png.length;){
 const n=png.readUInt32BE(at);
 if(png.toString('ascii',at+4,at+8)==='IDAT')data.push(png.subarray(at+8,at+8+n));
 at+=n+12;
}
const scan=zlib.inflateSync(Buffer.concat(data)), pixels=Buffer.alloc((w+1)*h);
function paeth(a,b,c){
 const p=a+b-c,da=Math.abs(p-a),db=Math.abs(p-b),dc=Math.abs(p-c);
 return da<=db&&da<=dc?a:db<=dc?b:c;
}
const used=new Set();
for(let y=0;y<h;y++){
 const row=y*(w*3+1),filter=scan[row];assert(filter<=4);
 for(let x=0;x<w*3;x++){
  const i=row+x+1,up=i-w*3-1,a=x>=3?scan[i-3]:0,b=y?scan[up]:0,c=y&&x>=3?scan[up-3]:0;
  scan[i]+=[0,a,b,(a+b)>>1,paeth(a,b,c)][filter];
  if(x%3===0){
   const k=scan[i];assert(colors[k]);used.add(k);
   pixels[y*(w+1)+1+x/3]=k;
  }else assert.equal(scan[i],scan[i-1]);
 }
}
assert.equal(used.size,119);
const palette=Buffer.alloc(768);
for(const [index,color] of Object.entries(colors))palette.write(color,3*Number(index),3,'hex');
function chunk(type,bytes){
 const out=Buffer.alloc(bytes.length+12);out.writeUInt32BE(bytes.length);out.write(type,4);bytes.copy(out,8);
 let crc=-1;
 for(const b of out.subarray(4,-4)){
  crc^=b;
  for(let n=0;n<8;n++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
 }
 out.writeUInt32BE((~crc)>>>0,out.length-4);return out;
}
const header=Buffer.from(png.subarray(16,29));header[9]=3;
const result=Buffer.concat([png.subarray(0,8),chunk('IHDR',header),chunk('PLTE',palette),
 chunk('IDAT',zlib.deflateSync(pixels,{level:9})),chunk('IEND',Buffer.alloc(0))]);
const file=path.join(assets,'title204.png');
if(process.argv.includes('--write'))fs.writeFileSync(file,result);
const packed=fs.readFileSync(file);
assert(packed.subarray(0,813).equals(result.subarray(0,813)));
assert(zlib.inflateSync(packed.subarray(821,821+packed.readUInt32BE(813))).equals(pixels));
console.log('PASS title palette, 119 measured indices and 142560 source pixels');
