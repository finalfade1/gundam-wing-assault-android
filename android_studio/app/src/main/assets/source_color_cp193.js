/* CP193 color-presentation bridge.
 * Reuses *historic V8.21 visual restoration* images registered by original cast
 * member ID. These are NOT verified Director 7 palette pixels, and never
 * replace the original indexed assets or alter the game's source mechanics.
 * CP84 remains the sole sprite compositor and source of score registration.
 */
(function(root){'use strict';
const MEMBERS=new Set([16, 19, 26, 27, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 58, 59, 60, 61, 62, 66, 67, 68, 74, 75, 76, 77, 78, 81, 94, 95, 96, 99, 100, 107, 109, 110, 111, 112, 113]);
function install(renderer){
 if(!renderer||typeof renderer.drawLayer!=='function')throw Error('CP193_EXPECTS_CP84_RENDERER');
 if(renderer.cp193ColorInstalled)throw Error('CP193_DUPLICATE_COLOR_BRIDGE');
 const original=renderer.drawLayer.bind(renderer);
 renderer.drawLayer=function(layer,depth=0,origin='score'){
  const id=Number(layer.member),member=this.data.members[String(id)];
  if(member&&MEMBERS.has(id)&&[0,8,36].includes(layer.ink)&&!layer.stretch){
   const p='legacy_color_cp193/m'+String(id).padStart(3,'0')+'.png';
   const im=this.lookup(p);
   if(im){
    const rect=root.SourceEngine84.sourceRect(layer,member,this.geometry==='scale'?'scale':'native');
    // Legacy alpha is a *color-restoration hypothesis*; source-key decisions
    // and exact Director ink are not certified. Preserve source diagnostics.
    this.ctx.drawImage(im,...rect);
    return {frame:this.frame,channel:layer.slot,member:id,ink:layer.ink,
     drawn:true,kind:'legacy-color-restoration',source:'V8.21 calibrated cast',
     paletteCertified:false,registrationCertified:false,rectangle:rect};
   }
  }
  return original(layer,depth,origin);
 };
 renderer.cp193ColorInstalled=true;
 return {colorCastCount:MEMBERS.size,legacyCalibrated:true,nativePaletteParity:false};
}
root.GundamSourceColorCP193={install,memberIds:[...MEMBERS]};
})(typeof window!=='undefined'?window:globalThis);
