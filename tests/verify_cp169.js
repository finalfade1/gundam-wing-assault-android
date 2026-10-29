/* CP169 source-reuse regression: independent, strict, no browser/Android prerequisite. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const base=path.resolve(__dirname,'../android_studio/app/src/main/assets');
const ctx=vm.createContext({window:{},console});
for(const file of ['data.js','behavior85_data.js','compiled_source_cp167.js','battle85_data.js','battle85.js','combat_rules_cp168.js','original_combat_cp168.js','source_stage_bridge_cp169.js','original_event_binding_cp169.js'])vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),ctx,{filename:file});
const w=ctx.window,score=w.SOURCE_84,Stage=w.GundamStageBridgeCP169.StageProjection169;
const bridge=new Stage(score);
const snapshot=JSON.stringify(score);
const runner=()=>new w.OriginalCombatCP168.OriginalCombat168(w.SOURCE_BATTLE85,w.WING_COMBAT_RULES_CP168,w.SourceBattle85);
let checked=0;function test(desc,fn){try{fn();checked++;}catch(e){throw new Error(desc+': '+e.message,{cause:e});}}
let counts={original_score_frames:Object.keys(score.frames).length,total_saved_layers:Object.values(score.frames).reduce((a,x)=>a+x.length,0),members:Object.keys(score.member_types).length};
test('All 363 source frames',()=>assert.equal(counts.original_score_frames,363));
test('All 4439 saved stage entries',()=>assert.equal(counts.total_saved_layers,4439));
test('Original frame 114 has source LASER, SWORD, GUN',()=>{
 const a=Object.fromEntries(score.frames['114'].filter(x=>[30,31,32].includes(x.slot)).map(x=>[x.slot,score.member_types[x.member].name]));
 assert.deepEqual(JSON.parse(JSON.stringify(a)),{'30':'LASER','31':'SWORD','32':'GUN'});
});
test('laser is ambiguous by Director case-folding across two source members',()=>{
 const x=bridge.resolve('LASER');assert.equal(x.status,'BLOCKED');assert.equal(x.reason,'AMBIGUOUS_CASE_INSENSITIVE_MEMBER_NAME');
 assert.equal(x.candidates.length,2);
});
test('Unique source actor/pilot cast names resolve',()=>{
 assert.equal(bridge.resolve('HEERO').name.toLowerCase(),'heero');
 assert.equal(bridge.resolve('WING GUNDAM big').kind,'bitmap');
});
test('Empty cast member name fails closed',()=>assert.throws(()=>bridge.resolve(''),/non-empty/));
test('Unknown name fails closed',()=>assert.equal(bridge.resolve('FAKE_SPACEMECH').status,'BLOCKED'));
const a=runner(),begin=a.begin({playerSprite:91,botSprite:105});
test('CP168 new result uses original source fields',()=>assert.equal(begin.handler,'BATTLEINIT.new'));
const p=bridge.project(begin,114);
test('Beginning battle produces detached index-correct source mutations',()=>{
 assert.equal(p.status,'BOUNDED_SOURCE_PROJECTION');
 assert(p.applied.some(x=>x.op==='set_sprite_member'&&x.sprite===26));
 assert(p.applied.some(x=>x.op==='set_sprite_member'&&x.sprite===3));
 assert(p.applied.some(x=>x.op==='set_sprite_member'&&x.sprite===4));
 const actor=p.layers.find(x=>x.slot===26);assert.equal(score.member_types[actor.member].name.toLowerCase(),'heero');
});
test('BATTLEINIT text is data-only, NOT an image',()=>{
 assert(p.cast_text_data_only.find(x=>x.member==='PilotName' && x.text==='HEERO' && !x.rendered));
 assert(p.pending.some(x=>x.op==='call'&&x.reason==='DIRECTOR_SEMANTICS_NOT_EXECUTED'));
});
test('No original frame is mutated on projection',()=>assert.equal(JSON.stringify(score),snapshot));
test('Source combat session remains unchanged during projection',()=>{
 const before=JSON.stringify(a.snapshot());bridge.project(begin,114);assert.equal(JSON.stringify(a.snapshot()),before);
});
const weapon=a.selectWeapon('LASER',2),wb=bridge.project(weapon,114);
test('No guessed Laser cast when two source IDs share case-folded name',()=>{
 assert.equal(wb.status,'PARTIAL_PROJECTION_BLOCKED');
 assert.equal(wb.barrier.reason,'AMBIGUOUS_CASE_INSENSITIVE_MEMBER_NAME');
 assert.equal(wb.barrier.member,'LASER');
 assert(wb.applied.some(x=>x.op==='set_cast_text'));
 assert.equal(wb.applied.filter(x=>x.op==='set_sprite_member').length,0);
});
test('Weapon RNG source handler remains functional and immutable during projection',()=>assert.equal(a.session.gBotWeapon,'SWORD'));
test('Synthetic valid stage visibility is projected on cloned data',()=>{
 const rec={handler:'test',stage_effects_NOT_executed:[{op:'set_sprite_visible',sprite:30,value:0}]};
 const res=bridge.project(rec,114);
 assert.equal(res.layers.find(x=>x.slot===30).proposed_visible,0);
 assert.equal(score.frames['114'].find(x=>x.slot===30).proposed_visible,undefined);
});
test('Unknown opcode interrupts projection (no guessed script actions)',()=>{
 const rec={handler:'test',stage_effects_NOT_executed:[{op:'SUPER_FAKE'}, {op:'set_sprite_visible',sprite:30,value:0}]};
 const res=bridge.project(rec,114);assert.equal(res.barrier.reason,'UNKNOWN_OPCODE');assert.equal(res.applied.length,0);
});
test('Navigation is an explicit barrier',()=>{
 const rec={handler:'test',stage_effects_NOT_executed:[{op:'go',target:'winner'}, {op:'set_sprite_visible',sprite:30,value:0}]};
 const res=bridge.project(rec,114);assert.equal(res.barrier.reason,'NAVIGATION_CONTROL_TRANSFER_NOT_EMULATED');assert.equal(res.applied.length,0);
});
test('No out-of-source frame is accepted',()=>assert.throws(()=>bridge.project(begin,364),/invalid native frame/));
test('Invalid target sprite fails closed',()=>{
 const rec={handler:'test',stage_effects_NOT_executed:[{op:'set_sprite_visible',sprite:120,value:1}]};
 assert.equal(bridge.project(rec,114).barrier.reason,'SPRITE_NOT_IN_SAVED_FRAME');
});
test('Invalid binary visibility value fails closed',()=>{
 const rec={handler:'test',stage_effects_NOT_executed:[{op:'set_sprite_visible',sprite:30,value:77}]};
 assert.equal(bridge.project(rec,114).barrier.reason,'INVALID_VISIBILITY_VALUE');
});
test('No runtime pixel equivalence is claimed',()=>{
 assert.equal(p.historical_pixels_verified,false);assert.equal(p.director_stage_mutations_executed,false);
});
test('All new sources parse as valid JavaScript',()=>{
 for(const file of ['source_stage_bridge_cp169.js','source_stage_bridge_cp169_ui.js','original_event_binding_cp169.js','original_combat_cp168_ui.js'])new vm.Script(fs.readFileSync(path.join(base,file),'utf8'));
});
test('CP169 stage bridge scripts loaded after existing CP168 handlers',()=>{
 const html=fs.readFileSync(path.join(base,'index.html'),'utf8');
 assert(html.indexOf('original_combat_cp168_ui.js')<html.indexOf('source_stage_bridge_cp169.js'));
 assert(html.indexOf('source_stage_bridge_cp169.js')<html.indexOf('source_stage_bridge_cp169_ui.js'));
 assert(html.indexOf('original_event_binding_cp169.js')<html.indexOf('source_stage_bridge_cp169_ui.js'));
});
// Existing CP85 authored score bindings are now plugged into CP168; no new
// mouse-hit algorithm, weapon formula, or Lingo clone is added.
const Bound=w.GundamEventBindingCP169.OriginalEventBinding169;
test('Original CP85 script-15 binding is retained at frame 114',()=>{
 const v=new Bound(score,w.SOURCE_BEHAVIORS85,runner()).match(114,30,15);
 assert.equal(v.status,'SOURCE_BINDING_VERIFIED');assert.equal(v.name,'LASER');
 assert.equal(v.script_member,15);assert.equal(v.original_cast_member,94);
});
test('All three source weapon channels resolve in the real authored score',()=>{
 const b=new Bound(score,w.SOURCE_BEHAVIORS85,runner());
 assert.equal(b.match(114,31,15).name,'SWORD');assert.equal(b.match(114,32,15).name,'GUN');
});
test('Expired original weapon script does not get reattached artificially',()=>{
 const b=new Bound(score,w.SOURCE_BEHAVIORS85,runner());
 assert.equal(b.match(149,30,15).status,'BLOCKED');
 assert.equal(b.match(127,30,15).status,'BLOCKED');
});
test('Missing behavior script is blocked even when sprite art is still visible',()=>{
 const b=new Bound(score,w.SOURCE_BEHAVIORS85,runner());
 assert.equal(b.match(149,50,15).status,'BLOCKED');
});
test('CP169 routes native frame 114 weapon binding directly into CP168 recovered handler',()=>{
 const engine=runner();engine.begin({playerSprite:91,botSprite:105});
 const b=new Bound(score,w.SOURCE_BEHAVIORS85,engine);
 const out=b.dispatchWeapon(114,30,2);
 assert.equal(out.status,'SOURCE_BOUND_HANDLER_EXECUTED');
 assert.equal(out.record.handler,'WeaponButtonScript.mouseDown');
 assert.equal(engine.session.gGundamWeapon,'LASER');
 assert.equal(engine.session.gBotWeapon,'SWORD');
 assert.equal(out.game_screen_advanced,false);
});
test('CP169 original score binding routes ATTACK into EXISTING source-damage evaluator',()=>{
 const engine=runner();engine.begin({playerSprite:91,botSprite:105});
 const b=new Bound(score,w.SOURCE_BEHAVIORS85,engine);
 b.dispatchWeapon(114,30,2);engine.attackScriptNew();
 const out=b.dispatchAttack(130,31);
 assert.equal(out.status,'SOURCE_BOUND_HANDLER_EXECUTED');
 assert.equal(out.record.battle.winner,'gundam');
 assert.equal(out.record.battle.original_damage_evaluator,'SourceBattle85.resolve');
 assert.equal(engine.phase,'RESOLVED');
});
test('Frame 149 click remains BLOCKED due to original expired weapon bindings',()=>{
 const engine=runner();engine.begin({playerSprite:91,botSprite:105});
 const b=new Bound(score,w.SOURCE_BEHAVIORS85,engine);
 assert.equal(b.dispatchWeapon(149,30,1).status,'BLOCKED');
 assert.equal(engine.phase,'WEAPON');
});
test('Source event dispatcher must not mutate on unavailable behavior',()=>{
 const engine=runner();engine.begin({playerSprite:91,botSprite:105});
 const b=new Bound(score,w.SOURCE_BEHAVIORS85,engine);const before=JSON.stringify(engine.snapshot());
 assert.equal(b.dispatchAttack(114,31).status,'BLOCKED');
 assert.equal(JSON.stringify(engine.snapshot()),before);
});
test('Original random(3) input constraint is inherited from CP168, not invented',()=>{
 const engine=runner();engine.begin({playerSprite:91,botSprite:105});
 const b=new Bound(score,w.SOURCE_BEHAVIORS85,engine);const before=JSON.stringify(engine.snapshot());
 assert.throws(()=>b.dispatchWeapon(114,30,4),/random\(3\)/);
 assert.equal(JSON.stringify(engine.snapshot()),before);
});
test('Original source binding table is never mutated',()=>{
 assert.equal(new Bound(score,w.SOURCE_BEHAVIORS85,runner()).match(130,32,17).name,'DEFEND');
});
test('Original score unchanged at end of all projection tests',()=>assert.equal(JSON.stringify(score),snapshot));
console.log(JSON.stringify({checkpoint:169,status:'PASS',checks:checked,score:counts,original_actor_script_does_not_execute_director_stage:true,case_fold_collision:'Laser / LASER -- member binding blocked until cast library precedence established'},null,2));
