'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('node:vm');
const source=path.resolve(__dirname,'../android_studio/app/src/main/assets'),ctx=vm.createContext({window:{},console}),w=ctx.window;
const names=['data.js','behavior85_data.js','compiled_source_cp167.js','battle85_data.js','battle85.js','grid86.js','combat_rules_cp168.js','original_combat_cp168.js','original_event_binding_cp169.js','source_encounter_bridge_cp170.js','source_director_scheduler_cp172.js','source_continuation_cp173.js'];
for(const name of names)vm.runInContext(fs.readFileSync(path.join(source,name),'utf8'),ctx,{filename:name});
const Grid=w.SourceGrid86.Grid86,Combat=w.OriginalCombatCP168.OriginalCombat168,
 Bridge=w.GundamSourceEncounterCP170.SourceEncounterBridge170,Director=w.GundamDirectorSchedulerCP172.DirectorScoreScheduler172,
 Continuation=w.GundamSourceContinuationCP173.SourceContinuation173;
let cases=0;const test=(name,fn)=>{try{fn();cases++}catch(e){console.error('FAILED',name);throw e}};
function opened({allow=true,research=true}={}){
 const g=new Grid(w.SOURCE_84,w.SOURCE_BATTLE85),c=new Combat(w.SOURCE_BATTLE85,w.WING_COMBAT_RULES_CP168,w.SourceBattle85);
 for(let d=35;d<=38;d++){
  if(g.turn!==1)assert.equal(g.manualResume(1).status,'MOCKED_DEPENDENCY');
  assert.equal(g.select(93).status,'SOURCE_STATE_UPDATE');assert(g.possible(93).includes(d));
  assert.equal(g.move(d).status,'SOURCE_STATE_UPDATE');for(let j=0;g.motion&&j<100;j++)g.tick();
 }
 const b=new Bridge(g,c,w.SOURCE_84,w.SOURCE_BEHAVIORS85);assert.equal(b.open({sourceTurn:g.turn}).status,'SOURCE_ENCOUNTER_OPEN');
 const s=new Director(b,w.SOURCE_84,w.SOURCE_BEHAVIORS85,{allowScorePlayback:allow}), k=new Continuation(s,{researchDispatch:research});
 return {g,c,b,s,k};
}
function reach130(x,channel=30,rng=2){assert.equal(x.s.weapon(channel,rng).status,'SOURCE_WEAPON_DISPATCHED');
 assert.equal(x.s.tick().frame,115);let budget=20;while(x.s.frame<130&&budget--){const r=x.s.tick();assert.notEqual(r.status,'BLOCKED')}
 assert.equal(x.s.frame,130);
}
function finish(x,{weapon=30,rng=2,stance=31}={}){reach130(x,weapon,rng);assert.equal(x.s.attack(stance).status,'SOURCE_ATTACK_RESOLVED');
 assert.equal(x.s.tick().frame,131);assert.equal(x.s.commit().status,'CHECKED_DAMAGE_COMMITTED_RETURN_BLOCKED');}
function before(x){return JSON.stringify({grid:x.g.snapshot(),combat:x.c.snapshot(),s:x.s.inspect(),k:x.k.inspect()})}
test('CP173 uses the CP172 original encounter and inherited native grid, no new engine',()=>{const x=opened();assert.equal(x.k.grid,x.g);assert.equal(x.k.bridge,x.b);assert.equal(x.k.s,x.s)});
test('No continuation until original FindWinner damage committed',()=>{const x=opened(),pre=before(x);assert.equal(x.k.researchReachContinueScreen().code,'CHECKED_DAMAGE_COMMIT_AND_GO_REQUIRED');assert.equal(before(x),pre)});
test('Native script19 checkbox members must match original score frame149',()=>{const x=opened();for(const [slot,name] of [[50,'Checkbox2'],[51,'Checkbox3']])assert.equal(x.b.binding.match(149,slot,19).name,name)});
test('Strict research switch never resumes the original game automatically',()=>{const x=opened({research:false});finish(x);const pre=before(x);assert.equal(x.k.researchReachContinueScreen().code,'NATIVE_RESULT_FRAME_TIMING_UNVERIFIED');assert.equal(before(x),pre)});
test('Original score 131..149 research advancement is logged as NOT native frame playback',()=>{const x=opened();finish(x);const r=x.k.researchReachContinueScreen();assert.equal(r.status,'RESEARCH_NATIVE_SCORE_REACHED');assert.equal(r.skipped_unverified_callbacks,18);assert.equal(x.s.frame,149);assert.equal(x.s.active.get(51).script,19)});
test('Original score re-entry is rejected; no duplicate frame navigation',()=>{const x=opened();finish(x);x.k.researchReachContinueScreen();assert.equal(x.k.researchReachContinueScreen().code,'CHECKED_DAMAGE_COMMIT_AND_GO_REQUIRED')});
test('Research end fight Checkbox3 applies the source gTurn flip exactly once',()=>{const x=opened();finish(x);x.k.researchReachContinueScreen();const initial=x.c.session.gTurn;assert.equal(x.k.continueChoice(51).status,'RESEARCH_BACK_TO_GRID_REQUESTED');assert.equal(x.c.session.gTurn,-initial);assert.equal(x.k.continueChoice(51).code,'ORIGINAL_CONTINUE_NOT_ACTIVE')});
test('The other native Checkbox2 branch is preserved, never misreported as GridPlay',()=>{const x=opened();finish(x);x.k.researchReachContinueScreen();assert.equal(x.k.continueChoice(50).status,'RESEARCH_RESTART_WEAPON_REQUESTED');assert.equal(x.k.planReturn().code,'END_FIGHT_CHECKBOX3_REQUIRED')});
test('Original back-to-grid plan includes go GridPlay and appropriate source retreat',()=>{const x=opened();finish(x);x.k.researchReachContinueScreen();x.k.continueChoice(51);const r=x.k.planReturn();assert.equal(r.status,'SOURCE_BACK_TO_GRID_PLAN_VERIFIED');assert.equal(r.plan.goLabel,'GridPlay');assert.equal(r.plan.retreat.sprite,93);assert.equal(r.plan.retreat.to,37);});
test('No invented Director go return without explicitly opted-in research mode',()=>{const x=opened();finish(x);x.k.researchReachContinueScreen();x.k.continueChoice(51);x.k.planReturn();x.k.researchDispatch=false;assert.equal(x.k.researchApplyReturn().code,'DIRECTOR_GO_RESUMPTION_NOT_VERIFIED')});
test('Real Grid86 native startSourceRetreat connects source post-battle to CP86 grid',()=>{const x=opened();finish(x);x.k.researchReachContinueScreen();x.k.continueChoice(51);x.k.planReturn();
 const r=x.k.researchApplyReturn();assert.equal(r.status,'RESEARCH_NATIVE_RETREAT_STARTED');assert.equal(x.g.motion.slot,93);let counter=100;while(x.g.motion&&counter--)x.k.tickRetreat();assert(counter>0);assert.equal(x.k.phase,'AI_OR_VICTORY_RUNTIME_UNVERIFIED');assert.equal(x.g.grid[38].occupant,99);assert.equal(x.g.grid[37].occupant,93);assert.equal(x.g.units[93].grid,37);assert.equal(x.g.units[99].grid,38);assert.equal(x.g.turn,-1);assert.equal(x.k.researchApplyReturn().code,'RETURN_PLAN_REQUIRED_ONCE');});
test('Original armors unchanged during research return; no second damage application',()=>{const x=opened();finish(x);const armor=JSON.stringify(x.g.armor);x.k.researchReachContinueScreen();x.k.continueChoice(51);x.k.planReturn();x.k.researchApplyReturn();while(x.g.motion)x.k.tickRetreat();assert.equal(JSON.stringify(x.g.armor),armor);assert.equal(x.b.commit().status,'BLOCKED');});
test('Native source score and original Lingo scripts have not been modified by event operations',()=>{const x=opened(),score=JSON.stringify(w.SOURCE_84.frames['149']),binding=JSON.stringify(w.SOURCE_BEHAVIORS85.bindings['149']);finish(x);x.k.researchReachContinueScreen();x.k.continueChoice(51);x.k.planReturn();assert.equal(JSON.stringify(w.SOURCE_84.frames['149']),score);assert.equal(JSON.stringify(w.SOURCE_BEHAVIORS85.bindings['149']),binding)});
test('Tampered source grid index fails BEFORE mutating to research return',()=>{const x=opened();finish(x);x.k.researchReachContinueScreen();x.k.continueChoice(51);x.g.grid[37].occupant=100;assert.equal(x.k.planReturn().code,'NATIVE_COLLISION_INDEX_DRIFT');assert.equal(x.g.turn,null)});
test('Original Tie Tester handler route uses a SINGLE original go winner (CP168 audit fix)',()=>{const x=opened(),c=x.c;x.s.weapon(30,1);x.s.tick();while(x.s.frame<117)x.s.tick();const r=x.k.researchTieExitFrame();assert.equal(r.status,'RESEARCH_TIE_RESULT_QUEUED');assert.equal(c.result.winner,'tie');const ops=c.trace.at(-1).stage_effects_NOT_executed.filter(v=>v.op==='go');assert.equal(ops.length,1);assert.equal(ops[0].target,'winner');assert.equal(x.s.tick().frame,146);assert.equal(x.s.commit().status,'CHECKED_DAMAGE_COMMITTED_RETURN_BLOCKED');assert.equal(x.k.researchReachContinueScreen().status,'RESEARCH_NATIVE_SCORE_REACHED')});
test('Tie never executes without explicit dispatch authorization',()=>{const x=opened({research:false});x.s.weapon(30,1);x.s.tick();assert.equal(x.k.researchTieExitFrame().code,'TIE_EXITFRAME_NATIVE_DISPATCH_UNPROVEN');assert.equal(x.c.phase,'WEAPON_SELECTED')});
test('False tie condition rejected before calculation',()=>{const x=opened();x.s.weapon(30,2);x.s.tick();assert.equal(x.k.researchTieExitFrame().code,'SOURCE_TIE_CONDITION_FALSE');assert.equal(x.c.phase,'WEAPON_SELECTED')});
test('Core CP172 source API still exists untouched alongside CP173 research layer',()=>{assert.equal(typeof w.GundamDirectorSchedulerCP172.DirectorScoreScheduler172,'function');assert.equal(typeof w.GundamSourceContinuationCP173.SourceContinuation173,'function')});
test('Every original non-tie weapon/stance route can return without armor duplication or a fabricated AI move',()=>{
 let n=0;for(const weapon of [30,31,32])for(const rng of [1,2,3])for(const stance of [31,32]){
  const x=opened();const selected=['LASER','SWORD','GUN'][weapon-30],opp=['LASER','SWORD','GUN'][rng-1];
  if(selected===opp)continue;
  finish(x,{weapon,rng,stance});const pre=JSON.stringify(x.g.armor);
  x.k.researchReachContinueScreen();assert.equal(x.k.continueChoice(51).status,'RESEARCH_BACK_TO_GRID_REQUESTED');
  assert.equal(x.k.planReturn().status,'SOURCE_BACK_TO_GRID_PLAN_VERIFIED');
  assert.equal(x.k.researchApplyReturn().status,'RESEARCH_NATIVE_RETREAT_STARTED');
  let limit=100;while(x.g.motion&&limit--)x.k.tickRetreat();assert(limit>0);
  assert.equal(x.g.grid[37].occupant,93);assert.equal(x.g.grid[38].occupant,99);
  assert.equal(JSON.stringify(x.g.armor),pre);n++;
 }assert.equal(n,12);
});
test('Original bot-initiated collision and retreat uses source bot direction and decrements gStratCycle',()=>{
 const g=new Grid(w.SOURCE_84,w.SOURCE_BATTLE85),c=new Combat(w.SOURCE_BATTLE85,w.WING_COMBAT_RULES_CP168,w.SourceBattle85);
 g.manualResume(-1);assert.equal(g.moveBotManual(96,14).status,'SOURCE_STATE_UPDATE');while(g.motion)g.tick();
 assert.equal(g.encounter.initiator,96);assert.equal(g.turn,1);
 const b=new Bridge(g,c,w.SOURCE_84,w.SOURCE_BEHAVIORS85);assert.equal(b.open({sourceTurn:g.turn,gStratCycle:1}).status,'SOURCE_ENCOUNTER_OPEN');
 const s=new Director(b,w.SOURCE_84,w.SOURCE_BEHAVIORS85,{allowScorePlayback:true}),k=new Continuation(s,{researchDispatch:true});
 s.weapon(30,2);s.tick();while(s.frame<130)s.tick();s.attack(31);s.tick();s.commit();
 k.researchReachContinueScreen();assert.equal(k.continueChoice(51).status,'RESEARCH_BACK_TO_GRID_REQUESTED');
 assert.equal(c.session.gStratCycle,0);assert.equal(c.session.gTurn,-1);
 assert.equal(k.planReturn().status,'SOURCE_BACK_TO_GRID_PLAN_VERIFIED');
 assert.equal(k.researchApplyReturn().status,'RESEARCH_NATIVE_RETREAT_STARTED');while(g.motion)k.tickRetreat();
 assert.equal(g.units[96].grid,11);assert.equal(g.units[91].grid,14);assert.equal(g.grid[11].occupant,96);assert.equal(g.grid[14].occupant,91);
 assert.equal(g.turn,1);
});
test('Lethal damage results in NO invented retreat of a living winner',()=>{
 const g=new Grid(w.SOURCE_84,w.SOURCE_BATTLE85),c=new Combat(w.SOURCE_BATTLE85,w.WING_COMBAT_RULES_CP168,w.SourceBattle85);
 g.armor[8]=1;g.units[99].armor=1;
 for(let d=35;d<=38;d++){if(g.turn!==1)g.manualResume(1);g.select(93);g.move(d);while(g.motion)g.tick();}
 const b=new Bridge(g,c,w.SOURCE_84,w.SOURCE_BEHAVIORS85);b.open({sourceTurn:g.turn});
 const s=new Director(b,w.SOURCE_84,w.SOURCE_BEHAVIORS85,{allowScorePlayback:true}),k=new Continuation(s,{researchDispatch:true});
 s.weapon(30,2);s.tick();while(s.frame<130)s.tick();s.attack(31);s.tick();s.commit();
 assert.equal(g.units[99].alive,false);k.researchReachContinueScreen();k.continueChoice(51);
 const p=k.planReturn();assert.equal(p.status,'SOURCE_BACK_TO_GRID_PLAN_VERIFIED');assert.equal(p.plan.retreat,null);
 assert.equal(k.researchApplyReturn().status,'RESEARCH_GRID_RETURN_APPLIED');assert.equal(g.grid[38].occupant,93);
 assert.equal(g.units[93].grid,38);assert.equal(k.phase,'AI_OR_VICTORY_RUNTIME_UNVERIFIED');
});
test('Source turn differing from CP86 collision is rejected, no silent state repair',()=>{
 const g=new Grid(w.SOURCE_84,w.SOURCE_BATTLE85),c=new Combat(w.SOURCE_BATTLE85,w.WING_COMBAT_RULES_CP168,w.SourceBattle85);
 for(let d=35;d<=38;d++){if(g.turn!==1)g.manualResume(1);g.select(93);g.move(d);while(g.motion)g.tick();}
 assert.equal(g.turn,-1);const b=new Bridge(g,c,w.SOURCE_84,w.SOURCE_BEHAVIORS85);b.open({sourceTurn:1});
 const s=new Director(b,w.SOURCE_84,w.SOURCE_BEHAVIORS85,{allowScorePlayback:true});
 assert.throws(()=>new Continuation(s,{researchDispatch:true}),/injected gTurn/);
});
console.log(JSON.stringify({checkpoint:173,status:'PASS',cases,core_engine_reused:true,source_score_not_native_runtime:true,AI_next_turn_NOT_verified:true}));
