'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assets=path.resolve(__dirname,'../android_studio/app/src/main/assets');
const context=vm.createContext({window:{},console});const w=context.window;
const scripts=['data.js','behavior85_data.js','compiled_source_cp167.js','battle85_data.js','battle85.js','grid86.js','strategy86_data.js','ai87.js','combat_rules_cp168.js','original_combat_cp168.js','original_event_binding_cp169.js','source_encounter_bridge_cp170.js','source_director_scheduler_cp172.js','source_continuation_cp173.js','source_ai_turn_bridge_cp174.js'];
for(const name of scripts)vm.runInContext(fs.readFileSync(path.join(assets,name),'utf8'),context,{filename:name});
const Grid=w.SourceGrid86.Grid86,Combat=w.OriginalCombatCP168.OriginalCombat168,Bridge=w.GundamSourceEncounterCP170.SourceEncounterBridge170,Director=w.GundamDirectorSchedulerCP172.DirectorScoreScheduler172,Continuation=w.GundamSourceContinuationCP173.SourceContinuation173,AI=w.SourceAI87.SourceAI87,Turn=w.GundamSourceAITurnBridgeCP174.SourceAITurnBridge174;
let count=0;function test(name,fn){try{fn();count++}catch(err){throw Error(name+': '+(err.stack||err))}}
function make({research=true}={}){
 const g=new Grid(w.SOURCE_84,w.SOURCE_BATTLE85),c=new Combat(w.SOURCE_BATTLE85,w.WING_COMBAT_RULES_CP168,w.SourceBattle85);
 for(let d=35;d<=38;d++){
  if(g.turn!==1)assert.equal(g.manualResume(1).status,'MOCKED_DEPENDENCY');
  assert.equal(g.select(93).status,'SOURCE_STATE_UPDATE');assert.equal(g.move(d).status,'SOURCE_STATE_UPDATE');
  for(let j=0;g.motion&&j<100;j++)g.tick();
 }
 assert(g.encounter);const b=new Bridge(g,c,w.SOURCE_84,w.SOURCE_BEHAVIORS85);
 assert.equal(b.open({sourceTurn:g.turn}).status,'SOURCE_ENCOUNTER_OPEN');
 const s=new Director(b,w.SOURCE_84,w.SOURCE_BEHAVIORS85,{allowScorePlayback:research});
 const k=new Continuation(s,{researchDispatch:research});
 const ai=new AI(g,w.SOURCE_STRATEGY86);const t=new Turn(k,ai,{researchDispatch:research});
 return {g,c,b,s,k,ai,t};
}
function finished(x){
 assert.equal(x.s.weapon(30,2).status,'SOURCE_WEAPON_DISPATCHED');x.s.tick();
 for(let i=0;x.s.frame<130&&i<20;i++)assert.notEqual(x.s.tick().status,'BLOCKED');
 assert.equal(x.s.attack(31).status,'SOURCE_ATTACK_RESOLVED');x.s.tick();
 assert.equal(x.s.commit().status,'CHECKED_DAMAGE_COMMITTED_RETURN_BLOCKED');
 assert.equal(x.k.researchReachContinueScreen().status,'RESEARCH_NATIVE_SCORE_REACHED');
 assert.equal(x.k.continueChoice(51).status,'RESEARCH_BACK_TO_GRID_REQUESTED');
 assert.equal(x.k.planReturn().status,'SOURCE_BACK_TO_GRID_PLAN_VERIFIED');
 assert.equal(x.k.researchApplyReturn().status,'RESEARCH_NATIVE_RETREAT_STARTED');
 for(let i=0;x.g.motion&&i<100;i++)x.k.tickRetreat();
 assert.equal(x.k.phase,'AI_OR_VICTORY_RUNTIME_UNVERIFIED');assert.equal(x.g.turn,-1);
}
function state(x){return JSON.stringify({grid:x.g.snapshot(),ai:x.ai.snapshot(),combat:x.c.snapshot()});}
test('Cannot attach AI to a different grid or substitute an AI implementation',()=>{
 const x=make(),y=make();assert.throws(()=>new Turn(x.k,new AI(y.g,w.SOURCE_STRATEGY86)),/ONE CP86 grid/);
 assert.throws(()=>new Turn(x.k,{grid:x.g,choose:()=>null}),/SourceAI87/);
});
test('Preserves source Lingo 38 scripts and static source AI references',()=>{
 const script=fs.readFileSync(path.resolve(__dirname,'../original_lingo/Scripts/MovieScript 1 - Start Script.ls'),'utf8');
 assert(script.includes('on Ozmove me'));assert(script.includes('if GuardStation() <> 0 then'));
 assert(script.includes('gStratCycle = gStratCycle + 1'));assert(script.includes('sendSprite(Bot, #startmoving, dest)'));
 const bot=fs.readFileSync(path.resolve(__dirname,'../original_lingo/Scripts/BehaviorScript 3 - BotScript.ls'),'utf8');
 assert(bot.includes('gTurn = 1'));assert(bot.includes('Checkforbattle()'));
 const gun=fs.readFileSync(path.resolve(__dirname,'../original_lingo/Scripts/BehaviorScript 2 - GundamScript.ls'),'utf8');
 assert(gun.includes('gTurn = -1'));assert(gun.includes('Ozmove()'));
});
test('No AI before source damage/return; blocked request does not mutate source model',()=>{
 const x=make();const pre=state(x);assert.equal(x.t.attachStrategy(1).code,'SOURCE_CHECKBOX3_AND_RETURN_REQUIRED');assert.equal(state(x),pre);
});
test('AI is never auto-initialized from a guessed random draw',()=>{
 const x=make();finished(x);const pre=state(x);
 assert.equal(x.t.next().code,'SOURCE_STARTIT_STRATEGY_INPUT_REQUIRED');assert.equal(x.t.attachStrategy(null).code,'EXPLICIT_STARTIT_RANDOM_7_REQUIRED');assert.equal(state(x),pre);
});
test('Previously audited SourceAI87 strategy and original gStratCycle restored (no duplicate engine)',()=>{
 const x=make();finished(x);const r=x.t.attachStrategy(1);
 assert.equal(r.status,'RESEARCH_ORIGINAL_AI_STRATEGY_RESTORED');assert.equal(x.t.ai,x.ai);assert.equal(x.t.g,x.g);
 assert.equal(x.ai.cycle,x.c.session.gStratCycle);assert.equal(x.t.attachStrategy(2).code,'ORIGINAL_AI_ALREADY_INITIALIZED');
});
test('Explicit post-battle AI candidate is dispatched through CP87 into real CP86 MOVEIT, no extra armor',()=>{
 const x=make();finished(x);x.t.attachStrategy(1);const before=JSON.stringify(x.g.armor);
 const proposal=x.t.next();assert.equal(proposal.status,'SOURCE_AI_CANDIDATE');assert.equal(proposal.candidate.actor,96);assert.equal(proposal.candidate.dest,21);
 assert.equal(x.t.apply().status,'RESEARCH_SOURCE_BOT_MOVE_STARTED');assert.equal(x.t.apply().code,'SOURCE_MOVEIT_OR_ENCOUNTER_STILL_PENDING');
 let result;for(let i=0;i<100;i++){result=x.t.tick();if(result.status!=='SOURCE_AI_MOVEIT_STEP')break;}
 assert.equal(result.status,'RESEARCH_SOURCE_PLAYER_TURN_READY');assert.equal(x.g.turn,1);assert.equal(x.t.phase,'PLAYER_TURN');
 assert.equal(x.g.units[96].grid,21);assert.equal(JSON.stringify(x.g.armor),before);assert.equal(x.t.apply().code,'SOURCE_AI_CANDIDATE_REQUIRED');
});
test('CP174 is fail-closed unless caller authorizes unverified Director scheduler',()=>{
 const x=make({research:false});const before=state(x);assert.equal(x.t.attachStrategy(1).code,'NATIVE_DIRECTOR_DISPATCH_NOT_VERIFIED_OPT_IN_REQUIRED');assert.equal(state(x),before);
});
test('Source AI candidate must be identical to CP87 before any movement mutation',()=>{
 const x=make();finished(x);x.t.attachStrategy(1);assert.equal(x.t.next().status,'SOURCE_AI_CANDIDATE');
 x.t.pending.dest=999;const stateBefore=JSON.stringify(x.g.units);
 assert.equal(x.t.apply().code,'AI_CANDIDATE_CHANGED');assert.equal(JSON.stringify(x.g.units),stateBefore);
});
test('Native fallback draw unanswered rolls back SourceAI87 gStratCycle (non-mutating blocked call)',()=>{
 const x=make();finished(x);x.t.attachStrategy(1);
 x.ai.cycle=x.ai.tables['1'].length;
 // Deliberately align recovered source gStratCycle for the scenario.
 x.c.session.gStratCycle=x.ai.cycle;
 const before=state(x),r=x.t.next();
 assert.equal(r.code,'RANDOM_FALLBACK_CHOICE_REQUIRED');assert.equal(state(x),before);
});
test('End-of-combat source victory suppresses new AI dispatch',()=>{
 const x=make();finished(x);x.k.returnPlan.victory=['GundamWin'];
 assert.equal(x.t.attachStrategy(1).code,'ORIGINAL_VICTORY_GO_REQUIRES_DIRECTOR');
});
test('Tampering with armor or original retreat blocks AI with no new damage',()=>{
 const x=make();finished(x);x.g.armor[0]++;assert.equal(x.t.attachStrategy(1).code,'POST_BATTLE_ARMOR_DRIFT');
});
test('All original 7 source strategy tables remain selectable with correct first pair',()=>{
 for(let n=1;n<=7;n++){const x=make();finished(x);assert.equal(x.t.attachStrategy(n).strategy,n);const r=x.t.next();
  assert(['SOURCE_AI_CANDIDATE','BLOCKED','SOURCE_AI_NAVIGATION_UNVERIFIED'].includes(r.status));
  if(r.status==='SOURCE_AI_CANDIDATE')assert.deepEqual([r.candidate.actor,r.candidate.dest],Array.from(x.ai.tables[String(n)][0]));
 }
});
test('Bot-initiated encounter settles into real player turn without inventing another AI move',()=>{
 const g=new Grid(w.SOURCE_84,w.SOURCE_BATTLE85),c=new Combat(w.SOURCE_BATTLE85,w.WING_COMBAT_RULES_CP168,w.SourceBattle85);
 g.manualResume(-1);assert.equal(g.moveBotManual(96,14).status,'SOURCE_STATE_UPDATE');while(g.motion)g.tick();
 assert.equal(g.encounter.initiator,96);assert.equal(g.turn,1);
 const b=new Bridge(g,c,w.SOURCE_84,w.SOURCE_BEHAVIORS85);assert.equal(b.open({sourceTurn:g.turn,gStratCycle:1}).status,'SOURCE_ENCOUNTER_OPEN');
 const s=new Director(b,w.SOURCE_84,w.SOURCE_BEHAVIORS85,{allowScorePlayback:true});
 const k=new Continuation(s,{researchDispatch:true});
 s.weapon(30,2);s.tick();while(s.frame<130)s.tick();s.attack(31);s.tick();s.commit();
 k.researchReachContinueScreen();k.continueChoice(51);k.planReturn();k.researchApplyReturn();while(g.motion)k.tickRetreat();
 assert.equal(g.turn,1);assert.equal(c.session.gStratCycle,0);
 const ai=new AI(g,w.SOURCE_STRATEGY86),t=new Turn(k,ai,{researchDispatch:true});
 assert.equal(t.attachStrategy(1).status,'RESEARCH_ORIGINAL_AI_STRATEGY_RESTORED');
 assert.equal(t.next().status,'SOURCE_PLAYER_TURN_READY');assert.equal(ai.pending,null);
});
test('Native Lingo strategy state drift is rejected instead of silently resynchronizing',()=>{
 const x=make();finished(x);x.c.session.gStratCycle=13;
 assert.equal(x.t.attachStrategy(2).code,'ORIGINAL_GSTRATCYCLE_INVALID_OR_DRIFT');
 assert.equal(x.ai.strategy,null);
});
test('Original bot move completion cannot trigger another AI turn using stale prior combat',()=>{
 const x=make();finished(x);x.t.attachStrategy(1);x.t.next();x.t.apply();while(x.g.motion)x.t.tick();
 assert.equal(x.t.next().status,'SOURCE_PLAYER_TURN_READY');
 // CP174 leaves subsequent player actions to the actual source grid and new event context.
 assert.equal(x.t.next().status,'SOURCE_PLAYER_TURN_READY');
 assert.equal(x.t.nextEncounterContext().code,'NO_SETTLED_NEW_ORIGINAL_COLLISION');
});
test('Original strategy pair can provoke a second collision; never reuse old CP170 combat instance',()=>{
 const x=make();finished(x);
 // Controlled source-state fixture: this original gStratCycle value would mean
 // eight prior strategy pairs were dispatched before this particular battle.
 x.c.session.gStratCycle=8;x.k.returnPlan.strategyCycle=8;
 const r=x.t.attachStrategy(1);assert.equal(r.status,'RESEARCH_ORIGINAL_AI_STRATEGY_RESTORED');
 const planned=x.t.next();assert.equal(planned.status,'SOURCE_AI_CANDIDATE');
 assert.equal(planned.candidate.actor,99);assert.equal(planned.candidate.dest,37);
 assert.equal(x.t.apply().status,'RESEARCH_SOURCE_BOT_MOVE_STARTED');
 let end;for(let i=0;i<100;i++){end=x.t.tick();if(end.status!=='SOURCE_AI_MOVEIT_STEP')break;}
 assert.equal(end.status,'SOURCE_ENCOUNTER_REQUIRES_NEW_CP170_BRIDGE');
 assert.equal(x.g.encounter.initiator,99);assert.equal(x.g.encounter.player,93);
 const next=x.t.nextEncounterContext();assert.equal(next.status,'SOURCE_NEXT_ENCOUNTER_CONTEXT_READY');
 assert.equal(next.gStratCycle,9);assert.equal(next.sourceTurn,1);
 assert.equal(next.old_combat_reuse_forbidden,true);
 assert.equal(x.b.committed,true);
});
test('Android entry point loads original CP87 AI and only one CP174 module',()=>{
 const html=fs.readFileSync(path.join(assets,'index.html'),'utf8');
 assert(html.indexOf('src="ai87.js"')<html.indexOf('src="source_ai_turn_bridge_cp174.js"'));
 for(const name of ['source_ai_turn_bridge_cp174.js','source_ai_turn_bridge_cp174_ui.js'])assert.equal(html.split('src="'+name+'"').length-1,1);
 new vm.Script(fs.readFileSync(path.join(assets,'source_ai_turn_bridge_cp174_ui.js'),'utf8'));
});
console.log(JSON.stringify({checkpoint:174,status:'PASS',groups:count,original_AI_reused:true,
 original_Director_scheduler_verified:false,original_rng_seed_verified:false,physical_android_tested:false}));
