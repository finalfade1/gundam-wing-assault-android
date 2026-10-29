/* CP90: touch-first source gameplay test controls; all transitions through CP88 scheduler. */
(function(root){'use strict';
const q=id=>document.getElementById(id),sim=root.CP88_UI?.scheduler,grid=root.CP86_UI?.model;
if(!sim||!grid)throw Error('CP90 source gameplay dependencies missing');
const wrap=document.createElement('section');wrap.id='playtest90';wrap.className='pane';wrap.innerHTML=`<h2>Checkpoint 90 · Foldable gameplay test mode</h2>
<p class="stage-note">Original movement, AI priorities and combat mathematics; no verified Director event clock. Automatic steps stop at missing RNG, combat inputs and post-battle transitions.</p>
<div class="controls"><label>Strategy draw 1–7<input id="ptStrategy90" type="number" value="1" min="1" max="7"></label><button id="ptSetStrategy90">Choose source strategy</button>
<label>Player unit<select id="ptActor90"></select></label><label>Legal grid destination<select id="ptDest90"></select></label>
<button id="ptMove90">Move source Gundam</button><button id="ptStep90">Next bounded event</button><button id="ptRun90">Run until safety boundary</button><button id="ptStopAudio90">Stop all audio</button>
<button id="ptLeave90">Exit focused playtest</button><button id="ptDownload90">Export scheduler trace</button></div>
<pre id="ptStatus90" role="status" aria-live="polite" style="white-space:pre-wrap;max-height:190px;overflow:auto;font:12px ui-monospace,monospace"></pre>`;
const main=document.querySelector('main.layout');const stage=main?.querySelector('.stagebox');if(!main||!stage)throw Error('CP90 stage missing');stage.after(wrap);
const btn=document.createElement('button');btn.id='ptEnter90';btn.textContent='Enter focused game test';document.querySelector('header').append(btn);
const getNum=id=>Number(q(id).value);
function sync(){const oldA=q('ptActor90').value,oldD=q('ptDest90').value;
 const a=q('ptActor90'),d=q('ptDest90');a.replaceChildren();
 for(const u of Object.values(grid.units).filter(x=>x.side==='player'&&x.alive)){
  const op=document.createElement('option');op.value=u.slot;op.textContent=u.name+' ('+u.grid+')';a.add(op);
 }if([...a.options].some(o=>o.value===oldA))a.value=oldA;
 d.replaceChildren();if(grid.turn===1&&!grid.motion&&!grid.encounter){const slot=Number(a.value),unit=grid.units[slot];if(unit){const keep=grid.selected;grid.selected=slot;let cells=[];try{cells=grid.possible(slot);}finally{grid.selected=keep;}
 for(const cell of cells){const op=document.createElement('option');op.value=cell;op.textContent='Cell '+cell+(grid.grid[cell]?.occupant?' · combat':'');d.add(op);}}}
 if([...d.options].some(o=>o.value===oldD))d.value=oldD;
 root.CP86_UI.renderUI();
}
function say(x){q('ptStatus90').textContent=JSON.stringify({status:x.status||x.op||'EVENT',result:x,source_runtime_verified:false},null,2);root.CP88_UI.print(x);sync();return x;}
function focus(on){document.body.classList.toggle('cp90-focus',on);if(on){const toggle=q('gridActivate86');if(q('gridStage86').style.display!=='block')toggle.click();sync();stage.scrollIntoView({block:'start'});}else btn.focus();}
btn.onclick=()=>focus(true);q('ptLeave90').onclick=()=>focus(false);
q('ptActor90').onchange=sync;
q('ptSetStrategy90').onclick=()=>say(sim.strategy(getNum('ptStrategy90')));
q('ptMove90').onclick=()=>say(sim.player(getNum('ptActor90'),getNum('ptDest90')));
q('ptStep90').onclick=()=>say(sim.step());
q('ptRun90').onclick=()=>say(sim.run({maxSteps:100}));
q('ptStopAudio90').onclick=()=>say(root.SourceAudio90_UI?.stopAll()||{status:'NO_AUDIO_MANAGER'});
q('ptDownload90').onclick=()=>q('schedDownload88').click();
const css=document.createElement('style');css.textContent=`#playtest90{grid-column:1/-1}#ptEnter90{margin:8px 0 0;min-height:42px;background:#315980}
.cp90-focus .layout{grid-template-columns:1fr;max-width:1200px;gap:8px;padding:8px}
.cp90-focus .layout > section:not(.stagebox):not(#playtest90){display:none}
.cp90-focus .stagebox{padding:8px}.cp90-focus #playtest90 button,.cp90-focus #playtest90 select{min-height:48px}
.cp90-focus #stage,.cp90-focus #gridStage86{width:100%;max-width:100%;touch-action:none}
.cp90-focus .stage{max-width:min(95vw,950px)}.cp90-focus header{padding:6px 12px}
@media(min-width:850px) and (orientation:landscape){.cp90-focus .layout{grid-template-columns:minmax(390px,1.4fr) minmax(310px,1fr)}.cp90-focus #playtest90{grid-column:2;grid-row:1}.cp90-focus .stagebox{grid-column:1;grid-row:1}}
@media(max-width:500px){#playtest90 .controls{grid-template-columns:1fr 1fr;gap:7px}}`;
document.head.append(css);sync();root.SourcePlaytest90={sync,focus,scheduler:sim};
})(window);
