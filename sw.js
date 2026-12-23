'use strict';
const VERSION='wing-cp209-ios1-4cbbaa03';
const CACHE=VERSION;
const base=new URL(self.registration.scope);
const url=p=>new URL(p,base).href;
const entry=url('content/game_cp202.html');
const shell=['./','index.html','launcher.js','launcher.css','manifest.webmanifest','icon.png','ios-compat.js','asset-list.json'];
let indexPromise, preparation;
const cache=()=>caches.open(CACHE);
async function getIndex(){
  if(!indexPromise)indexPromise=(async()=>{
    const c=await cache(), cached=await c.match(url('asset-list.json'));
    if(!cached)throw Error('Offline manifest missing; reload while online.');
    const body=await cached.json();
    if(body.version!==VERSION||!Array.isArray(body.files))throw Error('Incorrect offline manifest version.');
    return body.files;
  })().catch(e=>{indexPromise=null;throw e;});
  return indexPromise;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const c=await cache();await c.addAll(shell.map(p=>new Request(url(p),{cache:'reload'})));await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
async function checkStatus(){
  const c=await cache(), files=await getIndex();
  const keys=new Set((await c.keys()).map(r=>r.url));
  const n=files.reduce((count,x)=>count+Number(keys.has(url(x.path))),0);
  return {ready:n===files.length,cached:n,total:files.length};
}
async function verify(response,file){
  if(!response.ok)throw Error('HTTP '+response.status+' for '+file.path);
  const bytes=await response.clone().arrayBuffer();
  if(bytes.byteLength!==file.size)throw Error('Size mismatch for '+file.path);
  // Compare Git's blob hash rather than trusting a 200 response (which could
  // be a host error page or wrong revision). TLS is also required by SW.
  const header=new TextEncoder().encode('blob '+bytes.byteLength+'\0');
  const data=new Uint8Array(header.length+bytes.byteLength);data.set(header);data.set(new Uint8Array(bytes),header.length);
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',data)),b=>b.toString(16).padStart(2,'0')).join('');
  if(hash!==file.sha)throw Error('Integrity mismatch for '+file.path);
}
async function prepare(port){
  if(preparation)throw Error('A download is already running. Keep the app open and retry.');
  preparation=(async()=>{
    const files=await getIndex(),c=await cache(),existing=new Set((await c.keys()).map(r=>r.url));
    let done=files.filter(x=>existing.has(url(x.path))).length;
    const todo=files.filter(x=>!existing.has(url(x.path)));
    port.postMessage({type:'progress',done,total:files.length});
    for(let i=0;i<todo.length;i+=8){
      const results=await Promise.allSettled(todo.slice(i,i+8).map(async file=>{
        const req=new Request(url(file.path),{cache:'reload',credentials:'same-origin'});
        const response=await fetch(req);await verify(response,file);await c.put(req,response);
        port.postMessage({type:'progress',done:++done,total:files.length});
      }));
      const failed=results.find(x=>x.status==='rejected');if(failed)throw failed.reason;
    }
    return await checkStatus();
  })();
  try{return await preparation;}finally{preparation=null;}
}
self.addEventListener('message',event=>{
  const port=event.ports[0];if(!port)return;
  event.waitUntil((async()=>{
    try{const command=event.data?.command;const value=command==='prepare'?await prepare(port):command==='status'?await checkStatus():null;
      if(!value)throw Error('Unknown offline command');port.postMessage({type:'result',...value});
    }catch(e){port.postMessage({type:'error',message:String(e.message||e).slice(0,350)});}
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request,u=new URL(request.url);
  if(request.method!=='GET'||!u.href.startsWith(base.href))return;
  // Only our own launcher and the existing offline runtime are intercepted.
  const relative=u.href.slice(base.href.length);
  if(relative!==''&&!shell.includes(relative)&&!relative.startsWith('content/'))return;
  event.respondWith((async()=>{
    const c=await cache();let result=await c.match(request);
    if(!result&&request.mode==='navigate'&&u.pathname===base.pathname)result=await c.match(url('./'));
    if(!result)return new Response('Offline file not prepared. Go back to the launcher and prepare again while connected.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
    if(u.href===entry&&request.mode==='navigate'){
      const markup=await result.text();
      if(!/<head\b[^>]*>/i.test(markup))return new Response('Unsupported entry document',{status:500});
      const script='<script src="'+url('ios-compat.js')+'"></script>';
      const styles='<style>canvas{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}html{overscroll-behavior:none}</style>';
      const html=markup.replace(/<head\b[^>]*>/i,m=>m+script+styles);
      return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
    }
    return result;
  })());
});
