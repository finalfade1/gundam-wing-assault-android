/* CP92: opt-in device-readiness diagnostic; local only, no network or device identifiers. */
(function(root){'use strict';
const doc=root.document;if(!doc)return;
const target=doc.getElementById('playtest90');if(!target)throw Error('CP92 needs touch-first research UI');
const pane=doc.createElement('section');pane.id='device92';pane.className='pane';
pane.innerHTML='<h2>Checkpoint 92 · Device-readiness tests</h2>'+
 '<p class="stage-note">Measures this device when clicked. Tests are local; no personal identifiers or network requests. A passing check is not a Director rendering certification.</p>'+
 '<div class="controls"><button id="deviceRun92">Run local device checks</button><button id="deviceExport92">Export results JSON</button></div><pre id="deviceResult92" role="status" aria-live="polite"></pre>';
target.append(pane);const byId=id=>doc.getElementById(id);
let last=null;
function assetImage(path){return new Promise(resolve=>{
 const img=new root.Image();let ended=false;
 const done=(ok)=>{if(!ended){ended=true;resolve({path,loaded:ok,width:ok?img.naturalWidth:0,height:ok?img.naturalHeight:0});}};
 img.onload=()=>done(true);img.onerror=()=>done(false);img.src=path;
 root.setTimeout?.(()=>done(false),5000);
 // Do not fabricate success if Android blocks bundled resource access.
 });}
function inspect(){const canvas=byId('stage'),grid=byId('gridStage86'),AudioContext=root.AudioContext||root.webkitAudioContext;
 return {checkpoint:92,claim:'OFFLINE_RESEARCH_MODEL_NOT_DIRECTOR_RUNTIME',utc:new Date().toISOString(),
  deviceClass:root.LocalDiagnosticExport?'android_webview':'browser',
  innerWidth:root.innerWidth||0,innerHeight:root.innerHeight||0,devicePixelRatio:root.devicePixelRatio||1,
  stagePixels:canvas?{width:canvas.width,height:canvas.height}:null,
  gridPixels:grid?{width:grid.width,height:grid.height}:null,
  audioApiAvailable:typeof AudioContext==='function',audioPlaybackActuallyTested:false,
  androidSaveBridgeAvailable:typeof root.LocalDiagnosticExport?.saveSession==='function',
  currentResearchSession:root.SourceSession91_UI?.getModels?root.SourceSession91.create(...(() => {const m=root.SourceSession91_UI.getModels();return [m.grid,m.ai,m.sim]})()).status:'UNAVAILABLE',
  directorRuntimeValidated:false,androidApkBuildValidated:false};}
async function run(){let report=inspect();report.assetChecks=await Promise.all(['assets/kaboom_01.png','assets/kaboom_13.png','assets/kaboom_25.png'].map(assetImage));
 report.assetCountPassed=report.assetChecks.filter(x=>x.loaded).length;
 report.notes=['This diagnostic does not play any sound or invoke unresolved event transitions.',
 'Test portrait orientation and open-screen orientation separately.',
 'If a bundled asset fails to load, investigate WebView file-origin rules before gameplay fidelity.'];
 last=report;byId('deviceResult92').textContent=JSON.stringify(report,null,2);return report;}
byId('deviceRun92').onclick=()=>{run().catch(e=>{byId('deviceResult92').textContent='Diagnostic failed: '+String(e.message||e);});};
byId('deviceExport92').onclick=()=>{if(!last){byId('deviceResult92').textContent='Run local device checks before exporting.';return;}
 const blob=new Blob([JSON.stringify(last,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);
 const a=doc.createElement('a');a.href=url;a.download='WingAssault_CP92_Device_Readiness.json';a.click();root.setTimeout(()=>URL.revokeObjectURL(url),1000);};
root.SourceDevice92={inspect,run,last:()=>last};
})(typeof window!=='undefined'?window:globalThis);
