/* In-memory DOM run of the actual opt-in CP172 UI JS. NOT a native WebView. */
'use strict';const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const base=path.resolve(__dirname,'../android_studio/app/src/main/assets'),ctx=vm.createContext({window:{},console}),w=ctx.window;
for(const f of ['data.js','behavior85_data.js','compiled_source_cp167.js','battle85_data.js','battle85.js','grid86.js',
 'combat_rules_cp168.js','original_combat_cp168.js','original_event_binding_cp169.js','source_encounter_bridge_cp170.js','source_director_scheduler_cp172.js','source_continuation_cp173.js','strategy86_data.js','ai87.js','source_ai_turn_bridge_cp174.js'])vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
const els=new Map();class E{constructor(tag='div',id=''){this.tag=tag;this.id=id;this.children=[];this.listeners={};this.value='';this.checked=false;this.style={};this.textContent='';this.innerHTML='';}
 addEventListener(n,f){(this.listeners[n]??=[]).push(f)}fire(n){for(const f of this.listeners[n]||[])f({preventDefault(){}})}
 append(e){this.children.push(e);for(const [,id] of e.innerHTML.matchAll(/id="([^\"]+)"/g))els.set(id,new E('section',id));}
 appendChild(e){return this.append(e)}
 replaceChildren(){this.children=[];}setAttribute(k,v){this[k]=v}
}
for(const id of ['cp170SourceEncounter','cp170Random'])els.set(id,new E('div',id));els.get('cp170Random').value='2';
w.document={getElementById:id=>els.get(id)||null,createElement:tag=>new E(tag)};w.addEventListener=()=>{};
const grid=new w.SourceGrid86.Grid86(w.SOURCE_84,w.SOURCE_BATTLE85),combat=new w.OriginalCombatCP168.OriginalCombat168(w.SOURCE_BATTLE85,w.WING_COMBAT_RULES_CP168,w.SourceBattle85),bridge=new w.GundamSourceEncounterCP170.SourceEncounterBridge170(grid,combat,w.SOURCE_84,w.SOURCE_BEHAVIORS85);
for(let d=35;d<=38;d++){if(grid.turn!==1)grid.manualResume(1);grid.select(93);grid.move(d);for(let i=0;i<100&&grid.motion;i++)grid.tick();}
assert.equal(bridge.open({sourceTurn:grid.turn}).status,'SOURCE_ENCOUNTER_OPEN');
w.CP170_SOURCE_LAB={getBridge:()=>bridge,getGrid:()=>grid};const bank={enabled:true,clicks:0,sourceCandidate(){this.clicks++;}};w.SourceAudio90_UI={bank};
vm.runInContext(fs.readFileSync(path.join(base,'source_director_scheduler_cp172_ui.js'),'utf8'),ctx,{filename:'source_director_scheduler_cp172_ui.js'});
assert(els.has('cp172Result'));els.get('cp172ResearchAdvance').checked=true;els.get('cp172Attach').fire('click');const s=w.CP172_SOURCE_SCHEDULER.getScheduler();assert(s);assert.equal(s.frame,114);const controls=els.get('cp172Targets');assert.equal(controls.children.length,3);
controls.children[0].fire('click');assert.equal(combat.phase,'WEAPON_SELECTED');assert.equal(bank.clicks,1);assert.equal(s.state,'GO_PENDING');els.get('cp172ToStance').fire('click');assert.equal(s.frame,130);assert.equal(s.state,'STANCE_INPUT');assert.equal(controls.children.length,2);controls.children[0].fire('click');assert.equal(combat.phase,'RESOLVED');assert.equal(bank.clicks,2);els.get('cp172Tick').fire('click');assert.equal(s.frame,131);assert.equal(s.state,'DAMAGE_READY');const before=grid.armor[8];els.get('cp172Commit').fire('click');assert.equal(s.state,'RETURN_RUNTIME_UNVERIFIED');assert.equal(grid.armor[8],before-2);els.get('cp172Commit').fire('click');assert.equal(grid.armor[8],before-2);assert.equal(bank.clicks,2);
els.set('cp172SchedulerLab',els.get('cp170SourceEncounter').children.find(x=>x.id==='cp172SchedulerLab'));
vm.runInContext(fs.readFileSync(path.join(base,'source_continuation_cp173_ui.js'),'utf8'),ctx,{filename:'source_continuation_cp173_ui.js'});
assert(els.has('cp173Output'));els.get('cp173Research').checked=true;els.get('cp173Attach').fire('click');
const k=w.CP173_SOURCE_CONTINUATION.getController();assert(k);assert.equal(k.s,s);assert.equal(k.bridge,bridge);
els.get('cp173Reach').fire('click');assert.equal(s.frame,149);assert.equal(k.phase,'CHOICE_INPUT');
els.get('cp173Checkbox3').fire('click');assert.equal(k.phase,'RETURN_PLAN');
els.get('cp173Plan').fire('click');assert.equal(k.returnPlan.retreat.sprite,93);
els.get('cp173Return').fire('click');assert.equal(k.phase,'RETREAT_MOVING');
els.get('cp173MoveAll').fire('click');assert.equal(k.phase,'AI_OR_VICTORY_RUNTIME_UNVERIFIED');assert.equal(grid.grid[38].occupant,99);
assert.equal(grid.grid[37].occupant,93);assert.equal(bank.clicks,2);
els.set('cp173ContinuationLab',els.get('cp172SchedulerLab').children.find(x=>x.id==='cp173ContinuationLab'));
vm.runInContext(fs.readFileSync(path.join(base,'source_ai_turn_bridge_cp174_ui.js'),'utf8'),ctx,{filename:'source_ai_turn_bridge_cp174_ui.js'});
assert(els.has('cp174Output'));
// UI requires explicit consent; attaching without it is read-only.
els.get('cp174Attach').fire('click');assert.equal(w.CP174_SOURCE_AI_BRIDGE.getController(),null);
els.get('cp174Research').checked=true;els.get('cp174Attach').fire('click');
const aiBridge=w.CP174_SOURCE_AI_BRIDGE.getController();assert(aiBridge);
assert.equal(aiBridge.g,grid);assert.equal(aiBridge.k,k);assert.equal(aiBridge.ai.grid,grid);
els.get('cp174Strategy').value='1';els.get('cp174StrategyApply').fire('click');assert.equal(aiBridge.ai.strategy,1);
els.get('cp174Candidate').fire('click');assert.equal(aiBridge.phase,'AI_CANDIDATE');
els.get('cp174Apply').fire('click');assert.equal(aiBridge.phase,'AI_MOTION');
els.get('cp174All').fire('click');assert.equal(aiBridge.phase,'PLAYER_TURN');
assert.equal(grid.turn,1);assert.equal(grid.units[96].grid,21);assert.equal(bank.clicks,2);
// Disabling consent detaches the research-only instance.
els.get('cp174Research').checked=false;els.get('cp174Research').fire('change');assert.equal(w.CP174_SOURCE_AI_BRIDGE.getController(),null);
console.log(JSON.stringify({checkpoint:174,status:'PASS',actual_cp174_UI_handlers_loaded:true,shared_CP86_CP87_CP173:true,no_duplicate_audio_bank:true,explicit_research_gate:true,real_browser:false}));
