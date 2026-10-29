/* CP194 live presentation. Original-score gameplay authority is CP191.
 * CP40/V8.21 images are calibrated historical restorations (NOT native pixel parity).
 * CP176/186 source mutation journals are projected into a live sprite state.
 */
(function(root){'use strict';
const R=root.GUNDAM_CONFIG;
const TEXT={
 mission:'Treize and his army of mobile dolls are aboard the space station Libra preparing to destroy Earth. You must help the five Gundam warriors destroy Libra before Treize and his minions get to Earth!!!\n\nMove the Gundams across the battle grid toward the enemy space station while protecting Earth from the invaders. Choose a weapon and decide whether to attack or defend.',
 instructions:'Select a Gundam and then tap an available highlighted hex. When a Gundam and a Mobile Doll meet in the same hex, a battle begins. Survive the encounter and advance toward Libra.',
 win:'Space Station Libra has been destroyed. The threat to Earth has been neutralized.',
 lose:'Treize and the Mobile Dolls have breached the Gundam defenses. Reassemble your army for another attempt.'};
const imageFiles=['title.png','board_base.png','battle_blue_original.png','battle_hud_reference.png','pilot_trowa_video.png','pilot_quatre_reference.png','pilot_duo_reference.png','pilot_chang_reference.png','pilot_treize_video.png','treize_large_video_reference.png','ui_instructions.png'];
class WingSpriteProjection194 {
 constructor(){this.battle=new Map();this.index176=0;this.index186=0;this.gridEvents=0;this.battleSerial=0;this.combatTrace=0;this.changes=[];}
 apply(op){if(!op)return;const slot=Number(op.sprite??op.slot),which=op.op||'';
  if(['set_sprite_member','set_sprite_visible','set_sprite_blend','set_sprite_loc','set_sprite_ink'].includes(which)&&Number.isInteger(slot)){
   let s=this.battle.get(slot)||{visible:true,blend:100,member:null};
   if(which==='set_sprite_member')s.member=op.member;
   if(which==='set_sprite_visible')s.visible=!!(op.value??op.visible);
   if(which==='set_sprite_blend')s.blend=Number(op.blend??op.value);
   if(which==='set_sprite_loc')s.loc=op.point||op.loc;
   if(which==='set_sprite_ink')s.ink=op.ink;
   this.battle.set(slot,s);
  }
  this.changes.push({op:which,slot,member:op.member??null});if(this.changes.length>200)this.changes.shift();
 }
 sync(game){if(!game)return;
  const p=game.ports176?.effects||[],c=game.continue186?.effects||[];
  // A new source battle clears the first-instance graphic state, not the game state.
  const serial=game.totalOpened||0;
  if(serial!==this.battleSerial){
   // Reset the rendered cast state, but DO NOT replay old encounter journal entries.
   // CP191 keeps cumulative source event arrays across its guarded rearm.
   this.battle.clear();this.battleSerial=serial;
  }
  while(this.index176<p.length)this.apply(p[this.index176++]);
  while(this.index186<c.length)this.apply(c[this.index186++]);
  // CP168 contains source actions CP176 doesn't forward (e.g., initial BATTLEINIT
  // equipment and later explosions). Apply them without replaying combat rules.
  const trace=game.combat?.trace||[];
  while(this.combatTrace<trace.length){const rec=trace[this.combatTrace++];
   for(const effect of rec.stage_effects_NOT_executed||[])this.apply(effect);}
 }
 slot(slot){return this.battle.get(slot)||{visible:true,blend:100,member:null};}
 audit(){return {sourceOperationsConsumed:this.changes.length,activeSlots:[...this.battle],parity:false};}
}
class WingPresentation194 {
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.ctx.imageSmoothingEnabled=true;
  this.images=new Map();this.buttons=[];this.projector=new WingSpriteProjection194();this.animation=0;
  for(const f of imageFiles)this.load(f);
  for(const obj of Object.values(R.assets))this.load('m'+String(Object.entries(R.assets).find(([k,v])=>v===obj)?.[0]||'').padStart(3,'0')+'.png');
 }
 load(name){if(this.images.has(name))return this.images.get(name).image;
  const img=new Image();const rec={image:img,ready:false};this.images.set(name,rec);
  img.onload=()=>{rec.ready=true;};img.onerror=()=>{rec.error=true;};
  img.src='legacy_presentation_194/'+name;return img;}
 drawImage(name,x,y,w,h){const r=this.images.get(name);if(r?.ready){this.ctx.drawImage(r.image,x,y,w,h);return true;}return false;}
 cast(id,x,y,scale=1){const item=R.assets[String(id)];if(!item)return false;
  const f='m'+String(id).padStart(3,'0')+'.png';return this.drawImage(f,x-item.regX*scale,y-item.regY*scale,item.w*scale,item.h*scale);}
 panel(text,x,y,w,h){const c=this.ctx;c.save();c.fillStyle='rgba(4,12,28,.92)';c.fillRect(x,y,w,h);c.strokeStyle='#72dbd3';c.lineWidth=1;c.strokeRect(x+.5,y+.5,w-1,h-1);c.fillStyle='#f1f5f9';c.restore();}
 text(t,x,y,{size=13,color='#f2f5f7',align='center',font='Arial'}={}){const c=this.ctx;c.save();c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.font=`bold ${size}px ${font}`;c.fillText(t,x,y);c.restore();}
 button(label,x,y,w,h,action){this.buttons.push({label,x,y,w,h,...action});const c=this.ctx;
  c.save();c.fillStyle='rgba(8,27,52,.96)';c.fillRect(x,y,w,h);c.strokeStyle='#68dace';c.strokeRect(x+.5,y+.5,w-1,h-1);c.restore();this.text(label,x+w/2,y+h/2,{size:11,color:'#fff1b4'});}
 multiline(t,x,y,width,font=12,leading=16){const c=this.ctx;c.save();c.fillStyle='#e6eaf0';c.font=`${font}px Arial`;c.textBaseline='top';c.textAlign='left';let line='';
  for(const paragraph of String(t).split('\n')){for(const word of paragraph.split(/\s+/).filter(Boolean)){
   const test=line?line+' '+word:word;if(c.measureText(test).width>width&&line){c.fillText(line,x,y);y+=leading;line=word;}else line=test;
  }if(line){c.fillText(line,x,y);y+=leading;}y+=8;line='';}c.restore();}
 intro(s){this.drawImage('title.png',0,0,432,330);
  if(s.scene==='TITLE'){this.button('START',128,290,176,28,{type:'INTRO_NEXT'});return;}
  this.panel('',16,18,400,294);
  const title={BRIEFING:'MISSION BRIEFING',INSTRUCTIONS:'HOW TO PLAY',BATTLE_KEY:'BATTLE KEY'}[s.scene];
  this.text(title,216,41,{size:20,color:'#93fff2'});
  const c=this.ctx;c.fillStyle='#588f99';c.fillRect(34,60,362,1);
  if(s.scene==='BATTLE_KEY'){
   const pairs=[['LASER','SWORD'],['GUN','LASER'],['SWORD','GUN']];
   pairs.forEach(([a,b],i)=>{this.text(a,110,94+50*i,{size:17,color:'#f6eeab'});this.text('BEATS',216,94+50*i,{size:13,color:'#67e7c9'});this.text(b,329,94+50*i,{size:17,color:'#f6eeab'});});
   this.text('Select a weapon and choose ATTACK or DEFEND.',216,253,{size:11});
  }else this.multiline(s.scene==='BRIEFING'?TEXT.mission:TEXT.instructions,42,75,349,13,18);
  this.button(s.scene==='BATTLE_KEY'?'PLAY':'NEXT',83,276,245,26,{type:s.scene==='BATTLE_KEY'?'PLAY':'INTRO_NEXT'});
 }
 grid(s){const g=s.state;this.drawImage('board_base.png',0,0,432,330);
  const legal=new Set(g.legal||[]),selected=g.selected;
  if(g.state?.grid){};const hexes=s.game?.boot?.grid?.grid||{};
  for(const h of legal){const pos=hexes[h];if(!pos)continue;const c=this.ctx;
   c.save();c.strokeStyle='#b9fbd4';c.fillStyle='rgba(24,186,90,.35)';c.beginPath();c.ellipse(pos.x,pos.y,19,12,0,0,Math.PI*2);c.fill();c.stroke();c.restore();}
  const units=[...(g.units||[])].filter(u=>u.alive).sort((a,b)=>a.y-b.y);
  for(const u of units){const old=R.units.find(v=>v.sprite===u.slot);if(!old)continue;this.cast(old.castMember,u.x,u.y,1);
   if(u.slot===selected){const c=this.ctx;c.save();c.strokeStyle='#fff4a7';c.lineWidth=2.2;c.beginPath();c.arc(u.x,u.y,21,0,Math.PI*2);c.stroke();c.restore();}
  }
 }
 armor(x,y,n,enemy=false){const c=this.ctx;const count=Math.max(0,Math.min(6,Number(n)||0));
  for(let i=0;i<6;i++){c.fillStyle=i<count?(enemy?'#9dfee2':'#31ea8c'):'#1f3750';c.fillRect(x+i*7,y,5,7);}}
 battle(s){const c=this.ctx,g=s.state,combat=s.combat,enc=g.encounter||s.game?.bridge?.baseline?.encounter,
  player=enc?.player??combat?.gBattleGun??93,bot=enc?.bot??combat?.gBattleBot??99;
  const oldPlayer=R.units.find(u=>u.sprite===player)||R.units[2];const oldBot=R.units.find(u=>u.sprite===bot)||R.units[8];
  const pilot=R.pilot[oldPlayer.name]||R.pilot['HEAVY ARMS'];
  this.drawImage('battle_blue_original.png',0,0,432,330);
  if(s.frame===103||s.frame===104){const o=root.GundamDirectorStageCP184;
   if(o){try{const pix=o.decode(s.frame);const image=c.createImageData(432,330);image.data.set(pix);c.putImageData(image,0,0);}catch(e){/* fallback blue reference */}}return;}
  this.cast(pilot.big,53,213,.8);
  if(oldBot.name==='TALLGEESE')this.drawImage('treize_large_video_reference.png',254,93,188,188);
  else this.cast(bot>=98&&bot<=100?39:40,359,217,.75);
  this.drawImage('battle_hud_reference.png',0,0,432,330);
  const portraitFile={'TROWA':'pilot_trowa_video.png','DUO':'pilot_duo_reference.png','QUATRE':'pilot_quatre_reference.png','CHANG':'pilot_chang_reference.png'}[pilot.name];
  if(portraitFile)this.drawImage(portraitFile,13,12,72,71);else this.cast(pilot.portrait,48,47,.95);
  if(oldBot.name==='TALLGEESE')this.drawImage('pilot_treize_video.png',354,13,68,69);
  this.text(pilot.name,153,19,{size:17,color:'#20db48'});
  this.text(oldBot.name==='TALLGEESE'?'TREIZE':'MOBILE DOLL',294,46,{size:13,color:'#20db48'});
  const p=g.units.find(u=>u.slot===player),b=g.units.find(u=>u.slot===bot);
  this.armor(127,53,p?.armor??combat?.gArmorList?.[player-91]??4);
  this.armor(312,18,b?.armor??combat?.gArmorList?.[bot-91]??4,true);
  const chosen=combat?.gGundamWeapon,bChosen=combat?.gBotWeapon;
  if(chosen){this.text(chosen,142,278,{size:12,color:'#ddffff'});
   // Live source sprite-member projection controls appearance. Do not draw
   // a weapon merely because an old static battle image already has it.
   const pSlot=this.projector.slot(5);
   if(pSlot.visible!==false&&!String(pSlot.member||'').includes('Explosions')){
    const special=root.WING_COMBAT_RULES_CP168?.special_weapon_art?.find(v=>v.unit===combat.playerName&&v.weapon===chosen);
    if(special){const num=Number(special.cast_member);if(R.assets[String(num)])this.cast(num,122,219,.48);}
   }
  }
  if(bChosen)this.text(bChosen,302,278,{size:12,color:'#ddffff'});
  if(s.result&&s.frame>=131){
   const down=!!(s.result.playerNeutralized||s.result.botNeutralized);
   if(down){const frame=1+(Math.floor(this.animation/3)%25);const path='assets/kaboom_'+String(frame).padStart(2,'0')+'.png';
    const img=this.extraImage(path);if(img)this.ctx.drawImage(img,s.result.botNeutralized?272:42,117,105,108);}
  }
  if(g.mode==='WEAPON'&&!s.locked){this.text('CHOOSE YOUR WEAPON',159,295,{size:13,color:'#f4ebb2'});
   this.button('LASER',10,304,92,23,{type:'WEAPON',value:'LASER'});
   this.button('SWORD',108,304,92,23,{type:'WEAPON',value:'SWORD'});
   this.button('GUN',206,304,92,23,{type:'WEAPON',value:'GUN'});
  }else if(g.mode==='STANCE'&&!s.locked){this.text('ATTACK OR DEFEND?',160,292,{size:12,color:'#fff3af'});
   this.button('ATTACK',30,303,116,24,{type:'STANCE',value:'ATTACK'});
   this.button('DEFEND',158,303,116,24,{type:'STANCE',value:'DEFEND'});
  }else if(g.mode==='RESULT_CHOICE'&&!s.locked){
   this.panel('',21,280,389,49);
   this.text(s.result?.winnerText||'BATTLE RESULT',213,294,{size:9,color:'#fff8c5'});
   this.button('END FIGHT',139,306,154,21,{type:'END_FIGHT'});
  }
 }
 extraImage(path){if(!this.extra)this.extra=new Map();if(!this.extra.has(path)){const image=new Image();this.extra.set(path,{image,ready:false});image.onload=()=>{this.extra.get(path).ready=true;};image.src=path;}
  const rec=this.extra.get(path);return rec.ready?rec.image:null;}
 ending(s){this.drawImage('title.png',0,0,432,330);this.panel('',20,83,392,170);
  const won=s.scene==='WIN';this.text(won?'MISSION COMPLETE':'MISSION FAILED',216,110,{size:21,color:won?'#7dffeb':'#ff8da1'});
  this.multiline(won?TEXT.win:TEXT.lose,42,139,350,12,16);this.button('TRY AGAIN',142,216,146,24,{type:'RESTART'});
 }
 draw(snapshot,game){this.animation++;this.projector.sync(game);this.buttons=[];
  const c=this.ctx;c.save();c.fillStyle='#000';c.fillRect(0,0,432,330);
  const s={...snapshot,game};if(['TITLE','BRIEFING','INSTRUCTIONS','BATTLE_KEY'].includes(s.scene))this.intro(s);
  else if(s.scene==='GRID')this.grid(s);
  else if(s.scene==='BATTLE'||s.scene==='TIMELINE')this.battle(s);
  else if(s.scene==='WIN'||s.scene==='LOSE')this.ending(s);
  if(s.error){this.panel('',10,235,412,90);this.text('SOURCE EVENT STOPPED — SEE DIAGNOSTICS',216,265,{size:12,color:'#ffad9d'});}
  c.restore();return this.buttons;
 }
 hit(x,y){return this.buttons.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)||null;}
 audit(){return {source:'CP40 V8.21 calibrated visual sprites + CP191 live state',legacyVisualAssetsLoaded:[...this.images].filter(([k,v])=>v.ready).length,
  liveSpriteProjector:this.projector.audit(),nativeDirectorPixelsCertified:false};}
}
root.GundamWingStage194={WingPresentation194,WingSpriteProjection194};
})(typeof window!=='undefined'?window:globalThis);
