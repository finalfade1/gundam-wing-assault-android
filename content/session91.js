/* CP91: offline save/restore for the checkpoint research simulator.
   No claim of Director saved-game format, historical event replay, or original timing.
   Restores existing object identities only after validating the whole envelope. */
(function(root){'use strict';
const MAGIC='FINALFADE1_WINGASSAULT_RESEARCH_SESSION';
const VERSION=91, LIMIT=1500000, CELLS=72, UNITS=16;
const err=(code)=>({status:'BLOCKED',code});
const clone=(v)=>JSON.parse(JSON.stringify(v));
function checksum(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16).padStart(8,'0');}
function plain(v){return v&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype;}
function num(v){return Number.isFinite(v)&&Math.abs(v)<1e7;}
function whole(v){return Number.isSafeInteger(v);}
function check(condition,code){if(!condition)throw Error('CP91_'+code);}
function capture(grid,ai,scheduler){
 check(grid&&ai?.grid===grid&&scheduler?.grid===grid&&scheduler?.ai===ai,'MISMATCHED_MODELS');
 const g={turn:grid.turn,selected:grid.selected,motion:clone(grid.motion),encounter:clone(grid.encounter),armor:clone(grid.armor),grid:{},units:{},events:clone(grid.events),seq:grid.seq,manualResumptions:grid.manualResumptions};
 for(const k of Object.keys(grid.grid))g.grid[k]={occupant:grid.grid[k].occupant};
 for(const k of Object.keys(grid.units)){const u=grid.units[k];g.units[k]={grid:u.grid,x:u.x,y:u.y,alive:u.alive,armor:u.armor};}
 const a={strategy:ai.strategy,cycle:ai.cycle,history:clone(ai.history),pending:clone(ai.pending),seen:clone(ai.seen)};
 const s={state:scheduler.state,pending:clone(scheduler.pending),retreat:clone(scheduler.retreat),terminal:scheduler.terminal,trace:clone(scheduler.trace),counter:scheduler.counter};
 return {grid:g,ai:a,scheduler:s};
}
function create(grid,ai,scheduler){try{
 const state=capture(grid,ai,scheduler),payload=JSON.stringify(state);
 check(payload.length<=LIMIT,'SESSION_TOO_LARGE');
 const text=JSON.stringify({format:MAGIC,version:VERSION,research_model_only:true,director_runtime_captured:false,auto_resume_unverified_events:false,checksum_algorithm:'FNV1A32_ERROR_DETECTION_NOT_SECURITY',checksum:checksum(payload),state});
 validate(text,grid,ai,scheduler); // Refuse export of internally inconsistent models.
 return {status:'EXPORTED',text};
}catch(e){return err(e.message);}}
function validate(text,grid,ai,scheduler){
 check(typeof text==='string'&&text.length<=(LIMIT+2048),'SIZE_LIMIT');
 const x=JSON.parse(text);
 check(plain(x)&&x.format===MAGIC&&x.version===VERSION&&x.research_model_only===true&&x.director_runtime_captured===false&&x.auto_resume_unverified_events===false,'NOT_RESEARCH_CP91');
 check(typeof x.checksum==='string'&&x.checksum===checksum(JSON.stringify(x.state)),'CHECKSUM_MISMATCH');
 const {grid:g,ai:a,scheduler:s}=x.state||{};
 check(plain(g)&&plain(a)&&plain(s)&&plain(g.grid)&&plain(g.units),'INVALID_SHAPE');
 check(Object.keys(g.grid).length===CELLS&&Object.keys(g.units).length===UNITS,'GRID_COUNT');
 check(Array.isArray(g.armor)&&g.armor.length===UNITS,'ARMOR_COUNT');
 check([1,-1,null].includes(g.turn),'TURN_DOMAIN');
 check(g.selected===null||(whole(g.selected)&&g.selected>=91&&g.selected<=95),'SELECTION_DOMAIN');
 check(whole(g.seq)&&g.seq>=0&&whole(g.manualResumptions)&&g.manualResumptions>=0,'EVENT_COUNTER');
 check(Array.isArray(g.events)&&g.events.length<=500,'EVENT_LIMIT');
 let liveSlots=new Set(),overlap=0;
 for(let slot=91;slot<=106;slot++){
  const u=g.units[String(slot)],base=grid.units[slot];
  check(plain(u)&&whole(u.grid)&&grid.grid[u.grid]&&num(u.x)&&num(u.y)&&typeof u.alive==='boolean'&&num(u.armor),'UNIT_INVALID');
  check(u.armor===g.armor[slot-91],'ARMOR_DIVERGED');
  check((u.armor>0)===u.alive,'LIFE_DIVERGED');
  if(u.alive){const pos=String(u.grid);if(liveSlots.has(pos))overlap++;else liveSlots.add(pos);}
  check(base&&base.slot===slot,'IMMUTABLE_ROSTER_MISSING');
 }
 for(const key of Object.keys(grid.grid)){
  const obj=g.grid[key];check(plain(obj)&&Object.keys(obj).length===1,'CELL_STRUCTURE');
  const v=obj.occupant;check(v===null||(whole(v)&&v>=91&&v<=106&&g.units[String(v)].grid===Number(key)),'OCCUPANCY_INDEX');
 }
 check(overlap<=1,'MULTIPLE_COLLISIONS');
 if(overlap){check(g.encounter!==null||s.pending!==null||s.retreat!==null,'UNACKNOWLEDGED_OVERLAP');}
 const motion=g.motion;
 if(motion!==null){check(plain(motion)&&whole(motion.slot)&&whole(motion.from)&&whole(motion.dest)&&grid.units[motion.slot]&&grid.grid[motion.from]&&grid.grid[motion.dest]&&num(motion.progress)&&num(motion.distance)&&motion.distance>0&&motion.progress>=0&&motion.progress<motion.distance,'MOTION_INVALID');}
 if(g.encounter!==null){const e=g.encounter;check(plain(e)&&[e.player,e.bot].every(z=>whole(z)&&g.units[String(z)])&&whole(e.initiator)&&whole(e.defender)&&whole(e.target)&&whole(e.entryFrom)&&grid.grid[e.target]&&grid.grid[e.entryFrom],'ENCOUNTER_INVALID');check(s.pending===null,'DOUBLE_BATTLE');}
 check(a.strategy===null||(whole(a.strategy)&&a.strategy>=1&&a.strategy<=7),'STRATEGY_INVALID');
 check(whole(a.cycle)&&a.cycle>=0&&a.cycle<=200,'CYCLE_INVALID');
 check(Array.isArray(a.history)&&a.history.length<=5000&&Array.isArray(a.seen)&&a.seen.length<=1000,'AI_TRACE_LIMIT');
 check(a.pending===null||plain(a.pending),'AI_PENDING_INVALID');
 check(typeof s.state==='string'&&s.state.length<100,'SCHEDULER_STATE');
 check(whole(s.counter)&&s.counter>=0&&Array.isArray(s.trace)&&s.trace.length<=10000,'SCHEDULER_TRACE');
 check(s.terminal===null||(typeof s.terminal==='string'&&s.terminal.length<100),'TERMINAL_INVALID');
 check(s.pending===null||plain(s.pending),'PENDING_INVALID');
 check(s.retreat===null||plain(s.retreat),'RETREAT_INVALID');
 if(s.pending!==null){check(g.encounter===null&&g.turn===null&&g.motion===null,'BATTLE_BOUNDARY_INCONSISTENT');}
 if(s.retreat!==null){check(g.motion!==null&&s.pending===null,'RETREAT_BOUNDARY_INCONSISTENT');}
 check(!(g.motion&&g.encounter),'MOTION_AND_ENCOUNTER');
 check(scheduler.grid===grid&&scheduler.ai===ai&&ai.grid===grid,'ORIGINAL_MODELS_CHANGED');
 return x.state;
}
function restore(text,grid,ai,scheduler){
 let v;
 try{v=validate(text,grid,ai,scheduler);}catch(e){return err(e.message||'INVALID_SESSION');}
 // No side effect occurs above. Commit into same existing objects for all UI closures.
 const g=v.grid,a=v.ai,s=v.scheduler;
 grid.turn=g.turn;grid.selected=g.selected;grid.motion=clone(g.motion);grid.encounter=clone(g.encounter);grid.armor=clone(g.armor);
 for(const k of Object.keys(grid.grid))grid.grid[k].occupant=g.grid[k].occupant;
 for(const k of Object.keys(grid.units))Object.assign(grid.units[k],clone(g.units[k]));
 grid.events=clone(g.events);grid.seq=g.seq;grid.manualResumptions=g.manualResumptions;
 ai.strategy=a.strategy;ai.cycle=a.cycle;ai.history=clone(a.history);ai.pending=clone(a.pending);ai.seen=clone(a.seen);
 scheduler.state=s.state;scheduler.pending=clone(s.pending);scheduler.retreat=clone(s.retreat);scheduler.terminal=s.terminal;scheduler.trace=clone(s.trace);scheduler.counter=s.counter;
 return {status:'RESTORED_RESEARCH_MODEL',autoResumed:false,pendingSourceBoundary:!!s.pending||!!s.retreat,sourceRuntimeVerified:false};
}
root.SourceSession91={MAGIC,VERSION,create,restore,checksum};
})(typeof window!=='undefined'?window:globalThis);
