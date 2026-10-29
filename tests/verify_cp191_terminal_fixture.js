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
for(const dest of [35,36,37]){
 assert.equal(ctrl.state().frame,89);
 assert(ctrl.state().legal.length===0);
 assert.equal(ctrl.select(93).status,'INPUT_DISPATCHED');
 assert(ctrl.state().legal.includes(dest),`Not legal ${dest}`);
 assert.equal(ctrl.move(dest).status,'INPUT_DISPATCHED');
 let ticks=0,r;while(ctrl.boot.grid.motion&&ticks++<130){r=ctrl.tick();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}
 assert(ticks<130,`move ${dest} failed`);
}

// CONTROLLED TERMINAL FIXTURE (not a claim about ordinary play): put the
// original grid into a legal near-victory armor state before the last move.
// All remaining player actions, collision, battle and source tail run normally.
const originalGrid=ctrl.boot.grid;
for(let slot=96;slot<=106;slot++){
 const u=originalGrid.units[slot];
 if(slot===99){u.armor=2; originalGrid.armor[u.index-1]=2;ctrl.boot.globals.gArmorList[u.index-1]=2;continue;}
 u.armor=0;u.alive=false;originalGrid.armor[u.index-1]=0;
 ctrl.boot.globals.gArmorList[u.index-1]=0;
 if(originalGrid.grid[u.grid].occupant===slot)originalGrid.grid[u.grid].occupant=null;
 ctrl.field.stage.visible(slot,0,'EXPLICIT_TERMINAL_TEST_FIXTURE');
}
assert.equal(ctrl.select(93).status,'INPUT_DISPATCHED');
assert.equal(ctrl.move(38).status,'INPUT_DISPATCHED');
let finalMove=0;while(ctrl.boot.grid.motion&&finalMove++<160){let a=ctrl.tick();assert.notEqual(a.status,'BLOCKED',JSON.stringify(a));}
assert(finalMove<160);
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
 assert.equal(ctrl.bridge.combat.result.botNeutralized,true); assert.equal(ctrl.return189.sourceReturn.retreatRequired,false); assert.equal(ctrl.state().mode,'NO_RETREAT_SOURCE_TAIL');
const out=ctrl.startSourceNoRetreatTail();
assert.equal(out.status,'CP191_SOURCE_TERMINAL_QUEUED'); assert.equal(out.terminalLabel,'GundamWin');
assert.equal(ctrl.runtime.pendingGo?.to,266);
if(ctrl.runtime.pendingGo){const r=ctrl.tick();assert.equal(r.status,'GO_APPLIED'); assert.equal(ctrl.state().frame,266);assert.equal(ctrl.state().mode,'TERMINAL');}
assert.equal(ctrl.state().terminalSourceLabel,'GundamWin');
assert.equal(ctrl.boot.grid.armor.slice(5).every(v=>v<=0),true);
assert.equal(ctrl.tick().status,'CP191_ORIGINAL_TERMINAL_SOURCE_SCORE_REACHED');
console.log('PASS CP191: controlled fixture (NOT natural full-game completion) reaches original GundamWin label frame 266 via source tail');
