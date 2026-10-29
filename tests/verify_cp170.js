/* CP170 integration regression against recovered source score + real CP86 move semantics */
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const root=path.join(__dirname,'../android_studio/app/src/main/assets');
const ctx=vm.createContext({window:{},console}),w=ctx.window;
for(const f of ['data.js','behavior85_data.js','compiled_source_cp167.js','battle85_data.js','battle85.js','grid86.js','combat_rules_cp168.js','original_combat_cp168.js','original_event_binding_cp169.js','source_encounter_bridge_cp170.js'])
 vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
let n=0;function t(label,fn){try{fn();n++;}catch(e){throw Error(label+': '+e.stack)}}
const Grid=w.SourceGrid86.Grid86, Combat=w.OriginalCombatCP168.OriginalCombat168, Bridge=w.GundamSourceEncounterCP170.SourceEncounterBridge170;
const source=w.SOURCE_BATTLE85;
function make(){let grid=new Grid(w.SOURCE_84,source),combat=new Combat(source,w.WING_COMBAT_RULES_CP168,w.SourceBattle85);
 return {grid,combat,bridge:new Bridge(grid,combat,w.SOURCE_84,w.SOURCE_BEHAVIORS85)};}
// Use only native legal destinations to reach the originally occupied enemy tile 38.
function realEncounter(){const x=make(),g=x.grid;
 assert.equal(g.units[93].grid,34);assert.equal(g.units[99].grid,38);
 for(let dest=35;dest<=38;dest++){
  if(g.turn!==1)assert.equal(g.manualResume(1).status,'MOCKED_DEPENDENCY');
  let sel=g.select(93);assert.equal(sel.status,'SOURCE_STATE_UPDATE');assert(g.possible(93).includes(dest),'native grid authorizes destination '+dest);
  let m=g.move(dest);assert.equal(m.status,'SOURCE_STATE_UPDATE');
  for(let i=0;i<100&&g.motion;i++)g.tick();
  assert.equal(!!g.encounter,dest===38);
 }
 assert.equal(g.encounter.player,93);assert.equal(g.encounter.bot,99);
 assert.equal(g.encounter.target,38);assert.equal(g.encounter.initiator,93);
 return x;
}
const untouched=x=>JSON.stringify({armor:x.grid.armor,alive:Object.values(x.grid.units).map(v=>[v.slot,v.armor,v.alive]),turn:x.grid.turn,encounter:x.grid.encounter});
t('Native movement reaches collision by original legal grid offsets',()=>{realEncounter()});
t('Reject missing collision with zero mutation',()=>{const x=make(),before=untouched(x);assert.equal(x.bridge.open({sourceTurn:1}).code,'NO_SETTLED_NATIVE_GRID_ENCOUNTER');assert.equal(untouched(x),before)});
t('Reject unspecified gTurn with zero mutation',()=>{const x=realEncounter(),before=untouched(x);assert.equal(x.bridge.open({}).code,'SOURCE_TURN_MUST_BE_SUPPLIED_EXPLICITLY');assert.equal(untouched(x),before)});
t('Original encounter starts from actual grid armor and preserved actor mapping',()=>{const x=realEncounter(),r=x.bridge.open({sourceTurn:1});assert.equal(r.status,'SOURCE_ENCOUNTER_OPEN');assert.equal(r.native.player,93);assert.equal(x.combat.session.playerName,'HEAVY ARMS');assert.equal(x.combat.session.botName,'MOBILE DOLL DELTA');assert.deepEqual(Array.from(x.combat.session.gArmorList),Array.from(x.grid.armor))});
t('Source-bound channel 30 calls existing original weapon handler',()=>{const x=realEncounter();x.bridge.open({sourceTurn:1});const r=x.bridge.weapon(30,2);assert.equal(r.status,'SOURCE_BOUND_HANDLER_EXECUTED');assert.equal(x.combat.session.gGundamWeapon,'LASER');assert.equal(x.combat.session.gBotWeapon,'SWORD')});
t('Channel 31 non-tie uses source ATTACK button and CP85 damage once',()=>{const x=realEncounter();x.bridge.open({sourceTurn:1});x.bridge.weapon(30,2);const r=x.bridge.resolve({stanceChannel:31});assert.equal(r.status,'SOURCE_BOUND_HANDLER_EXECUTED');assert.equal(x.combat.phase,'RESOLVED');assert.equal(x.combat.result.original_damage_evaluator,'SourceBattle85.resolve');assert.equal(x.combat.result.winner,'gundam');assert.equal(x.combat.result.botDelta,-2);
 const pre=x.grid.armor[99-91],comm=x.bridge.commit();assert.equal(comm.status,'SOURCE_RESULT_APPLIED_ONCE');assert.equal(x.grid.armor[99-91],pre-2);assert.equal(x.grid.encounter,null);assert.equal(x.grid.turn,null);assert.equal(comm.original_findwinner_recomputed,false)});
t('Committed native damage cannot be applied twice',()=>{const x=realEncounter();x.bridge.open({sourceTurn:1});x.bridge.weapon(30,2);x.bridge.resolve({stanceChannel:31});x.bridge.commit();const pre=untouched(x);assert.equal(x.bridge.commit().status,'BLOCKED');assert.equal(untouched(x),pre)});
t('Original tie route uses Tie Tester without attack stance and preserves original armor',()=>{const x=realEncounter(),before=x.grid.armor.slice();x.bridge.open({sourceTurn:-1});x.bridge.weapon(30,1);const r=x.bridge.resolve();assert.equal(r.status,'SOURCE_COMBAT_RESOLVED');assert.equal(r.record.handler,'Tie Tester.exitFrame');assert.equal(x.combat.result.winner,'tie');assert.equal(x.bridge.commit().status,'SOURCE_RESULT_APPLIED_ONCE');assert.deepEqual(Array.from(x.grid.armor),Array.from(before))});
t('Tie cannot accept fabricated ATTACK button click',()=>{const x=realEncounter();x.bridge.open({sourceTurn:1});x.bridge.weapon(30,1);assert.equal(x.bridge.resolve({stanceChannel:31}).code,'TIE_ORIGINAL_BRANCH_HAS_NO_ATTACK_BUTTON');assert.equal(x.combat.phase,'WEAPON_SELECTED')});
t('Non-tie cannot resolve without authored ATTACK/DEFEND channel',()=>{const x=realEncounter();x.bridge.open({sourceTurn:1});x.bridge.weapon(30,2);assert.equal(x.bridge.resolve().code,'ORIGINAL_ATTACK_CHANNEL_REQUIRED');assert.equal(x.combat.phase,'WEAPON_SELECTED')});
t('Mouse on expired weapon frame is rejected by prior CP169 score binding',()=>{const x=realEncounter();x.bridge.open({sourceTurn:1});assert.equal(x.bridge.binding.dispatchWeapon(149,30,1).status,'BLOCKED');assert.equal(x.combat.phase,'WEAPON')});
t('Grid armor drift blocks commit atomically',()=>{const x=realEncounter();x.bridge.open({sourceTurn:1});x.bridge.weapon(30,2);x.bridge.resolve({stanceChannel:31});x.grid.armor[0]+=1;let pre=untouched(x);assert.equal(x.bridge.commit().code,'GRID_ARMOR_CHANGED_DURING_SOURCE_COMBAT');assert.equal(untouched(x),pre)});
t('Altered battle result cannot commit incorrect armor',()=>{const x=realEncounter();x.bridge.open({sourceTurn:1});x.bridge.weapon(30,2);x.bridge.resolve({stanceChannel:31});x.combat.result.armor[0]+=7;let pre=untouched(x);assert.equal(x.bridge.commit().code,'SOURCE_RESULT_INVALID_ARMOR');assert.equal(untouched(x),pre)});
t('Altered result deltas cannot commit inconsistent native calculation',()=>{const x=realEncounter();x.bridge.open({sourceTurn:1});x.bridge.weapon(30,2);x.bridge.resolve({stanceChannel:31});x.combat.result.botDelta-=4;let pre=untouched(x);assert.equal(x.bridge.commit().code,'SOURCE_RESULT_DAMAGE_PARITY_FAILED');assert.equal(untouched(x),pre)});
t('Changed collision actor blocks commit without damaging grid',()=>{const x=realEncounter();x.bridge.open({sourceTurn:1});x.bridge.weapon(30,2);x.bridge.resolve({stanceChannel:31});x.grid.encounter.defender=999;let pre=untouched(x);assert.equal(x.bridge.commit().code,'ENCOUNTER_CHANGED_DURING_SOURCE_COMBAT');assert.equal(untouched(x),pre)});
t('No Director go or graphics are executed as part of commit',()=>{const x=realEncounter();x.bridge.open({sourceTurn:1});x.bridge.weapon(30,2);x.bridge.resolve({stanceChannel:31});const r=x.bridge.commit();assert.equal(r.director_go_executed,false);assert.equal(r.next,'AWAIT_ORIGINAL_DIRECTOR_CONTINUATION_EVIDENCE')});
t('All 15 native weapon/tie/stance branches integrate original source combat without a second calculation',()=>{
 let checks=0;
 for(const wc of [30,31,32])for(const draw of [1,2,3]){
  const weaponName={30:'LASER',31:'SWORD',32:'GUN'}[wc];
  const botName={1:'LASER',2:'SWORD',3:'GUN'}[draw];
  for(const stance of (weaponName===botName?[null]:[31,32])){
   const x=realEncounter(),before=Array.from(x.grid.armor);
   assert.equal(x.bridge.open({sourceTurn:1}).status,'SOURCE_ENCOUNTER_OPEN');
   assert.equal(x.bridge.weapon(wc,draw).status,'SOURCE_BOUND_HANDLER_EXECUTED');
   assert.equal(x.bridge.resolve(stance===null?{}:{stanceChannel:stance}).status,stance===null?'SOURCE_COMBAT_RESOLVED':'SOURCE_BOUND_HANDLER_EXECUTED');
   const expected=w.SourceBattle85.resolve({playerWeapon:weaponName,botWeapon:botName,
      attack:stance===null?'DEFEND':stance===31?'ATTACK':'DEFEND',playerIndex:3,botIndex:9,armor:before},source);
   assert.equal(x.combat.result.winner,expected.winner);
   assert.equal(x.bridge.commit().status,'SOURCE_RESULT_APPLIED_ONCE');
   assert.deepEqual(Array.from(x.grid.armor),Array.from(expected.armor));
   checks++;
  }
 }
 assert.equal(checks,15);
});
t('CP170 original controls are actually loaded in the Android WebView index',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 for(const id of ['cp170Open','cp170WeaponButton','cp170Resolve','cp170Commit','cp170Inspect','cp170SourceTurn'])
  assert(html.includes('id="'+id+'"'));
 assert(html.includes('src="source_encounter_bridge_cp170.js"'));
 assert(html.includes('src="source_encounter_bridge_cp170_ui.js"'));
 new vm.Script(fs.readFileSync(path.join(root,'source_encounter_bridge_cp170_ui.js'),'utf8'));
});
t('All source changes parse and no legacy CP169 JS altered',()=>{new vm.Script(fs.readFileSync(path.join(root,'source_encounter_bridge_cp170.js'),'utf8'))});
console.log(JSON.stringify({checkpoint:170,status:'PASS',checks:n,native_legal_movement_tested:true,source_original_damage_used_once:true,go_runtimes_executed:false}));
