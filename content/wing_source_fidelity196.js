/* CP196 corrections verified against original score, cast registration metadata,
 * SourceBattleInit182's literal journal, and WeaponInit185's visibility journal.
 * Reuses CP191 gameplay and CP195 score renderer; it does not calculate combat.
 * Treize HUD repair is a disclosed restoration for Mobile Doll encounters:
 * the recovered source HUD member 23 is a fixed Treize raster. */
(function(root){'use strict';
const CONFIG=root.GUNDAM_CONFIG, BASE=root.GundamWingStage195;
if(!CONFIG||!BASE?.WingPresentation195||!root.GundamWingStage194?.WingSpriteProjection194)throw Error('CP196_EXPECTS_CP195_SOURCE_STAGE');
// The CP84 source-index included only members directly used by saved score
// entries. Original BATTLEINIT dynamically names otherwise absent bitmap IDs.
// Extend the runtime type *lookup* using individually recovered cast assets;
// never modify any original frame record or original game resource.
let extraDynamicCastTypes=0;
for(const [id,data] of Object.entries(CONFIG.assets)){
 if(!root.SOURCE_84.member_types[id]){
  root.SOURCE_84.member_types[id]={kind:'bitmap',name:data.name,media:'RECOVERED_CAST_BITMAP_CP93'};
  extraDynamicCastTypes++;
 }
}
const SYMBOL=new Map(Object.entries(CONFIG.assets).map(([id,data])=>[String(data.name||'').toUpperCase().replace(/[^A-Z0-9]/g,''),Number(id)]));
const mapMember=(m)=>{
 if(Number.isInteger(Number(m))&&CONFIG.assets[String(m)])return Number(m);
 return SYMBOL.get(String(m||'').toUpperCase().replace(/[^A-Z0-9]/g,''))??null;
};
class JournalProjection196 extends root.GundamWingStage194.WingSpriteProjection194 {
 constructor(){super();this.bootIndex=0;this.bootSource=0;this.appliedBoot=0;this.unknownNames=new Set();}
 sync(game){
  const serial=game?.totalOpened||0;
  const changed=serial!==this.battleSerial;
  super.sync(game);
  const effects=game?.boot?.effects||[];
  if(!effects.length)return;
  if(changed){
   // The source journal is cumulative across CP191 encounter rearms.
   // Start at this encounter's BATTLEINIT if already executed, otherwise
   // begin from current journal end and wait for the upcoming new callbacks.
   const initAt=effects.findLastIndex(e=>e.source==='BATTLEINIT.new'&&Number(e.slot)===26);
   this.bootIndex=(game?.runtime?.frame>=105&&initAt>=0)?initAt:effects.length;
   this.bootSource=serial;
  }
  // Bootstrap effects are cumulative. In fresh sessions replaying them in event
  // order restores BATTLEINIT then WeaponInit visibility, not static score art.
  while(this.bootIndex<effects.length){const op=effects[this.bootIndex++];
   if(op.source==='BATTLEINIT.new'&&op.op==='set_sprite_member'&&[3,4,26].includes(Number(op.slot))){
    const member=mapMember(op.member);
    if(member!==null){this.apply({op:'set_sprite_member',slot:op.slot,member});this.appliedBoot++;}
    else this.unknownNames.add(String(op.member));
   } else if(op.source==='WeaponInit.new'&&op.op==='sprite.visible'&&[5,6].includes(Number(op.slot))){
    this.apply({op:'set_sprite_visible',slot:op.slot,value:!!op.value});this.appliedBoot++;
   } else if(op.source==='MovieScript.showAll'&&op.op==='sprite.visible'&&[5,6].includes(Number(op.slot))){
    // Source showAll may precede WeaponInit.new. Do not let a stale
    // initialization override the later authored visibility assignment.
    this.apply({op:'set_sprite_visible',slot:op.slot,value:!!op.value});this.appliedBoot++;
   }
  }
 }
 audit(){return {...super.audit(),bootSourceEffectsApplied:this.appliedBoot,unresolvedCastNames:[...this.unknownNames]};}
}
class ScoreStage196 extends BASE.ScoreStage195 {
 constructor(stage){super(stage);this.activeFrame=0;this.activeBot=null;this.registrationDraws=0;this.mobileDollHudRestorations=0;}
 draw(frame,snapshot,game,now=0){
  this.activeFrame=frame;
  this.activeBot=Number(snapshot?.state?.encounter?.bot??game?.boot?.globals?.gBattleBot??game?.bridge?.baseline?.encounter?.bot);
  return super.draw(frame,snapshot,game,now);
 }
 _drawBitmap(op,preferLegacy=true){
  if(this.activeFrame===89&&op.slot>=91&&op.slot<=106){
   const member=Number(op.member),item=CONFIG.assets[String(member)],stage=this.stage;
   const file='m'+String(member).padStart(3,'0')+'.png';
   if(item&&Number.isFinite(item.regX)&&Number.isFinite(item.regY)){
    // The gameplay grid returns sprite loc (registration point), not the
    // original score rectangle centre. CP195 used centre-anchor for live units.
    const r=stage.images?.get(file),img=r?.ready?r.image:stage.extraImage('assets/'+file);
    if(img){const c=stage.ctx;c.save();c.globalAlpha=Math.max(0,Math.min(1,op.blend/100));
     c.drawImage(img,op.cx-item.regX,op.cy-item.regY,item.w,item.h);c.restore();
     this.registrationDraws++;return true;}
   }
  }
  const drawn=super._drawBitmap(op,preferLegacy);
  if(this.activeFrame>=105&&this.activeFrame<=149&&op.slot===22&&Number(op.member)===23&&this.activeBot>=96&&this.activeBot<=106&&this.activeBot!==105){
   this.drawMobileDollHUD(this.activeBot);this.mobileDollHudRestorations++;
  }
  return drawn;
 }
 drawMobileDollHUD(bot){
  // The immutable source header m023 has the text TREIZE and a Treize portrait.
  // Mask ONLY those elements when the original combat globals identify a doll.
  // This is a presentation restoration, not native Director bitmap parity.
  const c=this.stage.ctx;
  c.save();c.fillStyle='#e8e8e8';c.fillRect(242,37,105,25);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#69717a';c.font='bold 11px Arial';
  c.fillText('MOBILE DOLL',294,49);
  c.fillStyle='#161b20';c.fillRect(356,16,64,67);
  const mem=[98,99,100,104,106].includes(bot)?39:40;
  const f='m'+String(mem).padStart(3,'0')+'.png';
  const image=this.stage.images?.get(f)?.ready?this.stage.images.get(f).image:this.stage.extraImage('legacy_presentation_194/'+f);
  if(image){const w=Number(image.naturalWidth||image.width||0),h=Number(image.naturalHeight||image.height||0);
   // Crop a recovered Mobile Doll's actual upper-body art, not the Treize
   // portrait. Image dimensions vary across CP40 and CP93 restoration sets.
   if(w>0&&h>0)c.drawImage(image,w*.29,h*.045,w*.42,h*.31,359,18,58,64);
  }
  c.restore();
 }
 audit(){return {...super.audit(),castRegistrationGridDraws:this.registrationDraws,mobileDollHUDRestorations:this.mobileDollHudRestorations,mobileDollHUDNativeCertified:false,dynamicCastTypeLookupAdded:extraDynamicCastTypes};}
}
class WingPresentation196 extends BASE.WingPresentation195 {
 constructor(canvas){super(canvas);this.projector=new JournalProjection196();this.scoreStage=new ScoreStage196(this);}
 audit(){return {...super.audit(),checkpoint:196,sourceBattleInitAndWeaponInitJournalsProjected:true};}
}
root.GundamWingStage196={WingPresentation196,ScoreStage196,JournalProjection196,mapMember};
})(typeof window!=='undefined'?window:globalThis);
