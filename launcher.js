'use strict';
const $ = id => document.getElementById(id);
const status = text => { $('status').textContent = text; };
let worker, ready = false, downloading = false;
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
if (standalone) $('instructions').textContent = 'Prepare the offline files once, then play in portrait or landscape.';
function setReady(value){ready=value;$('play').disabled=!value;$('prepare').disabled=value||downloading;}
function rpc(command, onProgress){
  return new Promise((resolve,reject)=>{
    const channel = new MessageChannel();
    let timer;
    function arm(){clearTimeout(timer);timer=setTimeout(()=>{channel.port1.close();reject(Error('No response from offline engine. Reopen this app and retry.'));},65000);}
    arm();
    channel.port1.onmessage = ({data})=>{
      arm();
      if(data.type==='progress'){onProgress?.(data);return;}
      clearTimeout(timer);channel.port1.close();
      if(data.type==='error')reject(Error(data.message));else resolve(data);
    };
    worker.postMessage({command},[channel.port2]);
  });
}
async function init(){
  if(!('serviceWorker' in navigator)||!window.isSecureContext)throw Error('Open this beta in Safari over HTTPS.');
  await navigator.serviceWorker.register('./sw.js',{scope:'./'});
  const registration = await navigator.serviceWorker.ready;
  worker = registration.active;
  if(!navigator.serviceWorker.controller){
    await new Promise((resolve,reject)=>{let timer=setTimeout(()=>reject(Error('Offline engine is starting. Reload this page.')),12000);navigator.serviceWorker.addEventListener('controllerchange',()=>{clearTimeout(timer);resolve();},{once:true});});
  }
  // Always talk to the controlling version; this avoids cache version races on updates.
  worker=navigator.serviceWorker.controller || worker;
  const state=await rpc('status');
  setReady(state.ready);
  status(state.ready?'Offline files verified. Ready to play.':'Ready to prepare. '+state.cached+' of '+state.total+' files already present.');
}
$('prepare').addEventListener('click',async()=>{
  if(downloading||!worker)return;
  downloading=true;setReady(false);$('prepare').disabled=true;$('progress').hidden=false;status('Preparing files. Keep this app open…');
  try{
    const state=await rpc('prepare',p=>{$('progress').max=p.total;$('progress').value=p.done;status(`Preparing ${p.done} / ${p.total} files…`);});
    setReady(state.ready);status(state.ready?'All files verified. Ready to play offline.':'Download not complete; retry.');
  }catch(e){setReady(false);status(e.message);}
  finally{downloading=false;$('prepare').disabled=ready;$('progress').hidden=ready;}
});
$('play').addEventListener('click',()=>{if(ready)location.assign('./content/game_cp202.html');});
init().catch(e=>{status(e.message);$('prepare').disabled=true;});
