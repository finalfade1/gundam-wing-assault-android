/* Source-only event inspector, designed for browsers + foldable Android WebView. */
(function(){'use strict';
const e=id=>document.getElementById(id),en=window.CP84_UI.engine;
const bridge=new SourceBehavior85.Bridge85(window.SOURCE_84,window.SOURCE_BEHAVIORS85,(frame)=>en.setFrame(frame));
const bslot=e('bindingSlot85'),trace=e('trace85'),notice=e('eventNotice85');
function optionArgs(){return {botWeapon:e('botChoice85').value};}
function feedback(result){
 if(!result)return;
 notice.textContent=`${result.status}: ${result.reason||''}`;
 notice.className=result.status==='BLOCKED'?'blocked85':'info85';
 trace.textContent=bridge.trace.slice(-16).reverse().map(x=>`#${x.seq} F${x.frame} S${x.slot||'-'} ${x.event||''} ${x.status} — ${x.reason||''}${x.to?' [to F'+x.to+']':''}`).join('\n');
 updateBindings();
}
function updateBindings(){
  const previous=bslot.value; bslot.replaceChildren();
  const eligible=bridge.list(en.frame);
  for(const b of eligible){const layer=(window.SOURCE_84.frames[String(en.frame)]||[]).find(l=>l.slot===b.slot);
   let op=document.createElement('option');op.value=b.slot;
   let n=window.SOURCE_84.member_types[String(layer.member)]?.name||'';
   op.textContent=`Sprite ${b.slot}: ${n||'[unnamed]'} | ${b.script_name}`;bslot.append(op);
  }
  if(eligible.some(x=>String(x.slot)===previous))bslot.value=previous;
  e('bindingsCount85').textContent=`${eligible.length} recovered source-binding candidates on frame ${en.frame}`;
  e('scriptProof85').textContent=(eligible.find(b=>String(b.slot)===bslot.value)||{}).source_filename||'No bound Lingo handler';
}
function dispatch(event,slot){const n=Number(slot),r=bridge.dispatch(en.frame,n,event,optionArgs());feedback(r);return r;}
e('dispatchDown85').onclick=()=>dispatch('mouseDown',bslot.value);
e('dispatchUp85').onclick=()=>dispatch('mouseUp',bslot.value);
e('manualPulse85').onclick=()=>feedback(bridge.pulse(en.frame));
bslot.onchange=updateBindings;
e('exportTrace85').onclick=()=>{
 const raw=bridge.exportTrace();
 const blob=new Blob([raw],{type:'application/json'}),url=URL.createObjectURL(blob);
 const a=document.createElement('a');a.download='WingAssault_CP85_Source_Event_Trace.json';a.href=url;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1200);
};
const old=en.setFrame.bind(en);en.setFrame=n=>{old(n);updateBindings();};
const canvas=e('stage'); let lastHover=null,pressedSlot=null;
function stagePoint(ev){const rect=canvas.getBoundingClientRect();if(rect.width<=0||rect.height<=0)return null;return {x:(ev.clientX-rect.left)*432/rect.width,y:(ev.clientY-rect.top)*330/rect.height};}
function hittest(ev){const p=stagePoint(ev);if(!p)return null;return bridge.hit(en.frame,p.x,p.y,en.geometry==='scale'?'scale':'native')[0]||null;}
canvas.addEventListener('pointermove',ev=>{
 const target=hittest(ev),slot=target?.binding.slot??null;
 if(lastHover===slot)return;
 if(lastHover!==null)feedback(bridge.dispatch(en.frame,lastHover,'mouseLeave',optionArgs()));
 lastHover=slot;
 if(slot!==null)feedback(bridge.dispatch(en.frame,slot,'mouseEnter',optionArgs()));
});
canvas.addEventListener('pointerleave',()=>{if(lastHover!==null){feedback(bridge.dispatch(en.frame,lastHover,'mouseLeave',optionArgs()));lastHover=null;}});
canvas.addEventListener('pointerdown',ev=>{
 const hit=hittest(ev);pressedSlot=hit?.binding.slot??null;
 if(pressedSlot===null)return;
 if(hit.unverified_geometry)notice.textContent='Sprite hit box is a geometry candidate, not Director-certified.';
 bslot.value=String(pressedSlot);feedback(dispatch('mouseDown',pressedSlot));
});
canvas.addEventListener('pointerup',ev=>{
 const hit=hittest(ev),slot=hit?.binding.slot??null;
 if(slot!==null&&slot===pressedSlot){bslot.value=String(slot);feedback(dispatch('mouseUp',slot));}
 pressedSlot=null;
});
canvas.addEventListener('pointercancel',()=>{pressedSlot=null;});
window.CP85_UI={bridge,dispatch,updateBindings,kind:'source-bound manual event simulator — NOT Director engine'};
updateBindings();
})();
