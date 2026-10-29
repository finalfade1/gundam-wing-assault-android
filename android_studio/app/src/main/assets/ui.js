(function(){'use strict';
const el=id=>document.getElementById(id);let lastStats={};
let en;en=new SourceEngine84.Engine84(window.SOURCE_84,el('stage'),s=>{lastStats=s;if(en)update();});
let timer=null;function update(){
  el('fval').textContent=en.frame;el('frame').value=en.frame;
  el('filmval').textContent=en.frameFilm;el('swfval').textContent=en.swfFrame;
  const s=lastStats||{};
  el('metrics').innerHTML=`<div class="metric">Frame <strong>${s.frame||1}</strong></div><div class="metric">Saved layers <strong>${s.layers||0}</strong></div><div class="metric">Candidate rendered layers <strong>${s.drawn||0}</strong></div><div class="metric">Blocked/unresolved layers <strong>${s.blocked||0}</strong></div><div class="metric">Nested candidate children <strong>${s.filmChildrenRendered||0}</strong></div>`;
  el('layers').textContent=en.lastOps.map(o=>`#${String(o.channel).padStart(2)} ${o.name} [${o.kind}, ${SourceEngine84.INK[o.ink]||o.ink}] ${o.drawn?'SOURCE CANDIDATE':'UNRESOLVED'}\n  ${o.why}`).join('\n');
}
function setf(n){en.setFrame(n)}
el('frame').oninput=e=>setf(+e.target.value);el('prev').onclick=()=>setf(en.frame-1);el('next').onclick=()=>setf(en.frame+1);
for(const x of document.querySelectorAll('#quick button'))x.onclick=()=>setf(+x.dataset.f);
el('key').onchange=e=>en.options({key:e.target.value});el('geo').onchange=e=>en.options({geometry:e.target.value});
el('film').oninput=e=>en.options({frameFilm:+e.target.value});el('swf').oninput=e=>en.options({swfFrame:+e.target.value});
for(const [id,key] of [['uncertainty','unknown'],['masks','masks'],['nested','nested'],['swfeffect','swf']])el(id).onchange=e=>en.options({[key]:e.target.checked});
el('play').onclick=()=>{if(timer){clearInterval(timer);timer=null;el('play').textContent='Play saved states (4 Hz — NOT game timing)';}else{timer=setInterval(()=>setf(en.frame===363?1:en.frame+1),250);el('play').textContent='Stop diagnostic stepping';}};
el('shot').onclick=()=>{if(window.LocalDiagnosticExport&&window.LocalDiagnosticExport.savePng){window.LocalDiagnosticExport.savePng(en.screenshot(),en.frame);return;}const a=document.createElement('a');a.href=en.screenshot();a.download='Gundam_Source84_Frame_'+String(en.frame).padStart(3,'0')+'_DIAGNOSTIC.png';a.click();};
document.addEventListener('keydown',e=>{if(e.target.matches('input,select,button'))return;if(e.key==='ArrowLeft')setf(en.frame-1);if(e.key==='ArrowRight')setf(en.frame+1);});
window.CP84_UI={engine:en,diagnostic:true};update();
})();
