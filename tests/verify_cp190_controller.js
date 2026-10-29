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
'source_grid_return_cp188.js','source_post_battle_tail_cp189.js','source_game_cp190.js']){
 vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
}return ctx.window;}
const w=load();
assert.throws(()=>new w.GundamSourceGameCP190.SourceGame190({}),/EXPLICIT_RESEARCH/);
const ctrl=new w.GundamSourceGameCP190.SourceGame190({researchCompatibility:true,random7:()=>3,
 random3:()=>2,guardDraw:()=>1,fallbackDraw:()=>1});
console.log('constructor works');console.log(ctrl.start());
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
assert.equal(ctrl.bridge.commit().status,'BLOCKED');
console.log('PASS CP190 unified first full battle and return: source event controller; events:',ctrl.events.length);
// A different weapon draw must use the already recovered original tie route,
// not the attack-button continuation from the first fixture.
const tie=new w.GundamSourceGameCP190.SourceGame190({researchCompatibility:true,
 random7:()=>3,random3:()=>1,guardDraw:()=>1,fallbackDraw:()=>1});
tie.start();for(const dest of [35,36,37,38]){
 assert.equal(tie.select(93).status,'INPUT_DISPATCHED');assert.equal(tie.move(dest).status,'INPUT_DISPATCHED');
 let j=0,r;while(tie.boot.grid.motion&&j++<145){r=tie.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(j<145);
}
let guard=0,r;while(tie.state().frame!==114&&guard++<90){r=tie.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}assert(guard<90);
assert.equal(tie.weapon('LASER').status,'EXECUTED');
let route=0;while(!tie.combat.result&&route++<45){r=tie.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}
assert(route<45);assert.equal(tie.combat.phase,'RESOLVED');
console.log('PASS CP190 original tie route: original Tie Tester, no replacement damage calculator, frame',tie.state().frame);
