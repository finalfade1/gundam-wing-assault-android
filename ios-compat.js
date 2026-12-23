/* Platform-only adapter: does not change game logic, artwork, scores or cues. */
(function(){'use strict';
  // WebKit may keep a context suspended until an actual user gesture even
  // when the game requests autoplay. Track the contexts which already request
  // resume, and retry that same API during a trusted tap (no synthetic event).
  const pending = new Set();
  const prototypes = new Set([window.AudioContext,window.webkitAudioContext].filter(Boolean).map(C=>C.prototype));
  for(const proto of prototypes){
    const original=proto.resume;
    if(typeof original!=='function')continue;
    try{Object.defineProperty(proto,'resume',{configurable:true,writable:true,value:function(){
      if(this.state!=='running'&&this.state!=='closed') pending.add(this);
      const result=original.apply(this,arguments);
      if(result&&typeof result.then==='function')result.then(()=>pending.delete(this),()=>{});
      return result;
    }});}catch(e){console.warn('Audio resume adapter unavailable',e);}
  }
  function unlock(e){
    if(!e.isTrusted)return;
    for(const ctx of Array.from(pending)){
      if(ctx.state==='closed'||ctx.state==='running'){pending.delete(ctx);continue;}
      try{ctx.resume()?.catch(()=>{});}catch(_){}
    }
  }
  for(const type of ['touchend','pointerup','click'])document.addEventListener(type,unlock,{capture:true,passive:true});
  // The existing runtime already handles blur/focus. Relay visibility changes
  // on iOS, where backgrounding does not consistently deliver blur.
  let away=false;
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){away=true;window.dispatchEvent(new Event('blur'));}
    else if(away){away=false;window.dispatchEvent(new Event('focus'));}
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)window.dispatchEvent(new Event('focus'));});
})();
