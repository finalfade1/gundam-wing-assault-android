"use strict";
const C=document.getElementById('game'),ctx=C.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';C.style.imageRendering='auto';
const VIEW={w:496,h:390,ox:32,oy:30};
// Original Director XMED cast text recovered from the user's out_chunks.zip.
const SOURCE_TEXT={"mission":"Treize and his army of mobile dolls are aboard the space station Libra preparing to destroy Earth. You must help the five Gundam warriors destroy Libra before Treize and his minions get to Earth!!!\n\nMove the Gundams across the battle grid toward the enemy's space station while protecting Earth from the invaders. When you confront the enemy in battle you will need to choose a weapon and decide to attack or defend.\n\nChoose wisely and good luck!","controls":"Maneuver a Gundam by clicking on it then clicking on a highlighted availble square. Your job is to get a Gundam to the Libra space station and destroy it. If a Gundam and a battle doll enter the same square you will battle...","mission_complete":"You have broken through the opposing defenses.\nSpace Station Libra has been destroyed. The threat to Earth has been neutralized.","mission_failed":"Treize and his army of Mobile Dolls have breached the Gundam defenses. The fate of the Earth is sealed. \nRe-assemble your army of Gundams for the next battle."};

// Device-aware full-resolution canvas: 4x on narrow screens, 6x on large/folded-out displays.
// The authored VIEW and all touch coordinates remain 496x390 exactly as in V8.2.
const ASSET_HD_SCALE=6;
let renderScale=4, ultraOverride='Auto';
function updateBackingScale(scale){
  if(scale===renderScale&&C.width===VIEW.w*scale&&C.height===VIEW.h*scale)return;
  renderScale=scale;
  C.width=VIEW.w*renderScale;
  C.height=VIEW.h*renderScale;
  ctx.imageSmoothingEnabled=true;
  ctx.imageSmoothingQuality='high';
}

const imgs={}, aud={}; let CFG=null;
const S={mode:'title',units:[],turn:1,selected:null,valid:[],strategy:1,strategyIndex:0,moving:false,battle:null,message:'',hover:null};
function loadImage(src){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src})}
async function boot(){CFG=window.GUNDAM_CONFIG; await Promise.all([['title','title.png'],['board','board_base.png'],['battle','battle_blue_original.png'],['hud','battle_hud_reference.png'],['trowaRef','pilot_trowa_video.png'],['quatreRef','pilot_quatre_reference.png'],['duoRef','pilot_duo_reference.png'],['changRef','pilot_chang_reference.png'],['treizeRef','pilot_treize_video.png'],['treizePose','treize_large_video_reference.png'],['banner','ui_banner.png'],['instructions','ui_instructions.png'],['burst','explosion_video_reference.png'],...Array.from({length:6},(_,i)=>['explosionKey'+(i+1),'assets/explosion_key_'+String(i+1).padStart(2,'0')+'.png']),...Object.entries(CFG.assets).map(([k,v])=>[k,v.file])].map(async([k,p])=>imgs[k]=await loadImage(p))); for(const f of ['01_gundam_intro.mp3','02_screenslide.mp3','03_screenslide_02.mp3','04_gundam_fight_loop.mp3','05_click.aif.mp3','06_gundam_move.mp3','07_BotMove.mp3','08_HexRoll.mp3','10_explosion_01.mp3','11_explosion_02.mp3']){aud[f]=new Audio('assets/'+f);aud[f].preload='auto'}
 // Background music is handled separately through directly embedded PCM audio.
 // Never call fetch(file:///android_asset/...) or depend on Android HTMLMediaElement.
 reset(); requestAnimationFrame(loop)}
let audioEnabled=true,activeMusic=false,musicCtx=null,musicBuffer=null,musicSource=null,musicGain=null,musicVariant='Beat',musicLoadedVariant=null;
let musicStartedAt=0,musicError=null,musicSerial=0;
// Director's separate intro cue (cast: gundam_intro), decoded from embedded PCM.
let introSource=null,introGain=null,introBuffer=null;
function stopIntroMusic(){
 if(introSource){try{introSource.stop()}catch(e){}try{introSource.disconnect()}catch(e){}introSource=null;}
 if(introGain){try{introGain.disconnect()}catch(e){}introGain=null;}
}
function beginIntroMusic(){
 if(!audioEnabled||document.hidden||pageAudioDisposed||introSource)return;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!musicCtx)musicCtx=new AC();
  if(!introBuffer){
    const raw=atob(window.GUNDAM_INTRO_PCM16||'');
    if(!raw)throw Error('Original intro music unavailable');
    introBuffer=musicCtx.createBuffer(1,Math.floor(raw.length/2),22050);
    const c=introBuffer.getChannelData(0);
    for(let i=0,k=0;i<c.length;i++,k+=2){let n=raw.charCodeAt(k)|(raw.charCodeAt(k+1)<<8);if(n>32767)n-=65536;c[i]=n/32768;}
  }
  introGain=musicCtx.createGain();introGain.gain.value=.65;introGain.connect(musicCtx.destination);
  introSource=musicCtx.createBufferSource();introSource.buffer=introBuffer;introSource.loop=true;
  introSource.connect(introGain);
  musicCtx.resume().catch(e=>console.warn('Intro audio resume',e));
  introSource.start(0);setMusicStatus('ORIGINAL INTRO MUSIC',true);
 }catch(e){stopIntroMusic();console.warn('Intro audio failed',e);}
}

const soundToggle=document.getElementById('soundToggle');
const musicToggle=document.getElementById('musicToggle');
const musicStatus=document.getElementById('musicStatus');
function setMusicStatus(msg,ok=false){musicStatus.textContent=msg;musicStatus.style.color=ok?'#93ffd9':'#ffca89';musicToggle.textContent=activeMusic?'♫ Music: Stop':'♫ Music: Play'}
function errorLabel(e){return String((e&&e.name)||'Error')+': '+String((e&&e.message)||e||'unknown').slice(0,75)}
function prepareMusic(){
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)throw Error('This WebView has no AudioContext');
 if(!musicCtx)musicCtx=new AC();
 if(!musicBuffer||musicLoadedVariant!==musicVariant){
   const b64=window.GUNDAM_MUSIC_PCM16_VARIANTS&&window.GUNDAM_MUSIC_PCM16_VARIANTS[musicVariant];
   if(!b64)throw Error('Embedded original music data missing');
   const raw=atob(b64),rate=window.GUNDAM_MUSIC_RATE||22050;
   const samples=Math.floor(raw.length/2),b=musicCtx.createBuffer(1,samples,rate);
   const channel=b.getChannelData(0);
   for(let j=0,k=0;j<samples;j++,k+=2){let n=raw.charCodeAt(k)|(raw.charCodeAt(k+1)<<8);if(n>=32768)n-=65536;channel[j]=n/32768;}
   musicBuffer=b;musicLoadedVariant=musicVariant;
 }
 if(!musicGain){musicGain=musicCtx.createGain();musicGain.gain.value=.9;musicGain.connect(musicCtx.destination)}
}
function stopMusic(){
 stopIntroMusic();musicSerial++;activeMusic=false;
 if(musicSource){try{musicSource.stop()}catch(e){}try{musicSource.disconnect()}catch(e){}musicSource=null;}
 setMusicStatus('MUSIC STOPPED');
}
function beginMusic(){
 if(pageAudioDisposed||document.hidden||!audioEnabled)return;
 if(activeMusic&&musicSource)return;
 const serial=++musicSerial;
 try{
   prepareMusic();
   activeMusic=true;
   const source=musicCtx.createBufferSource();source.buffer=musicBuffer;source.loop=true;
   source.connect(musicGain);musicSource=source;
   // Called while handling a real pointer/click event; create/resume/start on that gesture.
   const resumePromise=musicCtx.resume();
   source.start(0);musicStartedAt=performance.now();
   setMusicStatus('MUSIC STARTING ('+musicCtx.state+')');
   Promise.resolve(resumePromise).then(()=>{
     if(serial!==musicSerial||!activeMusic)return;
     if(musicCtx.state==='running')setMusicStatus('MUSIC PLAYING • PCM',true);
     else setMusicStatus('MUSIC CONTEXT: '+musicCtx.state);
   }).catch(e=>{if(serial!==musicSerial)return;musicError=e;stopMusic();setMusicStatus('MUSIC ERROR '+errorLabel(e))});
 }catch(e){musicError=e;stopMusic();setMusicStatus('MUSIC ERROR '+errorLabel(e));console.error('Music initialization error',e)}
}
// Foldable Android: never leave an abandoned WebView playing behind its replacement.
// A resize only changes canvas size; it must NEVER instantiate another AudioContext.
let pageAudioDisposed=false;
function suspendMusicForHiddenPage(){
 stopIntroMusic();
 if(musicSource){try{musicSource.stop()}catch(e){}try{musicSource.disconnect()}catch(e){}musicSource=null;}
 activeMusic=false;musicSerial++;
 if(musicStatus&&musicToggle)setMusicStatus('MUSIC PAUSED • OPEN GAME TO RESUME');
 if(musicCtx&&musicCtx.state==='running'){try{musicCtx.suspend().catch(()=>{})}catch(e){}}
}
function disposeMusicForDestroyedPage(){
 if(pageAudioDisposed)return;
 pageAudioDisposed=true;suspendMusicForHiddenPage();
 if(musicCtx){try{musicCtx.close().catch(()=>{})}catch(e){}musicCtx=null;musicGain=null;musicBuffer=null;musicSource=null;}
}
window.__gundamDisposeAudio=disposeMusicForDestroyedPage;
window.addEventListener('pagehide',disposeMusicForDestroyedPage);
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspendMusicForHiddenPage();});
function tickMusicIndicator(){
 if(!activeMusic||!musicCtx||musicCtx.state!=='running'||!musicBuffer)return;
 const elapsed=Math.max(0,(performance.now()-musicStartedAt)/1000),duration=musicBuffer.duration||3.84;
 const sec=(elapsed%duration).toFixed(1);
 setMusicStatus('MUSIC PLAYING ['+musicVariant+'] '+sec+'/'+duration.toFixed(1)+'s',true);
}
// Display mode affects CSS interpolation only, never native game pixels or hit testing.
let softDisplay=true; C.style.imageRendering='auto';
const displayToggle=document.getElementById('displayToggle');
displayToggle.addEventListener('pointerdown',e=>e.stopPropagation());
displayToggle.addEventListener('click',()=>{softDisplay=!softDisplay;C.style.imageRendering=softDisplay?'auto':'pixelated';ctx.imageSmoothingEnabled=softDisplay;ctx.imageSmoothingQuality=softDisplay?'high':'low';displayToggle.textContent=softDisplay?'Display: Smooth HD':'Display: Retro Pixel'});
const qualityToggle=document.getElementById('qualityToggle');
qualityToggle.addEventListener('pointerdown',e=>e.stopPropagation());
qualityToggle.addEventListener('click',()=>{
  ultraOverride=ultraOverride==='Auto'?'Ultra':ultraOverride==='Ultra'?'HD':'Auto';
  qualityToggle.textContent='Quality: '+ultraOverride;
  sizeCanvas();
});

soundToggle.addEventListener('pointerdown',e=>e.stopPropagation());
soundToggle.addEventListener('click',()=>{audioEnabled=!audioEnabled;soundToggle.textContent=audioEnabled?'Sound: On':'Sound: Off';if(!audioEnabled){stopIntroMusic();stopMusic();}else if(S.mode==='grid'||S.mode==='battle')beginMusic();else beginIntroMusic()});
musicToggle.addEventListener('pointerdown',e=>e.stopPropagation());
musicToggle.addEventListener('click',()=>{if(!audioEnabled){audioEnabled=true;soundToggle.textContent='Sound: On'}if(['title','briefing','instructions','battlekey'].includes(S.mode)){if(introSource)stopIntroMusic();else beginIntroMusic();}else if(activeMusic)stopMusic();else beginMusic()});
function snd(k){try{if(!audioEnabled)return;const a=aud[k];if(a){a.currentTime=0;const p=a.play();if(p&&p.catch)p.catch(e=>console.warn('SFX blocked',k,e))}}catch(e){console.warn('Sound failed',k,e)}}
function reset(){S.mode='title';S.units=CFG.units.map(u=>({...u,alive:true,grid:u.startGrid,x:u.startLoc[0],y:u.startLoc[1],armor0:u.armor}));S.turn=1;S.selected=null;S.valid=[];S.strategy=1+Math.floor(Math.random()*7);S.strategyIndex=0;S.moving=false;S.battle=null;S.message='';}
function start(){stopIntroMusic();S.mode='grid';S.message='SELECT A GUNDAM';beginMusic();snd('05_click.aif.mp3')}
function nextIntro(){
 snd('05_click.aif.mp3');
 if(S.mode==='title'){S.mode='briefing';beginIntroMusic();}
 else if(S.mode==='briefing')S.mode='instructions';
 else if(S.mode==='instructions')S.mode='battlekey';
 else if(S.mode==='battlekey')start();
}

function unit(sprite){return S.units.find(u=>u.sprite===sprite)}
function cell(n){return CFG.grid.cells[String(n)]}
function occupied(n,except){return S.units.find(u=>u.alive&&u.grid===n&&u.sprite!==except)}
function validMoves(u){let out=[];for(const d of CFG.grid.moveOffsets){const g=u.grid+d, c=cell(g);if(!c)continue; const cur=cell(u.grid); if(Math.abs(c.x-cur.x)>250)continue; if(g===CFG.grid.earthCell)continue; const occ=occupied(g,u.sprite); if(occ&&occ.side===u.side) continue; out.push(g)} if(CFG.grid.stationCell && CFG.grid.moveOffsets.some(d=>u.grid+d===CFG.grid.stationCell)&&!out.includes(CFG.grid.stationCell)) out.push(CFG.grid.stationCell);return out}
function nearestUnit(x,y,side){let best=null,bd=1e9;for(const u of S.units){if(!u.alive||u.side!==side)continue;const d=Math.hypot(x-u.x,y-u.y);if(d<bd){bd=d;best=u}}return bd<40?best:null}
function alphaAsset(m,x,y,scale=1){
 const a=CFG.assets[String(m)],im=imgs[String(m)];if(!a||!im)return;
 const dx=Math.round(x-a.regX*scale),dy=Math.round(y-a.regY*scale),dw=Math.round(a.w*scale),dh=Math.round(a.h*scale);
 // The source-derived 6x mech assets already contain edge-aware pixels. Avoid WebView
 // bilinear resampling in crisp mode; never change grid, background or text sampling.
 if(m>=34&&m<=49){const prev=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=softDisplay;ctx.drawImage(im,dx,dy,dw,dh);ctx.imageSmoothingEnabled=prev;}
 else ctx.drawImage(im,dx,dy,dw,dh);
}
function filledHex(x,y,color){
 // Solid allegiance tiles restore Director's original selected team hexes.
 // Slight inset preserves the delicate background grid borders.
 ctx.save();ctx.fillStyle=color;ctx.beginPath();
 ctx.moveTo(x-18,y-9);ctx.lineTo(x,y-18);ctx.lineTo(x+18,y-9);
 ctx.lineTo(x+18,y+9);ctx.lineTo(x,y+18);ctx.lineTo(x-18,y+9);
 ctx.closePath();ctx.fill();ctx.restore();
}
function drawGrid(){ctx.drawImage(imgs.board,0,0,432,330);
 // Objective tiles: source board already draws Earth/Libra icons, so draw those again over the red bases.
 for(const id of [CFG.grid.earthCell,CFG.grid.stationCell]){
   const c=cell(id);if(c){filledHex(c.x,c.y,'#7d1722');alphaAsset(16,c.x,c.y);alphaAsset(id===CFG.grid.earthCell?26:27,c.x,c.y);}
 }
 for(const u of S.units){if(!u.alive)continue;
  // Draw the hex at the current grid center, never under the pointer or canvas border.
  const p=cell(u.grid);if(!p)continue;
  filledHex(p.x,p.y,u.side==='gundam'?'#105018':'#891423'); alphaAsset(16,p.x,p.y);
 }

 // Director authored this instruction card partly at x=-24. Restore its full
 // source-cast artwork at safe onscreen coordinates, replacing the damaged top strip.
 ctx.save();ctx.fillStyle='#020611';ctx.fillRect(0,0,432,88);
 ctx.drawImage(imgs.banner,6,4,420,53);
 ctx.drawImage(imgs.instructions,21,13,241,38);
 ctx.fillStyle='rgba(0,9,26,.86)';ctx.fillRect(112,62,208,20);
 ctx.strokeStyle='#22c7ac';ctx.strokeRect(112.5,62.5,207,19);
 ctx.font='bold 11px monospace';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle='#eefcff';
 ctx.fillText(S.message||'SELECT A GUNDAM',216,72);
 ctx.font='bold 10px monospace';ctx.textAlign='right';ctx.fillStyle=S.turn===1?'#75fbea':'#fbe29d';
 ctx.fillText(S.turn===1?'YOUR TURN':'OZ TURN',426,91);
 ctx.restore();
 if(S.selected){for(const g of S.valid){const c=cell(g);if(c)alphaAsset(19,c.x,c.y)}}
 if(S.selected){const sel=unit(S.selected);if(sel){ctx.fillStyle='rgba(1,9,22,.92)';ctx.fillRect(10,94,150,24);ctx.fillStyle='#c2fff6';ctx.font='bold 11px monospace';ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillText(sel.name+'  ARMOR '+sel.armor,16,106)}}
 // units by y so lower units overlay upper
 for(const u of [...S.units].filter(x=>x.alive).sort((a,b)=>a.y-b.y)){alphaAsset(u.castMember,u.x,u.y); if(u.sprite===S.selected){ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(u.x,u.y-10,24,16,0,0,Math.PI*2);ctx.stroke()}}
 }
function pilotFor(u){return CFG.pilot[u.name]}
function botVisual(u){if(u.name==='TALLGEESE')return 41; return [98,99,100,104,106].includes(u.sprite)?39:40}
function weaponWinner(p,b){p=p.toUpperCase();b=b.toUpperCase();if(p===b)return'tie';if((p==='LASER'&&b==='SWORD')||(p==='GUN'&&b==='LASER')||(p==='SWORD'&&b==='GUN'))return'gundam';return'bot'}
function drawShields(x,y,n,bot=false){
 // Video-reference HUD: five green armor capsules with slate-gray depleted slots.
 ctx.save();for(let i=0;i<5;i++){
   const bx=x+i*12,by=y;
   ctx.save();ctx.translate(bx,by);ctx.transform(1,0.15,.35,1,0,0);
   ctx.fillStyle=i<n?'#15bf49':'#111720';ctx.strokeStyle=i<n?'#0b6e30':'#636875';ctx.lineWidth=1.4;
   ctx.beginPath();ctx.roundRect(-4,-6,9,14,2);ctx.fill();ctx.stroke();ctx.restore();
 }ctx.restore();
}
function battleSourceButton(x,y,label,selected=false){
 // V8.20: resolution-independent redraw faithful to the original Director pill controls.
 // Original cast bitmap remains in assets for provenance. Hitboxes and selection logic unchanged.
 const large=(label==='ATTACK'||label==='DEFEND');
 const w=large?118:(label==='GUN'?62:70),h=large?26:22;
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
 ctx.shadowColor='rgba(0,0,0,.65)';ctx.shadowBlur=2;ctx.shadowOffsetY=1.4;
 ctx.fillStyle=selected?'#68e21d':'#02080a';
 ctx.strokeStyle='#f3e693';ctx.lineWidth=2.1;
 ctx.beginPath();ctx.roundRect(x-w/2+1,y-h/2+1,w-2,h-2,h/2-2);ctx.fill();ctx.stroke();
 ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font=(large?'bold 15px Arial':'bold 14px Arial');
 ctx.fillStyle=selected?'#e8ffa7':'#fff0a0';
 ctx.fillText(label,x,y+.3);
 ctx.restore();
}
function battleButton(x,y,w,h,t){
 ctx.save();ctx.fillStyle='#020507';ctx.strokeStyle='#f3ef9e';ctx.lineWidth=2;
 ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,10);ctx.fill();ctx.stroke();
 ctx.fillStyle='#fff1a2';ctx.font='bold 11px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y);ctx.restore();
}
// Checkpoint 25: weapon animations driven by frame time, never by additional audio timers.
// The 8-bit armament art below is from the original Shockwave cast members.
// No combat RNG, hit chance, damage, or turn scheduling is changed.
const WEAPON_EFFECT_MS=1250;
// Checkpoint 26: original Director battle timing. Tempo 246 corresponds to 10 fps.
const STANCE_TIMEOUT_MS=2100; // pTimer > 20 => 21 loops
const BATTLE_OVER_AUTO_MS=3100; // Cycle > 30 => 31 loops
// Weapon cast IDs verified against the original DCR's extracted cast metadata.
// LASER is not always Wing's white beam rifle: the other pilots use cast 66.
function weaponCast(name,unitSprite){
 if(name==='LASER')return unitSprite===91?74:66;
 if(name==='SWORD')return unitSprite===92?77:unitSprite===94?76:unitSprite===95?75:67;
 if(name==='GUN')return unitSprite===93?78:unitSprite===105?81:68;
 return null;
}
// V8.18: use original weapon graphics at their intrinsic aspect ratios and anchor
// their grip / hilt to each Gundam's hand. The DCR member registration varies
// wildly and one cast includes an overflowed unsigned 16-bit value; centered
// sprites are *not* equivalent to the Director's hand attachment.
const WEAPON_GRIPS={
  66:[58,31],67:[13,108],68:[78,52],74:[103,34],
  75:[123,70],76:[19,106],77:[38,140],78:[87,30],81:[73,39]
};
// Pixel coordinates are relative to the original 432x330 Director scene.
// Distinct fighter poses and weapon types use distinct hand positions.
const PLAYER_HANDS={
  91:{LASER:[108,186],SWORD:[103,187],GUN:[108,191]},
  92:{LASER:[100,185],SWORD:[87,186],GUN:[100,193]},
  93:{LASER:[98,187],SWORD:[87,184],GUN:[99,188]},
  94:{LASER:[93,185],SWORD:[73,183],GUN:[99,192]},
  95:{LASER:[101,186],SWORD:[101,191],GUN:[105,191]}
};
const ENEMY_HANDS={
  LASER:[353,184],SWORD:[354,189],GUN:[347,188]
};
const WEAPON_SCALES={66:.94,67:.83,68:.95,74:.66,75:.71,76:.94,77:.52,78:.69,81:.66};
function equippedWeaponDrawInfo(name,unitSprite,side){
 const id=weaponCast(name,unitSprite),a=CFG.assets[String(id)];
 if(!a||!id)return null;
 const pos=side==='player'?(PLAYER_HANDS[unitSprite]||PLAYER_HANDS[91])[name]:ENEMY_HANDS[name];
 return {id,scale:WEAPON_SCALES[id]||.9,grip:WEAPON_GRIPS[id]||[a.regX,a.regY],x:pos[0],y:pos[1],flip:side==='bot'};
}
function drawEquippedWeapon(name,unitSprite,side){
 const t=equippedWeaponDrawInfo(name,unitSprite,side);if(!t)return;
 const a=CFG.assets[String(t.id)],im=imgs[String(t.id)];if(!im)return;
 const [gx,gy]=t.grip;const w=a.w*t.scale,h=a.h*t.scale;
 ctx.save();ctx.translate(t.x,t.y);if(t.flip)ctx.scale(-1,1);
 // Source grip lands on its character's hand rather than a guessed image center.
 const old=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=softDisplay;
 ctx.drawImage(im,-gx*t.scale,-gy*t.scale,w,h);
 ctx.imageSmoothingEnabled=old;ctx.restore();
}
// Original battle HUD displays selected weapon names on separate green plaques.
// The animation below remains original-cast artwork, not a generic "Gun" fallback.
function drawWeaponNamePlate(name,x){
 if(!name)return;
 ctx.save();
 ctx.fillStyle='#0e9a65';ctx.strokeStyle='#6faad2';ctx.lineWidth=1.4;
 ctx.fillRect(x-46,62,92,25);ctx.strokeRect(x-46.5,61.5,93,26);
 ctx.fillStyle='#173d38';ctx.fillRect(x-46,87,92,3);
 ctx.fillStyle='#071e1b';ctx.textBaseline='middle';ctx.textAlign='center';
 ctx.font='bold 17px monospace';ctx.fillText(name,x,75);
 ctx.restore();
}
// Native Director script sprite #5 is ONE slot: chosen weapon OR the Gundam shield.
// Sprite #6 independently holds ONE opponent weapon. Never paint another copy in FX.
function battleEquipment(b){
 if(!b.pWeapon||!b.bWeapon)return {player:null,bot:null};
 const defending=b.phase==='result'&&b.gundamAttack==='DEFEND';
 return {player:defending?'SHIELD':b.pWeapon,bot:b.bWeapon};
}
function drawPlayerShield(sprite){
 const id={91:50,92:53,93:54,94:52,95:51}[sprite];
 const im=imgs[String(id)],a=CFG.assets[String(id)];if(!im||!a)return;
 // Show the source shield in place of, not on top of, the selected player weapon.
 const scale=Math.min(1.0,105/a.w,120/a.h);
 const cx=sprite===95?84:101,cy=sprite===95?183:193;
 ctx.save();ctx.drawImage(im,cx-a.w*scale/2,cy-a.h*scale/2,a.w*scale,a.h*scale);ctx.restore();
}
function drawBattleEquipment(b){
 const eq=battleEquipment(b);
 if(eq.player==='SHIELD')drawPlayerShield(b.player);
 else if(eq.player)drawEquippedWeapon(eq.player,b.player,'player');
 if(eq.bot)drawEquippedWeapon(eq.bot,b.bot,'bot');
}
function drawBattleWeaponHeader(b){
 // The source video shows both weapon names above the fighters between the pilot HUD and combat.
 if(!b.pWeapon||!b.bWeapon)return;
 const eq=battleEquipment(b);
 drawWeaponNamePlate(eq.player,153);drawWeaponNamePlate(eq.bot,320);
}
// V8.21: SCVW-3148 links Explosions2 to an 18-frame Director film loop.
// Original score update boundaries occur on frames 1, 2, 4, 7, 10, 13, and 16.
// We have decoded those temporal boundaries, NOT the complete nested original bitmaps.
// The six composited color frames below were recovered from the supplied gameplay
// recording and are a visibly animated alternative to the single V8.20 still.
const EXPLOSIONS2_SOURCE_FRAME_COUNT=18;
const EXPLOSIONS2_VISUAL_KEYS=[1,1,1,2,2,2,3,3,3,4,4,4,5,5,5,6,6,6];
function drawExplosionVideoReference(b,q){
 if(!b.fx||q<.42||q>=.98)return;
 const progress=Math.max(0,Math.min(.999,(q-.42)/.56));
 const scoreFrame=Math.min(17,Math.floor(progress*EXPLOSIONS2_SOURCE_FRAME_COUNT));
 const key=EXPLOSIONS2_VISUAL_KEYS[scoreFrame];
 const im=imgs['explosionKey'+key];if(!im)return;
 const isPlayerTarget=b.fx.victor==='bot';
 const cx=isPlayerTarget?107:315;
 const fade=Math.min(1,progress*13,(1-progress)*11);
 ctx.save();ctx.beginPath();ctx.rect(4,91,424,187);ctx.clip();
 ctx.globalAlpha=Math.max(0,fade);
 if(isPlayerTarget){ctx.translate(cx*2,0);ctx.scale(-1,1)}
 // The native stage is 432 x 330; this crop aligns with the enemy in the source video.
 // The player version is mirrored; its source film-loop position is not yet decoded.
 ctx.drawImage(im,cx-77,104,162,178);
 ctx.restore();
}
function drawWeaponAttackEffect(b){
 if(!b.fx)return false;
 const now=performance.now(),q=Math.min(1,Math.max(0,(now-b.fx.started)/WEAPON_EFFECT_MS));
 if(q>=1)return false;
 const attackerLeft=b.fx.victor!=='bot',originX=attackerLeft?155:283,targetX=attackerLeft?300:119;
 const centerY=181,dir=attackerLeft?1:-1;
 ctx.save();ctx.beginPath();ctx.rect(5,93,422,184);ctx.clip();
 // Equipment is rendered once by drawBattleEquipment. This function draws ONLY
 // an attack projectile/impact, never a duplicate rifle or sword.
 if(q>0.25&&q<0.89){
   const t=(q-0.25)/0.64,travel=Math.min(1,t*1.5),bx=originX+(targetX-originX)*travel;
   if(b.fx.attackWeapon==='LASER'||b.fx.attackWeapon==='GUN'){
     // Single animated energy bolt or burst, and muzzle light.
     ctx.lineCap='round';ctx.globalAlpha=Math.min(1,Math.min(t*5,(0.89-q)*8));
     ctx.shadowBlur=13;ctx.shadowColor=b.fx.attackWeapon==='LASER'?'#80ffff':'#ffcd70';
     ctx.strokeStyle=b.fx.attackWeapon==='LASER'?'#d9ffff':'#ffe06d';
     ctx.lineWidth=b.fx.attackWeapon==='LASER'?4:3;
     ctx.beginPath();ctx.moveTo(bx-24*dir,centerY);ctx.lineTo(bx+10*dir,centerY);ctx.stroke();
     if(b.fx.attackWeapon==='GUN'){for(let j=-1;j<=1;j++){ctx.beginPath();ctx.moveTo(bx-5*dir,centerY+j*8);ctx.lineTo(bx+7*dir,centerY+j*8);ctx.stroke()}}
     ctx.shadowBlur=0;
   }else{
     const bx2=originX+(targetX-originX)*travel;
     ctx.translate(bx2,centerY);ctx.rotate((attackerLeft?1:-1)*(.3-Math.sin(t*Math.PI)*1.2));
     ctx.lineCap='round';ctx.strokeStyle='#fffabc';ctx.shadowBlur=17;ctx.shadowColor='#d9f9ff';ctx.lineWidth=7;
     ctx.beginPath();ctx.moveTo(-21,-37);ctx.quadraticCurveTo(3,0,16,36);ctx.stroke();ctx.shadowBlur=0;
   }
 }
 // Source-video reconstructed explosion overlay, avoiding the generic 9-ray starburst.
 drawExplosionVideoReference(b,q);
 ctx.restore();return true;
}
function drawMovingBattleBackdrop(){
 // High-resolution recovered blue diagonal background; unbroken gentle translation.
 // This is a source-art animation reconstruction, not decoded VWSC keyframe movement.
 const t=performance.now()/1000;
 ctx.save();ctx.beginPath();ctx.rect(0,0,432,330);ctx.clip();
 const drift=14*(.5-.5*Math.cos(t*.55)),rise=5*(.5-.5*Math.cos(t*.42));
 ctx.drawImage(imgs.battle,10+drift,9+rise,imgs.battle.width-28,imgs.battle.height-24,0,0,432,330);
 ctx.restore();
}
function drawBattle(){
 drawMovingBattleBackdrop();
 const b=S.battle,p=unit(b.player),o=unit(b.bot),pd=pilotFor(p);
 // Original frame sequence pauses briefly on the moving blue transition before combat.
 if(b.enteredAt&&performance.now()-b.enteredAt<560)return;
 if(b.phase==='reveal' && performance.now()-b.revealStarted>=520){
    b.phase='stance';b.stanceStarted=performance.now();
    if(b.pWeapon===b.bWeapon)resolveBattle('DEFEND');
 }
 if(b.phase==='stance'&&b.stanceStarted&&performance.now()-b.stanceStarted>=STANCE_TIMEOUT_MS){resolveBattle('NONE');}
 // Large mechs retain exact source index geometry and reference-matched colors; original CLUT remains unresolved.
 ctx.save();ctx.beginPath();ctx.rect(0,91,432,189);ctx.clip();
 alphaAsset(pd.big,41,228);
 // Equipment is drawn in one mutually exclusive layer below.
 if(o.name==='TALLGEESE')ctx.drawImage(imgs.treizePose,240,93,238,190);else alphaAsset(botVisual(o),364,213);ctx.restore();
 ctx.drawImage(imgs.hud,0,0,432,330);
 const restoredPilot = {'TROWA':imgs.trowaRef,'QUATRE':imgs.quatreRef,'DUO':imgs.duoRef,'CHANG':imgs.changRef}[pd.name];
 if(restoredPilot)ctx.drawImage(restoredPilot,13,12,72,71);
 else alphaAsset(pd.portrait,49,48);
 if(o.name==='TALLGEESE')ctx.drawImage(imgs.treizeRef,354,13,68,69);
 else {ctx.save();ctx.fillStyle='#101922';ctx.fillRect(355,14,66,68);ctx.restore();}
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 17px monospace';ctx.fillStyle='#16d640';ctx.fillText(pd.name,151,20);
 ctx.font='bold 15px monospace';ctx.fillText(o.name==='TALLGEESE'?'TREIZE':'MOBILE DOLL',282,46);
 ctx.font='italic 12px monospace';ctx.fillStyle='#26314d';ctx.fillText('armor',116,49);
 ctx.fillStyle='#b6d6d6';ctx.fillText('armor',268,19);ctx.restore();
 drawShields(149,51,Math.max(0,p.armor),false);drawShields(335,19,Math.max(0,o.armor),true);
 // Mutually exclusive player equipment: WEAPON in reveal/stance/attack, SHIELD in defense.
 if(b.phase==='stance'||b.phase==='reveal'||b.phase==='result'){
   drawBattleEquipment(b);drawBattleWeaponHeader(b);
 }
 const animating=b.phase==='result'&&b.fx&&drawWeaponAttackEffect(b);
 ctx.save();ctx.fillStyle='#172345';ctx.font='italic bold 9px monospace';ctx.textBaseline='middle';ctx.textAlign='center';
 ctx.fillText('LASER > SWORD',344,292);ctx.fillText('GUN > LASER',344,305);ctx.fillText('SWORD > GUN',344,319);ctx.restore();
 if(b.phase==='weapon'||b.phase==='reveal'){
   ctx.fillStyle='#fff1a2';ctx.font='bold 14px monospace';ctx.textAlign='center';ctx.fillText('CHOOSE YOUR WEAPON!',149,298);
   battleSourceButton(71,314,'LASER',b.phase==='reveal'&&b.pWeapon==='LASER');battleSourceButton(154,314,'SWORD',b.phase==='reveal'&&b.pWeapon==='SWORD');battleSourceButton(235,314,'GUN',b.phase==='reveal'&&b.pWeapon==='GUN');
 }else if(b.phase==='stance'){
   ctx.fillStyle='#f7edba';ctx.font='bold 11px monospace';ctx.textAlign='center';ctx.fillText(b.pWeapon+' VS '+b.bWeapon,151,287);
   ctx.fillText('ATTACK OR DEFEND?',151,299);
   battleSourceButton(80,315,'DEFEND');battleSourceButton(215,315,'ATTACK');
 }else if(b.phase==='result'&&!animating){
   ctx.fillStyle='rgba(0,0,0,.86)';ctx.fillRect(18,278,276,50);
   ctx.fillStyle='#fff1b5';ctx.font='bold 10px monospace';ctx.textAlign='center';wrap(b.result,154,292,265,11);
   if(!b.autoDone){battleButton(160,315,118,22,'CONTINUE');battleButton(300,315,80,22,'END')}
 }
}
function wrap(t,x,y,w,lh){let words=t.split(/\s+/),line='';for(const word of words){let test=line?line+' '+word:word;if(ctx.measureText(test).width>w){ctx.fillText(line,x,y);y+=lh;line=word}else line=test}if(line)ctx.fillText(line,x,y)}

function dialogLines(text,maxWidth,fontPx){
 ctx.font=fontPx+'px Arial';const result=[];
 for(const paragraph of text.split(/\n/)){
   let ln='';for(const word of paragraph.trim().split(/\s+/)){
     if(!word)continue;const test=ln?ln+' '+word:word;
     if(ln&&ctx.measureText(test).width>maxWidth){result.push(ln);ln=word;}else ln=test;
   }
   result.push(ln);
 }
 return result;
}
function drawIntroPage(kind){
 ctx.drawImage(imgs.title,0,0,432,330);
 ctx.save();ctx.fillStyle='rgba(2,8,22,.92)';ctx.fillRect(16,19,400,292);
 ctx.strokeStyle='#5feade';ctx.lineWidth=1.5;ctx.strokeRect(16.5,19.5,399,291);
 ctx.textAlign='center';ctx.textBaseline='top';ctx.fillStyle='#95fff0';ctx.font='bold 20px Arial';
 const heading=kind==='briefing'?'MISSION BRIEFING':kind==='instructions'?'HOW TO PLAY':'BATTLE KEY';
 ctx.fillText(heading,216,31);
 ctx.fillStyle='#b5e3e0';ctx.fillRect(40,59,352,1);
 if(kind==='battlekey'){
    ctx.font='bold 14px Arial';ctx.fillStyle='#fff4bb';
    [['LASER','SWORD'],['GUN','LASER'],['SWORD','GUN']].forEach(([win,lose],i)=>{
      const y=89+i*48;ctx.fillText(win,117,y);ctx.fillStyle='#55f8db';ctx.font='bold 16px Arial';ctx.fillText('BEATS',216,y-1);
      ctx.fillStyle='#fff4bb';ctx.font='bold 14px Arial';ctx.fillText(lose,321,y);
    });
    ctx.font='11px Arial';ctx.fillStyle='#e7faff';
    ctx.fillText('Choose a weapon, then ATTACK or DEFEND.',216,241);
    ctx.fillText('An unanswered stance costs 3 armor points.',216,259);
 } else {
    const message=SOURCE_TEXT[kind==='briefing'?'mission':'controls'];
    let px=kind==='briefing'?13:14,lines=[],height=0;
    do {lines=dialogLines(message,346,px);height=lines.length*(px+5);if(height>209)px-=.5;else break;}while(px>=10.5);
    ctx.fillStyle='#f1f7ff';ctx.textAlign='left';ctx.textBaseline='top';ctx.font=px+'px Arial';
    let y=71;for(const line of lines){if(y+px>=292)break;ctx.fillText(line,43,y);y+=px+5;}
 }
 ctx.fillStyle='#041b2e';ctx.strokeStyle='#73ddd5';ctx.strokeRect(55,276,218,27);ctx.fillRect(56,277,216,25);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 12px Arial';ctx.fillStyle='#ffffff';
 ctx.fillText(kind==='battlekey'?'PLAY':'NEXT',164,290);
 ctx.fillStyle='#1b2336';ctx.fillRect(295,276,94,27);ctx.strokeRect(295.5,276.5,93,26);
 ctx.fillStyle='#f6eab3';ctx.fillText('SKIP',342,290);
 ctx.restore();
}
function drawEnd(win){
 ctx.drawImage(imgs.title,0,0,432,330);
 ctx.save();ctx.fillStyle='rgba(1,7,18,.89)';ctx.fillRect(22,84,388,164);
 ctx.strokeStyle='#55efdc';ctx.lineWidth=2;ctx.strokeRect(22.5,84.5,387,163);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=win?'#73ffe1':'#ff8fa5';
 ctx.font='bold 21px Arial';ctx.fillText(win?'VICTORY!':'MISSION FAILED',216,105);
 ctx.textAlign='left';ctx.textBaseline='top';ctx.fillStyle='#f1f5ff';
 let px=12,lines=[];do {lines=dialogLines(SOURCE_TEXT[win?'mission_complete':'mission_failed'],348,px);if(lines.length*(px+5)<=99)break;px--;}while(px>=10);
 ctx.font=px+'px Arial';let y=126;for(const line of lines){ctx.fillText(line,42,y);y+=px+5;}
 ctx.fillStyle='#fff3a2';ctx.textAlign='center';ctx.font='bold 12px Arial';ctx.fillText('TAP TO RESTART',216,219);
 ctx.restore();
}
let frames=0;
function loop(){if((++frames%24)===0)tickMusicIndicator();ctx.setTransform(renderScale,0,0,renderScale,0,0);ctx.fillStyle='#020511';ctx.fillRect(0,0,VIEW.w,VIEW.h);ctx.save();ctx.translate(VIEW.ox,VIEW.oy);if(S.mode==='title'){ctx.drawImage(imgs.title,0,0,432,330);ctx.fillStyle='rgba(0,0,0,.66)';ctx.fillRect(118,291,196,26);ctx.strokeStyle='#00f9d2';ctx.strokeRect(118.5,291.5,195,25);ctx.fillStyle='#fff';ctx.font='bold 12px monospace';ctx.textAlign='center';ctx.fillText('TAP TO START',216,308)}else if(S.mode==='briefing'||S.mode==='instructions'||S.mode==='battlekey')drawIntroPage(S.mode);else if(S.mode==='grid')drawGrid();else if(S.mode==='battle')drawBattle();else if(S.mode==='win')drawEnd(true);else if(S.mode==='lose')drawEnd(false);ctx.restore();requestAnimationFrame(loop)}
function sizeCanvas(){
 const r=document.getElementById('wrap').getBoundingClientRect();
 if(!r.width||!r.height)return;
 const scale=Math.min(r.width/VIEW.w,r.height/VIEW.h);
 C.style.width=Math.floor(VIEW.w*scale)+'px';
 C.style.height=Math.floor(VIEW.h*scale)+'px';
 // Ultra mode only needs its 6x surface where the unfolded display can show it.
 // On a narrow phone use 4x, still 16x the previous pixel count.
 const target=ultraOverride==='Ultra'?8:ultraOverride==='HD'?6:(VIEW.w*scale>=560?6:5);
 updateBackingScale(target);
}
window.addEventListener('resize',sizeCanvas);
if(window.ResizeObserver)new ResizeObserver(sizeCanvas).observe(document.getElementById('wrap'));
requestAnimationFrame(sizeCanvas);
function stagePoint(ev){const r=C.getBoundingClientRect(),t=(ev.touches&&ev.touches[0])||ev;return{x:(t.clientX-r.left)*VIEW.w/r.width-VIEW.ox,y:(t.clientY-r.top)*VIEW.h/r.height-VIEW.oy}}
C.addEventListener('pointerdown',e=>{e.preventDefault();handle(stagePoint(e))});
function hit(x,y,cx,cy,w,h){return x>=cx-w/2&&x<=cx+w/2&&y>=cy-h/2&&y<=cy+h/2}
function handle(p){
  if(S.moving)return;
  if(S.mode==='title'){nextIntro();return}
  if(S.mode==='briefing'||S.mode==='instructions'||S.mode==='battlekey'){if(hit(p.x,p.y,342,290,94,27))start();else nextIntro();return}
  if(S.mode==='win'||S.mode==='lose'){stopMusic();reset();return}
  if(S.mode==='grid'){
    if(S.turn!==1)return;
    // A highlighted hex is an explicit move/attack target. Check it before
    // nearby unit selection: diagonal neighbors can be <40 logical px away,
    // so selection-first intercepts valid moves and combat on those hexes.
    if(S.selected){
      let g=null,bd=999;
      for(const gg of S.valid){const c=cell(gg);let d=Math.hypot(p.x-c.x,p.y-c.y);if(d<bd){bd=d;g=gg}}
      if(g!==null&&bd<25){playerMove(unit(S.selected),g);return}
    }
    const u=nearestUnit(p.x,p.y,'gundam');
    if(u){S.selected=u.sprite;S.valid=validMoves(u);S.message=u.name;snd('05_click.aif.mp3');return}
    return;
  }
  if(S.mode==='battle'){
    let b=S.battle;
    if(b.enteredAt&&performance.now()-b.enteredAt<560)return;
    if(b.phase==='weapon'){
      let w=null;
      if(hit(p.x,p.y,71,314,70,26))w='LASER';
      if(hit(p.x,p.y,154,314,70,26))w='SWORD';
      if(hit(p.x,p.y,235,314,62,26))w='GUN';
      if(w){
        snd('05_click.aif.mp3');b.pWeapon=w;b.bWeapon=['LASER','SWORD','GUN'][Math.floor(Math.random()*3)];
        b.phase='reveal';b.revealStarted=performance.now();b.stanceStarted=0;b.gundamAttack='NONE';
        // Briefly display both original selected weapons before the stance panel.
      }
    }else if(b.phase==='stance'){
      let st=null;
      if(hit(p.x,p.y,80,315,118,26))st='DEFEND';
      if(hit(p.x,p.y,215,315,118,26))st='ATTACK';
      if(st){snd('05_click.aif.mp3');resolveBattle(st)}
    }else if(b.phase==='result'&&!b.autoDone){
      if(b.fx&&performance.now()-b.fx.started<WEAPON_EFFECT_MS)return;
      if(hit(p.x,p.y,160,315,118,26)){
        b.phase='weapon';b.fx=null;b.result='';b.pWeapon='';b.bWeapon='';b.stanceStarted=0;b.gundamAttack='NONE';snd('05_click.aif.mp3');
      }else if(hit(p.x,p.y,300,315,80,26)){
        snd('05_click.aif.mp3');endBattle();
      }
    }
  }
}
async function tweenUnit(u,g,isBot){S.moving=true;const c=cell(g),sx=u.x,sy=u.y,st=performance.now(),dur=Math.max(180,Math.hypot(c.x-sx,c.y-sy)*8);snd(isBot?'07_BotMove.mp3':'06_gundam_move.mp3');await new Promise(resolve=>{function step(t){let q=Math.min(1,(t-st)/dur),e=q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2;u.x=sx+(c.x-sx)*e;u.y=sy+(c.y-sy)*e;if(q<1)requestAnimationFrame(step);else resolve()}requestAnimationFrame(step)});u.x=c.x;u.y=c.y;u.grid=g;S.moving=false}
async function playerMove(u,g){S.valid=[];S.selected=null;let prev=u.grid;await tweenUnit(u,g,false);if(g===CFG.grid.stationCell){stopMusic();S.mode='win';return}S.turn=-1;let opp=S.units.find(o=>o.alive&&o.side==='oz'&&o.grid===g);if(opp){beginBattle(u,opp,u,prev);return}setTimeout(botTurn,260)}
function guardThreat(){for(const sp of CFG.guards.sprites){let g=unit(sp);if(!g||!g.alive)continue;let home=CFG.guards.homeCells[String(sp)],hc=cell(home);let candidates=[];for(const d of CFG.grid.moveOffsets){let n=home+d,c=cell(n);if(!c||n===CFG.grid.stationCell)continue;if(Math.abs(c.x-hc.x)>100)continue;let pl=S.units.find(u=>u.alive&&u.side==='gundam'&&u.grid===n);if(pl)candidates.push(pl)}if(candidates.length)return{guard:g,target:candidates[Math.floor(Math.random()*candidates.length)]}}return null}
function returnGuard(){for(const sp of [105,104,106]){let g=unit(sp),home=CFG.guards.homeCells[String(sp)];if(g&&g.alive&&g.grid!==home)return{guard:g,dest:home}}return null}
async function botTurn(){if(S.mode!=='grid'||S.turn!==-1)return;let aliveBots=S.units.filter(u=>u.alive&&u.side==='oz');if(!aliveBots.length){stopMusic();S.mode='win';return}
 let threat=guardThreat();if(threat){await botMove(threat.guard,threat.target.grid);return}
 let rg=returnGuard();if(rg){await botMove(rg.guard,rg.dest);return}
 let strat=CFG.strategies[String(S.strategy)];let pair=null;while(S.strategyIndex<strat.length){let q=strat[S.strategyIndex++],b=unit(q.sprite);if(b&&b.alive){pair={b,dest:q.dest};break}}if(!pair){let guards=CFG.guards.sprites.map(unit).filter(x=>x&&x.alive);if(guards.length){let b=guards[Math.floor(Math.random()*guards.length)],dest=CFG.guards.randomForwardCells[String(b.sprite)];pair={b,dest}}else{S.turn=1;return}}
 await botMove(pair.b,pair.dest)}
async function botMove(b,dest){let prev=b.grid;if(!cell(dest)){S.turn=1;return}await tweenUnit(b,dest,true);if(dest===CFG.grid.earthCell){stopMusic();S.mode='lose';return}S.turn=1;let p=S.units.find(u=>u.alive&&u.side==='gundam'&&u.grid===dest);if(p){beginBattle(p,b,b,prev);return}S.message='YOUR TURN';}
function beginBattle(player,bot,mover,prev){S.mode='battle';S.battle={enteredAt:performance.now(),player:player.sprite,bot:bot.sprite,mover:mover.sprite,preBattle:prev,phase:'weapon',pWeapon:'',bWeapon:'',gundamAttack:'NONE',stanceStarted:0,result:'',autoDone:false,turnFlippedOnDeath:false};S.message='';snd('02_screenslide.mp3');}
function resolveBattle(stance){
 let b=S.battle;if(!b||b.phase!=='stance')return;
 b.gundamAttack=stance;b.stanceStarted=0;
 let p=unit(b.player),o=unit(b.bot),w=weaponWinner(b.pWeapon,b.bWeapon);
 // Original FindWinner forces a bot victory when the player makes no stance selection,
 // even when the two weapons match.
 if(stance==='NONE')w='bot';
 let dp=0,db=0;
 if(w==='gundam'){
   if(stance==='ATTACK')db=-2; // defending after winning the weapon matchup inflicts 0
 }else if(w==='bot'){
   dp=stance==='ATTACK'?-2:stance==='DEFEND'?-1:-3;
 }
 p.armor=Math.max(0,p.armor+dp);o.armor=Math.max(0,o.armor+db);
 let pn=pilotFor(p).name,bn=o.name==='TALLGEESE'?'TREIZE':'MOBILE DOLL';
 if(w==='tie')b.result='This battle is a draw';
 else if(w==='gundam')b.result=`The winner is ${pn}. ${bn} loses ${-db} points.`;
 else b.result=`The winner is ${bn}. ${pn} loses ${-dp} points.`;
 let playerDied=p.armor<=0&&p.alive,botDied=o.armor<=0&&o.alive;
 if(playerDied){p.alive=false;snd('10_explosion_01.mp3');b.result=`${pn} has been neutralized`;}
 if(botDied){o.alive=false;snd('11_explosion_02.mp3');b.result=`${bn} has been neutralized`;}
 // The original FindWinner flips gTurn immediately on destruction and advances the
 // Oz strategy cycle only when that flip leaves Oz to move.
 if(playerDied||botDied){
   S.turn*=-1;b.turnFlippedOnDeath=true;
   if(S.turn===-1)S.strategyIndex=Math.min((CFG.strategies[String(S.strategy)]||[]).length,S.strategyIndex+1);
 }
 // Winning the weapon matchup while DEFENDING does no damage, so no attack beam plays.
 b.fx=(w==='tie'||(w==='gundam'&&stance==='DEFEND'))?null:{started:performance.now(),victor:w,attackWeapon:w==='gundam'?b.pWeapon:b.bWeapon,stance};
 b.phase='result';b.autoDone=(playerDied||botDied);
 // BattleOver is sent to Checkbox3 (END FIGHT); its >30-cycle timer auto-clicks END.
 if(b.autoDone)setTimeout(()=>{if(S.mode==='battle'&&S.battle===b&&b.autoDone)endBattle();},BATTLE_OVER_AUTO_MS);
}
async function endBattle(){
 let b=S.battle;if(!b)return;
 snd('03_screenslide_02.mp3');
 let p=unit(b.player),o=unit(b.bot),m=unit(b.mover);
 // Checkbox3/END FIGHT source behavior: bot-initiated fights rewind one strategy
 // cycle, then every END flips gTurn before the Back-to-Grid handler runs.
 if(m&&m.side==='oz')S.strategyIndex=Math.max(0,S.strategyIndex-1);
 S.turn*=-1;
 S.mode='grid';S.battle=null;
 if(m&&m.alive){
   let defender=(m.side==='gundam'?o:p);
   if(defender&&defender.alive)await tweenUnit(m,b.preBattle,m.side==='oz');
 }
 if(!S.units.some(u=>u.alive&&u.side==='oz')){stopMusic();S.mode='win';return}
 if(!S.units.some(u=>u.alive&&u.side==='gundam')){stopMusic();S.mode='lose';return}
 S.message=S.turn===1?'YOUR TURN':'OZ TURN';
 // Back-to-grid calls Ozmove after a destruction when gTurn is -1. For a surviving
 // bot-initiated fight the original returns the bot's turn; schedule it here too.
 if(S.turn===-1)setTimeout(botTurn,240);
}
boot().catch(e=>{ctx.fillStyle='#fff';ctx.font='12px monospace';ctx.fillText('BOOT ERROR: '+e,10,20)});
