/* CP86 source-grid prototype. UI shortcuts are EXPLICITLY research controls, never Director event scheduling. */
(function(){'use strict';
const q=id=>document.getElementById(id),base=window.CP84_UI.engine;
const model=new SourceGrid86.Grid86(window.SOURCE_84,window.SOURCE_BATTLE85);
const score=window.SOURCE_84,layer=q('stage'),canvas=q('gridStage86'),ctx=canvas.getContext('2d');
const proof=q('gridStatus86'),journal=q('gridTrace86'),select=q('gridActor86'),dest=q('gridDest86'),bot=q('gridBot86'),bd=q('gridBotDest86');
const assets={};const slotImg=(member)=>{
 const id=String(member),m=score.members[id];if(!m)return null;const src=m.key_images?.[base.key]?.mt||m.asset;
 if(!assets[src]){const img=new Image();assets[src]={img,ready:false};img.onload=()=>{assets[src].ready=true;draw();};img.src=src;}
 return assets[src].ready?assets[src].img:null;
};
let active=false;let currentStrategy=1,stepStrategy=0;
function feedback(result){if(!result)return;proof.textContent=(result.status||'')+': '+(result.reason||result.event||'');proof.style.color=result.status==='BLOCKED'?'#ffbba7':'#a8dfb9';journal.textContent=model.events.slice(-14).reverse().map(x=>'#'+x.seq+' '+x.event+' '+x.status+' '+(x.reason||x.slot||'')).join('\n');renderUI();}
function boxOptions(el,rows,text){const old=el.value;el.replaceChildren();for(const [value,label] of rows){const op=document.createElement('option');op.value=value;op.textContent=label;el.add(op);}if(rows.some(x=>String(x[0])===old))el.value=old;}
function renderUI(){const units=Object.values(model.units);boxOptions(select,units.filter(u=>u.side==='player').map(u=>[u.slot,`${u.slot} ${u.name} — armor ${u.armor} — tile ${u.grid}${u.alive?'':' [OUT]'}`]));
 boxOptions(bot,units.filter(u=>u.side==='bot').map(u=>[u.slot,`${u.slot} ${u.name} — armor ${u.armor} — tile ${u.grid}${u.alive?'':' [OUT]'}`]));
 const possible=model.selected?model.possible(model.selected):[];boxOptions(dest,possible.map(g=>[g,`Cell ${g}${model.grid[g].occupant?' — opposing unit':''}`]));
 boxOptions(bd,Object.keys(model.grid).map(Number).sort((a,b)=>a-b).map(g=>[g,`Cell ${g}`]));
 q('gridTurn86').textContent=String(model.turn===1?'Gundam':model.turn===-1?'Bot':'Awaiting runtime resumption');
 const ec=model.encounter;q('gridEncounter86').textContent=ec?`Source encounter: ${model.units[ec.player].name} vs ${model.units[ec.bot].name}`:'No pending combat';draw();}
function draw(){if(!active)return;const data=model.snapshot();ctx.clearRect(0,0,432,330);ctx.fillStyle='rgba(4,14,25,0.91)';ctx.fillRect(0,0,432,330);
 const legal=new Set(data.possible);for(const g of Object.values(model.grid)){
  const member=score.members[String(g.member)],img=slotImg(g.member);
  if(img){ctx.globalAlpha=.57;ctx.drawImage(img,g.x-member.regx,g.y-member.regy);ctx.globalAlpha=1;}
  else{ctx.strokeStyle='#385267';ctx.beginPath();ctx.ellipse(g.x,g.y,18,12,0,0,Math.PI*2);ctx.stroke();}
  if(legal.has(g.slot)){ctx.fillStyle='rgba(96,218,133,.43)';ctx.beginPath();ctx.ellipse(g.x,g.y,18,11,0,0,Math.PI*2);ctx.fill();}
  if(g.slot===32||g.slot===40){ctx.strokeStyle='#f2c270';ctx.lineWidth=2;ctx.strokeRect(g.x-9,g.y-7,18,14);}
 }
 for(const u of Object.values(model.units)){if(!u.alive)continue;const f=score.frames['89'].find(s=>s.slot===u.slot),mem=score.members[String(f?.member)],img=mem&&slotImg(f.member);
  if(img){ctx.save();ctx.globalAlpha=.95;ctx.drawImage(img,u.x-mem.regx,u.y-mem.regy);ctx.restore();}
  ctx.fillStyle=u.side==='player'?'#8aeacb':'#ff938d';ctx.beginPath();ctx.arc(u.x,u.y,4,0,Math.PI*2);ctx.fill();
  ctx.font='9px sans-serif';ctx.fillStyle='#ffffff';ctx.fillText(String(u.slot),u.x-10,u.y-12);
  if(data.selected===u.slot){ctx.strokeStyle='#f9d35e';ctx.lineWidth=2;ctx.beginPath();ctx.arc(u.x,u.y,23,0,Math.PI*2);ctx.stroke();}
 }
 if(data.motion){const x=model.units[data.motion.slot];ctx.strokeStyle='#f0d078';ctx.beginPath();ctx.arc(x.x,x.y,21,0,Math.PI*2);ctx.stroke();}
 ctx.fillStyle='#ffcf85';ctx.font='10px system-ui';ctx.fillText('CP86 SOURCE GRID MODEL · PALETTE/TIMING UNVERIFIED',7,324);
}
q('gridActivate86').onclick=()=>{active=!active;canvas.style.display=active?'block':'none';if(active){base.setFrame(89);q('gridActivate86').textContent='Hide grid simulation';}else{q('gridActivate86').textContent='Show grid simulation';}draw();};
q('gridSelect86').onclick=()=>feedback(model.select(Number(select.value)));
q('gridMove86').onclick=()=>feedback(model.move(Number(dest.value)));
q('gridTick86').onclick=()=>feedback(model.tick());
q('gridFinish86').onclick=()=>{let r={status:'BLOCKED',reason:'No movement'};for(let i=0;i<80&&model.motion;i++)r=model.tick();feedback(r);};
q('gridBotMove86').onclick=()=>feedback(model.moveBotManual(Number(bot.value),Number(bd.value)));
q('gridPreview86').onclick=()=>feedback(model.previewBattle({playerWeapon:q('gridPlayerWeapon86').value,botWeapon:q('gridBotWeapon86').value,attack:q('gridStance86').value}));
q('gridCommit86').onclick=()=>feedback(model.applyBattle({playerWeapon:q('gridPlayerWeapon86').value,botWeapon:q('gridBotWeapon86').value,attack:q('gridStance86').value}));
q('gridResumePlayer86').onclick=()=>feedback(model.manualResume(1));q('gridResumeBot86').onclick=()=>feedback(model.manualResume(-1));
q('gridStrategy86').onchange=()=>{currentStrategy=Number(q('gridStrategy86').value);stepStrategy=0;showStrategy();};
q('gridStrategyNext86').onclick=()=>{stepStrategy++;showStrategy();};
function showStrategy(){const all=window.SOURCE_STRATEGY86.strategies[String(currentStrategy)],pick=all[stepStrategy%all.length];q('gridStrategyProof86').textContent=`Recovered startit Stratagy${currentStrategy} pair #${(stepStrategy%all.length)+1}: bot sprite ${pick[0]} → grid ${pick[1]}. PREVIEW ONLY: guard precedence, RNG and defeated-unit skips not evaluated.`;}
canvas.addEventListener('pointerdown',ev=>{if(!active||model.motion||model.encounter)return;const r=canvas.getBoundingClientRect(),x=(ev.clientX-r.left)*432/r.width,y=(ev.clientY-r.top)*330/r.height;
 const player=Object.values(model.units).filter(u=>u.side==='player'&&u.alive&&Math.hypot(u.x-x,u.y-y)<20).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
 if(player&&model.turn===1){feedback(model.select(player.slot));return;}
 const targets=model.selected?model.possible(model.selected):[];const g=targets.map(n=>model.grid[n]).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(g&&Math.hypot(g.x-x,g.y-y)<22)feedback(model.move(g.slot));
});
q('gridTraceExport86').onclick=()=>{const raw=JSON.stringify(model.snapshot(),null,2),obj=new Blob([raw],{type:'application/json'}),url=URL.createObjectURL(obj),a=document.createElement('a');a.href=url;a.download='WingAssault_CP86_Grid_Trace.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
window.CP86_UI={model,renderUI,draw,checkpoint:86};showStrategy();renderUI();
})();
