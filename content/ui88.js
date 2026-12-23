/* CP88 research turn scheduler UI. No network, no automated Director runtime. */
(function(){'use strict';
const q=id=>document.getElementById(id);
const grid=window.CP86_UI.model,ai=window.CP87_UI.ai;
const sim=new SourceScheduler92.Scheduler92(grid,ai,SourceContinuation87);
const opt=id=>q(id).value===''?null:Number(q(id).value);
function print(x){q('schedOutput88').textContent=JSON.stringify(x,null,2);q('schedTrace88').textContent=sim.trace.slice(-18).map(e=>e.seq+' '+e.op+' '+(e.code||e.status||'')).join('\n');
 q('schedPhase88').textContent=sim.terminal?'Terminal request: '+sim.terminal:sim.pending?'Battle continuation approval required':sim.retreat?'Conditional retreat in progress':grid.encounter?'Battle inputs required':grid.motion?'Movement in progress':grid.turn===1?'Player turn':grid.turn===-1?'Bot turn':'Unverified scheduler boundary';
 CP86_UI.renderUI();}
function draws(){return {guardDraw:opt('schedGuard88'),fallbackDraw:opt('schedFallback88')}};
q('schedStrategy88').onclick=()=>print(sim.strategy(opt('schedStart88')));
q('schedPlayer88').onclick=()=>print(sim.player(opt('schedActor88'),opt('schedDest88')));
q('schedStep88').onclick=()=>print(sim.step(draws()));
q('schedRun88').onclick=()=>print(sim.run({...draws(),maxSteps:100}));
q('schedBattle88').onclick=()=>print(sim.combat({playerWeapon:q('schedGunWeapon88').value,botWeapon:q('schedBotWeapon88').value,attack:q('schedStance88').value},{assumedSourceTurn:opt('schedSourceTurn88')}));
q('schedAccept88').onclick=()=>print(sim.continueHypothesis({approveUnverifiedGoSuffix:q('schedApprove88').checked,resumeTurn:opt('schedResumeTurn88')}));
q('schedDownload88').onclick=()=>{const json=JSON.stringify(sim.export(),null,2),blob=new Blob([json],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='WingAssault_CP88_Scheduler_Trace.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
function refreshOptions(){const sel=q('schedActor88'),dst=q('schedDest88'),oldA=sel.value,oldD=dst.value;
 sel.replaceChildren();for(const u of Object.values(grid.units).filter(x=>x.side==='player'&&x.alive)){const op=document.createElement('option');op.value=u.slot;op.textContent=u.slot+' · '+u.name+' ('+u.grid+')';sel.add(op);}
 if(Array.from(sel.options).some(o=>o.value===oldA))sel.value=oldA;
 const a=Number(sel.value),unit=grid.units[a];dst.replaceChildren();if(unit&&grid.turn===1&&!grid.motion&&!grid.encounter){
  const prev=grid.selected;grid.selected=a;const legal=grid.possible(a);grid.selected=prev;
  for(const k of legal){const op=document.createElement('option');op.value=k;op.textContent='Grid '+k+(grid.grid[k].occupant?' · encounter':'');dst.add(op);}
  if(Array.from(dst.options).some(o=>o.value===oldD))dst.value=oldD;
 }}
q('schedActor88').onchange=refreshOptions;q('schedRefresh88').onclick=()=>{refreshOptions();print({status:'UI_SYNCED',turn:grid.turn});};
window.CP88_UI={scheduler:sim,refreshOptions,print};refreshOptions();print({status:'RESEARCH_SCHEDULER_READY',warning:'Go/exitFrame order, original event ticks and RNG still unverified'});
})();
