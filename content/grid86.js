/* CP86 source-derived grid state machine. This is a manual, evidence-gated simulator,
   not an execution of Director 7's message scheduler. No RNG / AI invented. */
(function(root){'use strict';
const POSSIBLE=root.WING_LINGO_CP167.possible_offsets.slice();
const SOURCE_LABEL='MovieScript 1 - Start Script.ls / GundamScript.ls';
function fail(reason){return {status:'BLOCKED',reason};}
class Grid86 {
 constructor(score,battleData){
  if(!score?.frames?.['89']||battleData?.original_armor?.length!==16)throw Error('CP86 requires recovered source score and roster');
  this.score=score;this.battleData=battleData;this.frame=89;this.turn=1;this.selected=null;this.motion=null;this.encounter=null;
  this.events=[];this.seq=0;this.armor=battleData.original_armor.slice();this.grid={};this.units={};this.manualResumptions=0;
  const f=new Map(score.frames['89'].map(x=>[x.slot,x]));
  for(let g=3;g<=78;g++){const x=f.get(g);if(x)this.grid[g]={slot:g,x:x.cx,y:x.cy,member:x.member,baseName:score.member_types[String(x.member)]?.name||'',occupant:null};}
  if(Object.keys(this.grid).length!==72)throw Error('Native GridPlay grid 3-78 must have 72 saved cells');
  for(let i=1;i<=16;i++){
   const slot=i+90, sprite=f.get(slot);if(!sprite)throw Error('Original unit slot missing: '+slot);
   const matches=Object.values(this.grid).filter(g=>Math.abs(g.x-sprite.cx)<15&&Math.abs(g.y-sprite.cy)<15);
   if(matches.length!==1)throw Error('Original FindGrid ambiguous/missing for '+slot);
   const g=matches[0];if(g.occupant!==null)throw Error('Duplicate initial grid occupancy');
   g.occupant=slot;this.units[slot]={slot,index:i,name:battleData.original_roster[i-1],side:i<=5?'player':'bot',grid:g.slot,x:g.x,y:g.y,alive:true,armor:this.armor[i-1]};
  }
  this.record('SOURCE_STARTIT_CANDIDATE',{status:'MODEL_ONLY',note:'Source roster, armor and positions; Director startit was not run',positions:Object.values(this.units).map(u=>[u.slot,u.grid])});
 }
 record(event,extra={}){const e={seq:++this.seq,event,...extra};this.events.push(e);if(this.events.length>500)this.events.shift();return e;}
 possible(slot){const u=this.units[slot];if(!u||!u.alive||u.side!=='player'||this.turn!==1||this.motion||this.encounter)return [];
  return POSSIBLE.map(d=>this.grid[u.grid+d]).filter(g=>g && Math.abs(g.x-this.grid[u.grid].x)<=250 && (!g.occupant || this.units[g.occupant]?.side!=='player')).map(g=>g.slot);
 }
 select(slot){const u=this.units[slot];if(!u||!u.alive||u.side!=='player')return fail('Not a visible original player Gundam');
  if(this.turn!==1||this.motion||this.encounter)return fail('Original gTurn is not player-ready or unresolved action pending');
  this.selected=slot;return this.record('UNIT_SELECTED',{status:'SOURCE_STATE_UPDATE',slot,grid:u.grid,possible:this.possible(slot),source:'GundamScript.mouseDown / PossibleL'});
 }
 move(dest){if(!this.selected)return fail('Select a Gundam first');return this.startMove(this.selected,dest,'player');}
 startMove(slot,dest,mode='player',options={}){
  const u=this.units[slot],to=this.grid[dest];if(!u||!u.alive||!to)return fail('Absent original unit or destination');
  if(this.motion||this.encounter)return fail('Movement or combat already pending');
  if(u.side!==mode)return fail('Wrong team movement request');
  if(mode==='player'&&!options.sourceRetreat&&(this.turn!==1||this.selected!==slot||!this.possible(slot).includes(dest)))return fail('Destination not authorized by recovered PossibleL and turn state');
  if(options.sourceRetreat&&(this.turn!==(mode==='player'?1:-1)||to.occupant!==null))return fail('Return move not available from original collision snapshot');
  if(mode==='bot'&&this.turn!==-1)return fail('Bot phase has not begun; AI cannot be fabricated');
  if(mode==='bot'&&to.occupant&&this.units[to.occupant].side==='bot')return fail('Cannot overwrite another friendly bot');
  if(mode==='player'&&to.occupant&&this.units[to.occupant].side==='player')return fail('Cannot overwrite another friendly Gundam');
  const from=this.grid[u.grid],dx=from.x-to.x,dy=from.y-to.y, distance=Math.sqrt(dx*dx+dy*dy)/10;
  this.motion={slot,from:from.slot,dest,progress:0,distance,h1:from.x,v1:from.y,h2:to.x,v2:to.y,mode};this.selected=null;
  return this.record('START_MOVEMENT',{status:'SOURCE_STATE_UPDATE',slot,from:from.slot,dest,distance,source:mode==='player'?'GundamScript.startmoving':'BotScript.startmoving',conditional_source_return:!!options.sourceRetreat,timing:'Manual MOVEIT tick only; no native clock'});
 }
 tick(){if(!this.motion)return fail('No movement awaiting MOVEIT');const m=this.motion,u=this.units[m.slot];m.progress+=1;
  if(m.progress<m.distance){const p2=m.progress/m.distance,p1=1-p2;u.x=m.h1*p1+m.h2*p2;u.y=m.v1*p1+m.v2*p2;return this.record('MOVEIT_STEP',{status:'SOURCE_STATE_UPDATE',slot:u.slot,x:u.x,y:u.y,step:m.progress,distance:m.distance});}
  const old=this.grid[m.from],to=this.grid[m.dest],enemy=to.occupant?this.units[to.occupant]:null;
  old.occupant=null;u.x=to.x;u.y=to.y;u.grid=to.slot;to.occupant=u.slot;this.motion=null;
  if(enemy && enemy.alive && enemy.side!==u.side){this.encounter={player:u.side==='player'?u.slot:enemy.slot,bot:u.side==='bot'?u.slot:enemy.slot,defender:enemy.slot,entryFrom:m.from,target:m.dest,initiator:u.slot};
   // Original Checkforbattle is called after gGridList update, with bot and Gundam at same cell.
   // We preserve both unit locations in units[], while occupancy index names the mover.
   this.turn=m.mode==='player'?-1:1;
   return this.record('BATTLE_ENCOUNTER',{status:'AWAITING_EXPLICIT_BATTLE',...this.encounter,source:'GundamScript / BotScript.Checkforbattle',next:'Original go(frame+1); scheduling and battle UI unverified'});
  }
  if(m.mode==='player'&&m.dest===40)return this.record('GUNDAM_GOAL',{status:'NAVIGATION_REQUEST',toLabel:'GundamWin',source:'GundamScript.MOVEIT; requires native runtime go verification'});
  if(m.mode==='bot'&&m.dest===32)return this.record('BOT_GOAL',{status:'NAVIGATION_REQUEST',toLabel:'BotWin',source:'BotScript.MOVEIT; requires native runtime go verification'});
  this.turn=m.mode==='player'?-1:1;
  return this.record('MOVE_COMPLETED',{status:m.mode==='player'?'AI_REQUIRED':'SOURCE_STATE_UPDATE',slot:u.slot,grid:u.grid,turn:this.turn,reason:m.mode==='player'?'Source calls Ozmove(): guard/strategy/RNG unresolved; manually choose next move':'Manual bot move complete; native guard policy not certified'});
 }
 moveBotManual(slot,dest){return this.startMove(slot,dest,'bot');}
 startSourceRetreat(slot,dest,originalEncounter){
  if(!originalEncounter||slot!==originalEncounter.initiator||dest!==originalEncounter.entryFrom||!this.units[slot]?.alive||this.units[slot].grid!==originalEncounter.target)return fail('Original battle retreat context does not match');
  return this.startMove(slot,dest,this.units[slot].side,{sourceRetreat:true});
 }
 previewBattle(config){if(!this.encounter)return fail('No source-derived grid encounter');if(!root.SourceBattle85)return fail('FindWinner module unavailable');
  const p=this.units[this.encounter.player],b=this.units[this.encounter.bot];
  try{const x=root.SourceBattle85.resolve({playerWeapon:config.playerWeapon,botWeapon:config.botWeapon,attack:config.attack,playerIndex:p.index,botIndex:b.index,armor:this.armor},this.battleData);
   return this.record('BATTLE_FORMULA_PREVIEW',{status:'MODEL_ONLY',result:x,source:'MovieScript.FindWinner; no go() or sprite side effects'});
  }catch(e){return fail(e.message);}
 }
 applyBattle(config){const preview=this.previewBattle(config);if(preview.status==='BLOCKED')return preview;
  const r=preview.result;this.armor=r.armor.slice();this.units[this.encounter.player].armor=r.playerAfter;this.units[this.encounter.bot].armor=r.botAfter;
  if(r.playerNeutralized)this.units[this.encounter.player].alive=false;
  if(r.botNeutralized)this.units[this.encounter.bot].alive=false;
  const snapshot=this.encounter;this.encounter=null;
  // The source's BattleOver(), navigation and return-to-grid are not executed.
  this.turn=null;
  return this.record('COMBAT_MODEL_COMMITTED',{status:'RUNTIME_RESUMPTION_REQUIRED',winner:r.winner,playerAfter:r.playerAfter,botAfter:r.botAfter,neutralized:[r.playerNeutralized,r.botNeutralized],encounter:snapshot,reason:'Damage formula applied; original movie navigation / sprite life cycle cannot be certified'});
 }
 manualResume(turn){if(this.motion||this.encounter)return fail('Finish pending action before research resume');if(turn!==1&&turn!==-1)return fail('Explicit player or bot turn required');
  this.turn=turn;this.manualResumptions++;return this.record('MANUAL_RESEARCH_RESUME',{status:'MOCKED_DEPENDENCY',turn,reason:'Research-only resumption, not original Director event sequence'});
 }
 snapshot(){return {checkpoint:86,verified_source:'Original score frame89, MovieScript.startit, GundamScript/BotScript',original_runtime_execution:false,turn:this.turn,selected:this.selected,possible:this.selected?this.possible(this.selected):[],motion:this.motion,encounter:this.encounter,units:Object.values(this.units),events:this.events};}
}
root.SourceGrid86={Grid86,POSSIBLE,SOURCE_LABEL};
})(typeof window!=='undefined'?window:globalThis);
