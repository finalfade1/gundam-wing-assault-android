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
assert.equal(ctrl.lifecycle.completed.length,1);


for(let encounter=2;encounter<=2;encounter++){
 draw3=2;
 const r=ctrl.select(93); assert.equal(r.status,'INPUT_DISPATCHED');
 assert(ctrl.state().legal.includes(38));
 assert.equal(ctrl.move(38).status,'INPUT_DISPATCHED');
 let j=0;while(ctrl.boot.grid.motion&&j++<170){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(j<170);
 assert.equal(ctrl.state().frame,90);
 j=0;while(ctrl.state().frame!==114&&j++<120){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(j<120);
 assert.equal(ctrl.weapon('LASER').status,'EXECUTED');
 j=0;while(ctrl.state().frame!==130&&j++<50){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));} assert(j<50);
 assert.equal(ctrl.stance('ATTACK').status,'EXECUTED');
 j=0;while(ctrl.state().frame!==149&&j++<120){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(j<120);
 assert.equal(ctrl.endFight().status,'EXECUTED');
 j=0;while(ctrl.state().frame!==165&&j++<110){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(j<110);
 assert.equal(ctrl.tick().status,'GO_APPLIED');
 assert.equal(ctrl.bridge.combat.result.botNeutralized,true); assert.equal(ctrl.return189.sourceReturn.retreatRequired,false); assert.equal(ctrl.state().mode,'NO_RETREAT_SOURCE_TAIL');
 const retreat=ctrl.startSourceNoRetreatTail();assert.equal(retreat.status,'CP191_SOURCE_OZMOVE_DISPATCHED');assert.equal(ctrl.boot.grid.turn,-1);
 j=0;while(ctrl.boot.grid.motion&&j++<190){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(j<190);
 assert.equal(ctrl.completeSourceNoRetreatTail().status,'CP191_LETHAL_DEFENDER_SOURCE_RETURN_COMPLETE');
 assert.equal(ctrl.runtime.frame,89);assert.equal(ctrl.boot.grid.turn,1);assert.equal(ctrl.lifecycle.completed.length,encounter);
}

assert.equal(ctrl.boot.grid.units[99].alive,false);
assert.equal(ctrl.boot.grid.armor[8],0);
assert.equal(ctrl.boot.grid.grid[38].occupant,93);
assert.equal(ctrl.boot.grid.units[93].grid,38);
assert.equal(ctrl.field.stage.get(99).visible,0);
assert.equal(ctrl.boot.globals.gArmorList[8],0);
assert.equal(ctrl.lifecycle.completed[1].noRetreatLethal,true);
assert.equal(ctrl.lifecycle.completed[0].noRetreatLethal,false);
assert.equal(ctrl.bridge.opened,false);
assert.equal(ctrl.combat.phase,'IDLE');
assert.equal(ctrl.totalOpened,2);
console.log('PASS CP191: source lethal defender, original no-retreat then Ozmove, dead-unit removal, persistent armored grid');
assert.equal(ctrl.select(93).status,'INPUT_DISPATCHED');
assert(ctrl.state().legal.includes(39));
assert.equal(ctrl.move(39).status,'INPUT_DISPATCHED');
let k=0;while(ctrl.boot.grid.motion&&k++<160){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(k<160);
assert.equal(ctrl.state().frame,90);
assert.equal(ctrl.bridge.baseline.encounter.bot,105);
k=0;while(ctrl.state().frame!==114&&k++<100){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(k<100);
assert.equal(ctrl.weapon('LASER').status,'EXECUTED');
k=0;while(ctrl.state().frame!==130&&k++<70){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(k<70);
assert.equal(ctrl.stance('ATTACK').status,'EXECUTED');
k=0;while(ctrl.state().frame!==149&&k++<70){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(k<70);
assert.equal(ctrl.endFight().status,'EXECUTED');
k=0;while(ctrl.state().frame!==165&&k++<70){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(k<70);
assert.equal(ctrl.tick().status,'GO_APPLIED');
assert.equal(ctrl.return189.sourceReturn.retreatRequired,true);
assert.equal(ctrl.resumeRetreat().status,'CP189_ORIGINAL_PLAYER_RETREAT_MOVING');
k=0;while(ctrl.boot.grid.motion&&k++<210){const r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(k<210);
assert.equal(ctrl.completeRetreat().status,'CP189_SOURCE_PLAYER_RETREAT_COMPLETED');
assert.equal(ctrl.totalOpened,3);assert.equal(ctrl.lifecycle.completed.length,3);
console.log('PASS CP191 3 independent source encounters: real armor loss, neutralization+Ozmove, different enemy battle; one persistent CP86/CP168/170 engine');

assert.equal(ctrl.boot.grid.armor[99-91],0);
assert.equal(ctrl.boot.grid.armor[105-91],3);
assert.equal(ctrl.boot.grid.units[99].alive,false);
assert.equal(ctrl.boot.grid.units[105].alive,true);
assert.equal(ctrl.boot.grid.units[93].grid,38);
assert.equal(ctrl.boot.grid.grid[39].occupant,105);
assert.equal(ctrl.lifecycle.completed[0].encounter.bot,99);
assert.equal(ctrl.lifecycle.completed[1].encounter.bot,99);
assert.equal(ctrl.lifecycle.completed[2].encounter.bot,105);
assert.equal(ctrl.combat.phase,'IDLE');
assert.equal(ctrl.bridge.committed,false);
