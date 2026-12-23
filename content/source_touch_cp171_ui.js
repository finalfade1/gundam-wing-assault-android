/* CP171 thin Android-WebView UI. Touch is interpreted against native authored
 * 432x330 score coordinates and forwarded to the ALREADY EXISTING CP170 bridge.
 * Accessible large buttons address the same verified cast/handler bindings.
 * WebView resize/fold does not recreate gameplay state or AudioContext.
 */
(function(root){'use strict';
const doc=root.document;if(!doc)return;
const host=doc.getElementById('cp170SourceEncounter'),lab=root.CP170_SOURCE_LAB;
if(!host||!lab||!root.GundamSourceTouchCP171)return;
const section=doc.createElement('section');section.id='cp171TouchLab';section.style.cssText='margin-top:18px;border-top:1px solid #425976;padding-top:12px';
section.innerHTML='<h2>CP171 · Source-bound touch controls / Razr Fold research</h2>'+ 
 '<p class="stage-note">This is an input laboratory, not a Director battle screenshot. Native 432×330 score rectangles are shown at their original positions; the large buttons below use precisely the same verified Lingo bindings. Movement remains the existing CP86 original-grid model, and damage is applied only through CP170. Experimental random(3) is the explicit CP170 selection—not an invented original seed.</p>'+ 
 '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;align-items:start">'+
 '<div><canvas id="cp171Canvas" width="432" height="330" style="width:100%;max-width:432px;aspect-ratio:432/330;display:block;background:#0c1927;border:1px solid #60768c;touch-action:none;image-rendering:pixelated" aria-label="Original source sprite rectangles. Tap a highlighted weapon or attack option."></canvas><p class="stage-note">Outlined hit areas are actual saved Director score geometry—not V8.21 video-based hitboxes or finished artwork.</p></div>'+ 
 '<div><div id="cp171Phase" role="status" aria-live="polite" style="padding:8px 0;color:#afdcff"></div><div id="cp171Buttons" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:9px"></div>'+ 
 '<button id="cp171Tie" type="button" style="display:none;min-height:48px;margin-top:10px;width:100%">Run original Tie Tester handler</button>'+ 
 '<button id="cp171Commit" type="button" style="display:none;min-height:48px;margin-top:10px;width:100%">Apply verified source damage once (research)</button>'+ 
 '<pre id="cp171Result" role="status" aria-live="polite" style="max-height:160px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;font:11px/1.4 ui-monospace,monospace"></pre></div></div>';
host.append(section);
const by=id=>doc.getElementById(id),canvas=by('cp171Canvas'),ctx=canvas.getContext('2d');
const controller=new root.GundamSourceTouchCP171.SourceTouch171(root.SOURCE_84,root.SOURCE_BEHAVIORS85,
 ()=>lab.getBridge(),{random3:()=>Number(by('cp170Random').value),bank:root.SourceAudio90_UI?.bank||null});
let lastMessage='Open a native CP86 collision using the existing CP170 controls first.';
function setResult(r){lastMessage=JSON.stringify(r,null,2);refresh();}
function draw(targets,phase){
 ctx.clearRect(0,0,432,330);ctx.fillStyle='#0b1826';ctx.fillRect(0,0,432,330);
 ctx.strokeStyle='#30475a';ctx.lineWidth=1;
 for(let x=0;x<=432;x+=36){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,330);ctx.stroke();}
 for(let y=0;y<=330;y+=30){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(432,y);ctx.stroke();}
 ctx.fillStyle='#ccdbe9';ctx.font='bold 16px sans-serif';ctx.fillText('Original source-score input layout',16,27);
 ctx.fillStyle='#a9c2d6';ctx.font='12px sans-serif';ctx.fillText('Authored sprite coordinates · 432 × 330',16,46);
 ctx.fillStyle='#f2c77e';ctx.font='12px sans-serif';ctx.fillText('Phase: '+phase,16,66);
 for(const t of targets){ctx.fillStyle='#17354f';ctx.fillRect(t.x,t.y,t.w,t.h);ctx.strokeStyle='#f0c476';ctx.lineWidth=2;
  ctx.strokeRect(t.x+1,t.y+1,t.w-2,t.h-2);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffffff';ctx.font='bold 12px sans-serif';ctx.fillText(t.label,t.x+t.w/2,t.y+t.h/2);}
 ctx.textAlign='left';ctx.textBaseline='alphabetic';
}
function act(channel){setResult(controller.activate(channel,{userGesture:true}));}
function refresh(){const phase=controller.phase(),targets=controller.targets();
 by('cp171Phase').textContent=phase==='INACTIVE'?'No source collision opened':phase==='WEAPON'?'Choose a weapon (original frame 114)':phase==='WEAPON_SELECTED'&&targets.length?'Choose ATTACK or DEFEND (original frame 130)':phase==='WEAPON_SELECTED'?'Matching weapons: execute original tie handler':phase==='RESOLVED'?'Combat calculated; apply checked damage explicitly':phase;
 const buttons=by('cp171Buttons');buttons.replaceChildren();for(const t of targets){const b=doc.createElement('button');b.type='button';b.textContent=t.label+' · '+t.channel;b.style.minHeight='50px';b.setAttribute('aria-label',t.label+' — original cast member '+t.member);b.addEventListener('click',()=>act(t.channel));buttons.append(b);}
 by('cp171Tie').style.display=phase==='WEAPON_SELECTED'&&!targets.length?'block':'none';
 by('cp171Commit').style.display=phase==='RESOLVED'?'block':'none';
 by('cp171Result').textContent=lastMessage;draw(targets,phase);
}
by('cp171Tie').addEventListener('click',()=>{const bridge=lab.getBridge();setResult(bridge?.resolve()??{status:'BLOCKED',code:'OPEN_FIRST'});});
by('cp171Commit').addEventListener('click',()=>{const bridge=lab.getBridge();setResult(bridge?.commit()??{status:'BLOCKED',code:'OPEN_FIRST'});});
let press=null;
function gesture(e){const rect=canvas.getBoundingClientRect(),p=root.GundamSourceTouchCP171.SourceTouch171.screenPoint(e.clientX,e.clientY,rect);return p?controller.hit(p.x,p.y):null;}
if(typeof root.PointerEvent==='function'){
 canvas.addEventListener('pointerdown',e=>{press={id:e.pointerId,target:gesture(e)};if(press.target){e.preventDefault();canvas.setPointerCapture?.(e.pointerId);}});
 canvas.addEventListener('pointercancel',()=>{press=null;});
 canvas.addEventListener('pointerup',e=>{if(!press||e.pointerId!==press.id)return;const orig=press.target;press=null;const dst=gesture(e);
  if(orig&&dst&&orig.channel===dst.channel){e.preventDefault();act(orig.channel);}});
}else{
 canvas.addEventListener('click',e=>{const t=gesture(e);if(t)act(t.channel);});
}
root.addEventListener?.('gundam:cp170-source-state',refresh);
// Fold/rotate: canvas CSS scaling is responsive. Never reinitialize the source
// bridge or native audio. Only paint unchanged original rectangles.
root.addEventListener?.('resize',refresh);
// CP40 pagehide lesson, implemented against EXISTING CP90 SoundBank singleton.
root.addEventListener?.('pagehide',()=>{root.SourceAudio90_UI?.bank?.suspend?.();});
root.CP171_SOURCE_TOUCH={controller,refresh};refresh();
})(typeof window!=='undefined'?window:globalThis);
