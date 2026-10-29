#!/usr/bin/env python3
"""Offline CP192 APK host / CP193 asset transplant and APK Signing Scheme v2 signer.

This is an Android asset-only patcher, NOT a Gradle compiler. It preserves
all original native, dex and resources entries at their existing offsets.

Input base must be a valid v2-signed CP192 APK and input project a source zip
with android_studio/app/src/main/assets. It replaces game_cp192.html with
CP193's HTML (since the native Java loadUrl still names CP192), plus every
new/modified app asset. No production keys required; builds use a dedicated
throwaway debug key and must be uninstalled if the previous APK uses another key.
"""
import argparse, datetime, hashlib, io, os, pathlib, struct, zipfile, zlib
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding, rsa
from cryptography.x509 import Name, NameAttribute
from cryptography import x509
from cryptography.x509.oid import NameOID
from datetime import timezone

MAGIC=b'APK Sig Block 42'
V2_ID=0x7109871a
CHUNK=1024*1024

def u32(n):return struct.pack('<I',n)
def u64(n):return struct.pack('<Q',n)
def lp(data):return u32(len(data))+data

def read_source_assets(sourcezip, page='game_cp193.html'):
 with zipfile.ZipFile(sourcezip) as z:
  prefix='android_studio/app/src/main/assets/'
  out={}
  for n in z.namelist():
   if n.startswith(prefix) and not n.endswith('/'):
    asset=n[len(prefix):]
    out['assets/'+asset]=z.read(n)
  if 'assets/'+page not in out:raise ValueError('source has no '+page)
  out['assets/game_cp192.html']=out['assets/'+page]
  return out

def apk_parts(apk):
 eocd=apk.rfind(b'PK\x05\x06')
 if eocd<0:raise ValueError('no ZIP EOCD')
 if eocd+22+struct.unpack_from('<H',apk,eocd+20)[0]!=len(apk):raise ValueError('ZIP comment structure unsupported')
 count=struct.unpack_from('<H',apk,eocd+10)[0]
 cd_size=struct.unpack_from('<I',apk,eocd+12)[0]
 cd_start=struct.unpack_from('<I',apk,eocd+16)[0]
 if apk[cd_start-16:cd_start]!=MAGIC:raise ValueError('Base lacks v2 signing block')
 sblocksize=struct.unpack_from('<Q',apk,cd_start-24)[0]
 local_end=cd_start-sblocksize-8
 if struct.unpack_from('<Q',apk,local_end)[0]!=sblocksize:raise ValueError('Bad base signing block size')
 raw=apk[cd_start:cd_start+cd_size];entries=[];p=0
 while p<len(raw):
  if raw[p:p+4]!=b'PK\x01\x02':raise ValueError('Bad central dir entry')
  fn,ex,cm=struct.unpack_from('<HHH',raw,p+28);end=p+46+fn+ex+cm
  rec=raw[p:end];name=rec[46:46+fn].decode('utf-8')
  entries.append((name,rec));p=end
 if len(entries)!=count:raise ValueError('Count mismatch')
 return apk[:local_end],entries,apk[eocd:]

def create_local_and_cd(name,data,offset,level=6):
 nb=name.encode('utf-8');compress=zlib.compressobj(level=level,wbits=-15);packed=compress.compress(data)+compress.flush()
 crc=zlib.crc32(data)&0xffffffff
 # ZIP MS-DOS timestamp set 2026-10-22 00:00
 dostime=0;dosdate=((2026-1980)<<9)|(10<<5)|22
 flg=0x0800; method=8
 if len(packed)>=2**32 or len(data)>=2**32 or offset>=2**32:raise ValueError('Zip64 unsupported')
 loc=struct.pack('<IHHHHHIIIHH',0x04034b50,20,flg,method,dostime,dosdate,crc,len(packed),len(data),len(nb),0)+nb+packed
 cd=struct.pack('<IHHHHHHIIIHHHHHII',0x02014b50,0x0314,20,flg,method,dostime,dosdate,crc,len(packed),len(data),len(nb),0,0,0,0,0,offset)+nb
 return loc,cd

def content_digest(section1, section2, section3):
 # Android APK v2 chunked Merkle-style digest per the APK Signature Scheme v2 spec.
 chunks=[]
 for block in [section1,section2,section3]:
  for i in range(0,len(block),CHUNK):
   c=block[i:i+CHUNK]
   chunks.append(hashlib.sha256(b'\xa5'+u32(len(c))+c).digest())
 return hashlib.sha256(b'\x5a'+u32(len(chunks))+b''.join(chunks)).digest()

def make_key(root):
 root=pathlib.Path(root);root.mkdir(exist_ok=True,parents=True)
 keyfile=root/'cp193_debug_private.pem';certfile=root/'cp193_debug_cert.der'
 if keyfile.exists()!=certfile.exists():raise ValueError('Partial signing key files; refusing to rotate unexpectedly')
 if keyfile.exists():
  private=serialization.load_pem_private_key(keyfile.read_bytes(),password=None)
  cert=certfile.read_bytes()
 else:
  private=rsa.generate_private_key(public_exponent=65537,key_size=2048)
  subject=x509.Name([NameAttribute(NameOID.COMMON_NAME,'Gundam Wing CP193 Offline Debug')])
  now=datetime.datetime.now(timezone.utc)
  certificate=(x509.CertificateBuilder().subject_name(subject).issuer_name(subject).public_key(private.public_key())
               .serial_number(x509.random_serial_number()).not_valid_before(now-datetime.timedelta(days=1))
               .not_valid_after(now+datetime.timedelta(days=3650))
               .sign(private,hashes.SHA256()))
  cert=certificate.public_bytes(serialization.Encoding.DER)
  keyfile.write_bytes(private.private_bytes(serialization.Encoding.PEM,serialization.PrivateFormat.PKCS8,serialization.NoEncryption()))
  keyfile.chmod(0o600);certfile.write_bytes(cert)
 return private,cert

def make_v2(digest,private,cert):
 algid=0x0103 # RSA PKCS1 v1.5 SHA256
 dig=lp(u32(algid)+lp(digest))
 signed=lp(dig)+lp(lp(cert))+lp(b'')
 signature=private.sign(signed,padding.PKCS1v15(),hashes.SHA256())
 sigs=lp(u32(algid)+lp(signature))
 pub=private.public_key().public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo)
 signer=lp(signed)+lp(sigs)+lp(pub)
 value=lp(lp(signer))
 pair=u64(4+len(value))+u32(V2_ID)+value
 blocksize=len(pair)+24
 return u64(blocksize)+pair+u64(blocksize)+MAGIC

def verify_v2(out,cert):
 from cryptography.hazmat.primitives.asymmetric import padding
 from cryptography import x509
 data=pathlib.Path(out).read_bytes();eocd=data.rfind(b'PK\x05\x06')
 cd_start=struct.unpack_from('<I',data,eocd+16)[0]
 if data[cd_start-16:cd_start]!=MAGIC:raise ValueError('output no signature magic')
 size=struct.unpack_from('<Q',data,cd_start-24)[0];start=cd_start-size-8
 if struct.unpack_from('<Q',data,start)[0]!=size:raise ValueError('bad output block size')
 # compare signed chunked content digests and verify signer's actual RSA sig
 i=start+8;plen=struct.unpack_from('<Q',data,i)[0]
 pid=struct.unpack_from('<I',data,i+8)[0]
 if pid!=V2_ID:raise ValueError('unexpected signature ID')
 payload=data[i+12:i+8+plen]
 assert len(payload)==plen-4
 def next_lp(buf,p=0):
  n=struct.unpack_from('<I',buf,p)[0]
  return buf[p+4:p+4+n],p+4+n
 signers,p=next_lp(payload)
 if p!=len(payload):raise ValueError('bad signer vector')
 signer,sp=next_lp(signers)
 if sp!=len(signers):raise ValueError('extra signer')
 sd,p=next_lp(signer)
 signatures,p=next_lp(signer,p)
 pub_der,p=next_lp(signer,p)
 if p!=len(signer):raise ValueError('extra signer data')
 sigval,_=next_lp(signatures)
 assert struct.unpack_from('<I',sigval)[0]==0x0103
 sig,_=next_lp(sigval,4)
 x509.load_der_x509_certificate(cert).public_key().verify(sig,sd,padding.PKCS1v15(),hashes.SHA256())
 digests,p=next_lp(sd)
 certs,p=next_lp(sd,p)
 attrs,p=next_lp(sd,p)
 assert sd[p:] in (b'',b'\x00\x00\x00\x00')  # Android build-tools may append an empty extension field
 c,_=next_lp(certs)
 assert c==cert
 d,_=next_lp(digests)
 assert struct.unpack_from('<I',d)[0]==0x0103
 recorded,_=next_lp(d,4)
 actual=content_digest(data[:start],data[cd_start:eocd],data[eocd:eocd+16]+u32(start)+data[eocd+20:])
 if recorded!=actual:raise ValueError('APK V2 CONTENT DIGEST MISMATCH')
 return recorded.hex()

def build(base,source,dest,keydir,page="game_cp193.html"):
 base=pathlib.Path(base);source=pathlib.Path(source);dest=pathlib.Path(dest)
 original=base.read_bytes();prefix,existing,eocd=apk_parts(original)
 source_assets=read_source_assets(source,page=page)
 with zipfile.ZipFile(base) as z:
  patch={name:data for name,data in source_assets.items() if name not in z.namelist() or z.read(name)!=data}
 print('Unchanged APK entries:',len(existing),'changed/new assets:',len(patch))
 # Existing local records must remain identical for native binary resources alignment.
 # Filter entries with replaced names and append replacement payloads with new local offsets.
 records=[r for n,r in existing if n not in patch]
 newchunks=[];offset=len(prefix)
 for name in sorted(patch):
  loc,cd=create_local_and_cd(name,patch[name],offset)
  newchunks.append(loc);records.append(cd);offset+=len(loc)
 region1=prefix+b''.join(newchunks)
 region2=b''.join(records)
 cdloc=len(region1)
 if cdloc>0xffffffff or len(region2)>0xffffffff:raise ValueError('Zip64 not supported')
 oldcommentlen=struct.unpack_from('<H',eocd,20)[0]
 comment=eocd[22:22+oldcommentlen]
 output_eocd=struct.pack('<IHHHHIIH',0x06054b50,0,0,len(records),len(records),len(region2),cdloc,oldcommentlen)+comment
 private,cert=make_key(keydir)
 digest=content_digest(region1,region2,output_eocd)
 block=make_v2(digest,private,cert)
 # EOCD CD offset in final on-disk ZIP is after inserted APK signature block.
 corrected_eocd=output_eocd[:16]+u32(cdloc+len(block))+output_eocd[20:]
 dest.parent.mkdir(exist_ok=True,parents=True)
 dest.write_bytes(region1+block+region2+corrected_eocd)
 with zipfile.ZipFile(dest) as z:
  err=z.testzip()
  if err:raise ValueError('Corrupt APK zip member: '+err)
  for name,data in source_assets.items():
   if z.read(name)!=data:raise ValueError('Mismatch new asset '+name)
  if z.read('assets/game_cp192.html')!=source_assets['assets/'+page]:raise ValueError('CP193 entrypoint mapping error')
  for name,_ in existing:
   if name in patch:continue
   with zipfile.ZipFile(base) as bz:
    if z.read(name)!=bz.read(name):raise ValueError('Changed base entry: '+name)
 v2=verify_v2(dest,cert)
 print('APK:',dest,'bytes:',dest.stat().st_size,'changed assets:',len(patch),'v2 SHA256 digest:',v2)
 print('NOTE: new debug signing key; uninstall old CP192 first; do not use for production')
 return len(patch)

if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--source',required=True);p.add_argument('--output',required=True);p.add_argument('--keys',required=True);p.add_argument('--page',default='game_cp193.html')
 a=p.parse_args();build(a.base,a.source,a.output,a.keys,a.page)
