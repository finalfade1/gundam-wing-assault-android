'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.join(__dirname,'../android_studio/app/src/main/assets');
function load(){const ctx=vm.createContext({window:{},console,Uint8Array});for(const f of [
'data.js','behavior85_data.js','compiled_source_cp167.js','strategy86_data.js','grid86.js','ai87.js',
'battle85_data.js','battle85.js','combat_rules_cp168.js','original_combat_cp168.js',
'original_event_binding_cp169.js','source_encounter_bridge_cp170.js','source_handler_catalog_cp175.js',
'source_score_actions_cp175.js','source_frame_evidence_cp175.js','director7_event_runtime_cp175.js',
'source_frame_handlers_cp175.js','original_guard_binding_evidence_cp177.js','source_binding_correction_cp177.js',
'director_movie_bootstrap_cp177.js','native_cast_evidence_cp178.js','director_battlefield_cp178.js',
'director_battlefield_cp179.js','director_guard_reentrancy_cp180.js','director_navigation_cp181.js',
'source_transition_cp181.js','native_strobes_cast_cp182.js','original_stage_cast_cp182.js',
'source_transition_cp182.js','source_battleinit_cp182.js','source_stage_pixels_cp184.js',
'source_stage_compositor_cp184.js','source_transition_cp184.js','director_source_ports_cp176.js',
'source_weapon_init_cp185.js','source_battle_continue_cp186.js','source_event_routing_cp187.js',
'source_grid_return_cp188.js','source_post_battle_tail_cp189.js','source_game_cp190.js','source_encounter_lifecycle_cp191.js']){
 vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
}return ctx.window;}
const w=load();
assert.throws(()=>new w.GundamSourceGameCP191.SourceGame191({}),/EXPLICIT_RESEARCH/);
let draw3=2; const ctrl=new w.GundamSourceGameCP191.SourceGame191({researchCompatibility:true,random7:()=>3,
 random3:()=>draw3,guardDraw:()=>1,fallbackDraw:()=>1});
ctrl.start();
for(const dest of [35,36,37,38]){
 assert.equal(ctrl.state().frame,89);
 assert(ctrl.state().legal.length===0);
 assert.equal(ctrl.select(93).status,'INPUT_DISPATCHED');
 assert(ctrl.state().legal.includes(dest),`Not legal ${dest}`);
 assert.equal(ctrl.move(dest).status,'INPUT_DISPATCHED');
 let ticks=0,r;while(ctrl.boot.grid.motion&&ticks++<130){r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}
 assert(ticks<130,`move ${dest} failed`);
}
assert.equal(ctrl.state().frame,90);
let n=0;while(ctrl.state().frame!==114&&n++<90){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(n<90);
assert.equal(ctrl.weapon('LASER').status,'EXECUTED');
n=0;while(ctrl.state().frame!==130&&n++<40){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(n<40);
assert.equal(ctrl.stance('ATTACK').status,'EXECUTED');
n=0;while(ctrl.state().frame!==149&&n++<60){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(n<60);
assert.equal(ctrl.endFight().status,'EXECUTED');
n=0;while(ctrl.state().frame!==165&&n++<60){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(n<60);
assert.equal(ctrl.tick().status,'GO_APPLIED');assert.equal(ctrl.state().frame,89);
assert.equal(ctrl.bridge.committed,true);
const retreat=ctrl.resumeRetreat();assert.equal(retreat.status,'CP189_ORIGINAL_PLAYER_RETREAT_MOVING');
n=0;while(ctrl.boot.grid.motion&&n++<190){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(n<190);
assert.equal(ctrl.completeRetreat().status,'CP189_SOURCE_PLAYER_RETREAT_COMPLETED');
assert.equal(ctrl.boot.grid.units[93].grid,37);
assert.equal(ctrl.boot.grid.grid[38].occupant,99);
assert.equal(ctrl.bridge.committed,false); assert.equal(ctrl.bridge.opened,false);assert.equal(ctrl.lifecycle.completed.length,1);
const originalPorts=ctrl.runtime.ports.size;
assert.equal(ctrl.lifecycle.completed.length,1);assert.deepEqual(Array.from(ctrl.boot.grid.armor).slice(0,5),[4,4,4,4,4]);


for(let encounter=2;encounter<=3;encounter++){
 draw3=1;
 const r=ctrl.select(93); assert.equal(r.status,'INPUT_DISPATCHED');
 assert(ctrl.state().legal.includes(38));
 assert.equal(ctrl.move(38).status,'INPUT_DISPATCHED');
 let j=0;while(ctrl.boot.grid.motion&&j++<170){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(j<170);
 assert.equal(ctrl.state().frame,90);assert.equal(ctrl.bridge.opened,true);
 j=0;while(ctrl.state().frame!==114&&j++<120){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(j<120);
 assert.equal(ctrl.weapon('LASER').status,'EXECUTED');
 j=0;while(ctrl.state().frame!==149&&j++<120){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(j<120);
 assert.equal(ctrl.endFight().status,'EXECUTED');
 j=0;while(ctrl.state().frame!==165&&j++<110){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(j<110);
 assert.equal(ctrl.tick().status,'GO_APPLIED');
 const retreat=ctrl.resumeRetreat();console.log('source retreat',retreat.status);
 j=0;while(ctrl.boot.grid.motion&&j++<190){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(j<190);
 assert.equal(ctrl.completeRetreat().status,'CP189_SOURCE_PLAYER_RETREAT_COMPLETED');
 assert.equal(ctrl.lifecycle.completed.length,encounter);assert.equal(ctrl.totalOpened,encounter);
 assert.equal(ctrl.runtime.frame,89);assert.equal(ctrl.boot.grid.turn,1);
 assert.equal(ctrl.boot.grid.armor[8],2);
 assert.equal(ctrl.bridge.committed,false);assert.equal(ctrl.bridge.opened,false);
}

const records=ctrl.lifecycle.completed;
assert.equal(records.length,3);
assert.equal(records[0].result.botAfter,2);
assert.equal(records[1].result.winner,'tie');
assert.equal(records[2].result.winner,'tie');
assert.equal(records[1].result.botBefore,2);
assert.equal(records[2].result.botBefore,2);
assert.equal(ctrl.boot.grid.units[93].grid,37);
assert.equal(ctrl.boot.grid.grid[38].occupant,99);
assert.strictEqual(ctrl.field.combatBridge,ctrl.bridge);
assert.strictEqual(ctrl.ports176.bridge,ctrl.bridge);
assert.strictEqual(ctrl.continue186.bridge,ctrl.bridge);
assert.strictEqual(ctrl.lifecycle.game.combat,ctrl.combat);
assert.equal(ctrl.transition.stageCast.captures.length,6);
assert.equal(JSON.stringify(ctrl.transition.stageCast.captures.map(x=>x.slot)),'[1,2,1,2,1,2]');
assert.equal(ctrl.boot.events.filter(x=>x.type==='ORIGINAL_STARTIT_EXECUTED').length,1);
assert.equal(ctrl.runtime.ports.size,originalPorts,'Source handler registry must not grow across encounters');
for(const history of ctrl.lifecycle.completed){
 assert.equal(history.originalBattleTrace.filter(x=>x.action==='GRID_ARMOR_COMMITTED').length,1,'Each combat damage committed exactly once');
 assert.equal(history.originalBattleTrace.filter(x=>x.action==='OPEN_NATIVE_ENCOUNTER').length,1,'Exactly one original collision per encounter');
}
const audit=ctrl.audit();assert.equal(audit.checkpoint,191);
assert.equal(audit.lifecycle.rearms,3);
assert.equal(audit.lifecycle.completed.length,3);
assert.throws(()=>ctrl.lifecycle.rearmAfterVerifiedRetreat(),/EXPLICIT_RESEARCH_RETURN_REQUIRED/);
console.log('PASS CP191: 3 original-source collisions/battles/returns, persistent armor/positions/AI, guarded rearm, Strobes reuse');
