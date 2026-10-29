/* CP91 offline research-session save and import; user-initiated only. */
(function(root){'use strict';
const grid=root.CP86_UI?.model,sim=root.CP88_UI?.scheduler,ai=sim?.ai;
if(!grid||!ai||!sim||!root.SourceSession91)throw Error('CP91 session dependencies unavailable');
const q=id=>document.getElementById(id);
const holder=document.createElement('section');holder.id='session91';holder.className='pane';holder.innerHTML=`<h2>Checkpoint 91 · Research session save/resume</h2><p class="stage-note">Save original-source grid/AI/scheduler model state including pending battles. No Director event clock is restored or auto-resumed. The session is a research-format JSON document, NOT original game save data.</p><div class="controls"><button id="sessionExport91">Download research session</button><label>Restore a session JSON<input id="sessionImport91" type="file" accept=".json,application/json"></label><button id="sessionRestore91">Validate and restore selected file</button><button id="sessionVerify91">Check current model state</button><button id="sessionSaveAndroid91">Save local Android slot</button><button id="sessionLoadAndroid91">Restore local Android slot</button></div><pre id="sessionStatus91" role="status" aria-live="polite"></pre>`;
// Visible in focused mode and full research view; the parent is not hidden.
document.getElementById('playtest90').append(holder);
let selected=null;
const say=x=>{q('sessionStatus91').textContent=JSON.stringify(x,null,2);return x;};
q('sessionImport91').onchange=()=>{selected=q('sessionImport91').files?.[0]||null;say({status:selected?'FILE_SELECTED':'NO_FILE',name:selected?.name||null});};
q('sessionExport91').onclick=()=>{const x=root.SourceSession91.create(grid,ai,sim);if(x.status!=='EXPORTED')return say(x);const blob=new Blob([x.text],{type:'application/json'});const url=URL.createObjectURL(blob);try{const a=document.createElement('a');a.href=url;a.download='WingAssault_CP91_Research_Session.json';document.body.append(a);a.click();a.remove();return say({status:'SAVE_EXPORTED',bytes:x.text.length});}finally{URL.revokeObjectURL(url);}};
q('sessionVerify91').onclick=()=>{const x=root.SourceSession91.create(grid,ai,sim);say(x.status==='EXPORTED'?{status:'CURRENT_MODEL_VALID',bytes:x.text.length,format:'RESEARCH_ONLY'}:x);};
q('sessionSaveAndroid91').onclick=()=>{const bridge=root.LocalDiagnosticExport;
 if(typeof bridge?.saveSession!=='function')return say({status:'BLOCKED',code:'ANDROID_BRIDGE_UNAVAILABLE'});
 const x=root.SourceSession91.create(grid,ai,sim);if(x.status!=='EXPORTED')return say(x);
 try{const result=bridge.saveSession(x.text);return say({status:result?'ANDROID_SAVE_WRITTEN':'ANDROID_SAVE_REJECTED',bytes:x.text.length});}catch(e){return say({status:'BLOCKED',code:'ANDROID_SAVE_FAILED',reason:String(e.message||e)});}};
q('sessionLoadAndroid91').onclick=()=>{const bridge=root.LocalDiagnosticExport;
 if(typeof bridge?.loadSession!=='function')return say({status:'BLOCKED',code:'ANDROID_BRIDGE_UNAVAILABLE'});
 try{const text=bridge.loadSession();if(!text)return say({status:'BLOCKED',code:'NO_ANDROID_SESSION'});
 const r=root.SourceSession91.restore(text,grid,ai,sim);if(r.status==='RESTORED_RESEARCH_MODEL'){
  root.CP86_UI.renderUI?.();root.SourcePlaytest90?.sync?.();root.CP88_UI.print?.(r);
 }return say(r);}catch(e){return say({status:'BLOCKED',code:'ANDROID_LOAD_FAILED',reason:String(e.message||e)});}};
q('sessionRestore91').onclick=async()=>{if(!selected)return say({status:'BLOCKED',reason:'Choose session file first'});if(selected.size>1502048)return say({status:'BLOCKED',reason:'Session file too large'});
 try{const text=await selected.text();const r=root.SourceSession91.restore(text,grid,ai,sim);if(r.status==='RESTORED_RESEARCH_MODEL'){
 root.CP86_UI.renderUI?.();root.SourcePlaytest90?.sync?.();root.CP88_UI.print?.(r);
 }
 return say(r);}catch(e){return say({status:'BLOCKED',error:String(e.message||e)});}};
root.SourceSession91_UI={getModels:()=>({grid,ai,sim})};
})(window);
