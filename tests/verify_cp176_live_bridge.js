'use strict';
/* CP176 independent tests use the REAL original score, original grid MOVEIT,
 * native collision, existing CP85 damage engine, and CP170 bridge. The only
 * test doubles are Director's NOT YET PORTED movie bootstrap callbacks, and
 * explicitly supplied random(3) values. No APK/Adobe playback claimed. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const p=path.resolve(__dirname,'../android_studio/app/src/main/assets');
const w={};const c=vm.createContext({window:w,console});
for(const f of ['data.js','behavior85_data.js','compiled_source_cp167.js','battle85_data.js','battle85.js','grid86.js',
 'combat_rules_cp168.js','original_combat_cp168.js','original_event_binding_cp169.js','source_encounter_bridge_cp170.js',
 'source_handler_catalog_cp175.js','source_score_actions_cp175.js','director7_event_runtime_cp175.js',
 'source_frame_handlers_cp175.js','director_source_ports_cp176.js'])
 vm.runInContext(fs.readFileSync(path.join(p,f),'utf8'),c,{filename:f});
const Score=w.SOURCE_84,Bind=w.SOURCE_BEHAVIORS85,Cat=w.GundamDirector7SourceCatalogCP175;
const R=w.GundamDirector7RuntimeCP175.Director7EventRuntime175;
const Adapter=w.GundamDirectorSourcePortsCP176.OriginalHandlerBridge176;
const Grid=w.SourceGrid86.Grid86,Combat=w.OriginalCombatCP168.OriginalCombat168,Bridge=w.GundamSourceEncounterCP170.SourceEncounterBridge170;
let checks=0;function t(label,fn){try{fn();checks++;console.log('PASS '+label);}catch(e){throw new Error(label+': '+e.stack)}}
function nativeEncounter(){
 const g=new Grid(Score,w.SOURCE_BATTLE85),combat=new Combat(w.SOURCE_BATTLE85,w.WING_COMBAT_RULES_CP168,w.SourceBattle85);
 for(let dest=35;dest<=38;dest++){
  if(g.turn!==1)assert.equal(g.manualResume(1).status,'MOCKED_DEPENDENCY');
  assert.equal(g.select(93).status,'SOURCE_STATE_UPDATE');
  assert.equal(g.move(dest).status,'SOURCE_STATE_UPDATE');
  for(let i=0;i<100&&g.motion;i++)g.tick();
 }
 assert.equal(g.encounter.player,93);assert.equal(g.encounter.bot,99);
 const bridge=new Bridge(g,combat,Score,Bind);
 assert.equal(bridge.open({sourceTurn:g.turn}).status,'SOURCE_ENCOUNTER_OPEN');
 return {g,bridge,combat};
}
function isolatedRuntime(frame,bridge){
 const subset={bindings:{},labels:Bind.labels};
 const wanted=frame===114?15:frame===130?17:null;
 for(let i=1;i<=363;i++)subset.bindings[String(i)]=(Bind.bindings[String(i)]||[]).filter(b=>(i===114||frame!==114)&&b.script_member===wanted&& (wanted===15?[30,31,32]:[31,32]).includes(b.slot));
 const r=new R({score:Score,bindings:subset,catalog:Cat,startFrame:frame,scoreActions:w.GundamCP175OriginalScoreActions});
 // Test bootstrap only: these two stubs cannot certify original movie startup!
 r.register('MovieScript',1,'prepareMovie',()=>{});
 r.register('MovieScript',1,'startMovie',()=>{});
 const adapter=new Adapter(r,bridge).register();
 w.GundamDirector7RecoveredFramePortsCP175.registerVerifiedSourceFrameHandlers175(r);
 return {r,adapter};
}
t('Previous original 38 scripts, 118 handlers, native score frames retained',()=>{
 assert.equal(Cat.scripts.length,38);assert.equal(Cat.handler_count,118);assert.equal(Object.keys(Score.frames).length,363);
 assert.equal(Bind.labels.weaponselect,114);
});
t('Original CP86 legal movement makes actual collision then CP170 opens',()=>{
 const x=nativeEncounter();assert.equal(x.combat.session.playerName,'HEAVY ARMS');assert.equal(x.combat.session.botName,'MOBILE DOLL DELTA');
});
t('Original frame114 initialization creates original 3 weapon behaviors',()=>{
 const x=nativeEncounter(),{r,a}=(()=>{const k=isolatedRuntime(114,x.bridge);return {r:k.r,a:k.adapter}})();
 const rr=r.start();if(rr.status!=='STARTED')console.log('START ISSUE',JSON.stringify(rr),JSON.stringify(r.log.slice(-10)));assert.equal(rr.status,'STARTED');
 assert.equal(r.inspectActive().filter(b=>[30,31,32].includes(b.slot)).length,3);
 assert.equal(a.calls.filter(v=>v.type==='ORIGINAL_BEHAVIOR_NEW').length,3);
 assert(a.calls.some(v=>v.type==='ORIGINAL_WEAPON_SCORE_NEW'));
 assert.equal(a.audit().source_scene_effects_executed,false);
});
t('Existing frame114 source doyourthing manages blend, retains same instance ID',()=>{
 const x=nativeEncounter(),{r,adapter}=isolatedRuntime(114,x.bridge);r.start();
 const id=r.inspectActive().find(b=>b.slot===30).instanceId;
 assert.equal(r.mouseMove(30).status,'NO_AUTHORED_HANDLER'); // Original script has mouseEnter but no mouseWithin
 assert.equal(r.step().status,'GO_APPLIED'); // Original WeaponSelecterScript loops same score frame
 assert.equal(r.inspectActive().find(b=>b.slot===30).instanceId,id);
 assert(adapter.effects.some(v=>v.op==='set_sprite_blend'&&v.slot===30&&v.blend===20));
 assert.equal(x.combat.phase,'WEAPON');
});
t('Real original LASER click delegates to CP170 and queues exact Director go',()=>{
 const x=nativeEncounter(),{r,adapter}=isolatedRuntime(114,x.bridge);r.start();
 const b=r.mouseDown(30,{random3:2});assert.equal(b.status,'EXECUTED');
 assert.equal(x.combat.session.gGundamWeapon,'LASER');assert.equal(x.combat.session.gBotWeapon,'SWORD');
 assert.equal(r.frame,114);assert.equal(r.pendingGo.to,115);
 assert.equal(r.step().status,'GO_APPLIED');assert.equal(r.frame,115);
 assert.equal(x.combat.phase,'WEAPON_SELECTED');
 assert(adapter.effects.some(v=>v.op==='set_cast_text'&&v.member==='BotSlider'));
 assert.equal(adapter.audit().source_scene_effects_executed,false);
});
t('Explicit Director random outcome absent => stops before original state mutation',()=>{
 const x=nativeEncounter(),{r}=isolatedRuntime(114,x.bridge);r.start();
 const before=JSON.stringify(x.combat.session),n=x.combat.sequence;
 assert.equal(r.mouseDown(30).code,'SOURCE_HANDLER_THROW');
 assert.match(r.halted.error,/DIRECTOR_RANDOM3_NOT_CAPTURED/);
 assert.equal(JSON.stringify(x.combat.session),before);assert.equal(x.combat.sequence,n);
 assert.equal(r.pendingGo,null);
});
t('Repeat weapon click while prior navigation pending blocked before extra damage',()=>{
 const x=nativeEncounter(),{r}=isolatedRuntime(114,x.bridge);r.start();
 assert.equal(r.mouseDown(30,{random3:2}).status,'EXECUTED');
 const n=x.combat.sequence;
 assert.equal(r.mouseDown(31,{random3:1}).code,'SOURCE_HANDLER_THROW');
 assert.equal(x.combat.sequence,n);
});
t('Original AttackScript.new + attack click reuses CP169 dispatchAttack and CP85 damage',()=>{
 const x=nativeEncounter();assert.equal(x.bridge.weapon(30,2).status,'SOURCE_BOUND_HANDLER_EXECUTED');
 const {r,adapter}=isolatedRuntime(130,x.bridge);
 assert.equal(r.start().status,'STARTED');assert.equal(x.combat.phase,'ATTACK_SELECTION');
 assert.equal(x.combat.session.GundamAttack,'NONE');
 assert.equal(r.mouseDown(31).status,'EXECUTED');
 assert.equal(x.combat.phase,'RESOLVED');assert.equal(x.combat.result.original_damage_evaluator,'SourceBattle85.resolve');
 assert.equal(r.pendingGo.to,131);assert.equal(adapter.calls.filter(e=>e.type==='ORIGINAL_ATTACK_SCRIPT_NEW').length,1);
 assert.equal(adapter.calls.filter(e=>e.type==='EXISTING_TRANSLATED_ORIGINAL_HANDLER'&&e.handler==='AttackButtonScript.mouseDown').length,1);
 // Damage is NOT applied to the native grid merely by selecting ATTACK.
 assert.equal(x.bridge.committed,false);assert(x.g.encounter);
});
t('All original weapon sprite choices pass through CP175->CP170 (9 injected RNG branches)',()=>{
 let verified=0;
 for(const slot of [30,31,32])for(const draw of [1,2,3]){
  const x=nativeEncounter(),{r,adapter}=isolatedRuntime(114,x.bridge);
  assert.equal(r.start().status,'STARTED');
  assert.equal(r.mouseDown(slot,{random3:draw}).status,'EXECUTED');
  assert.equal(x.combat.session.gGundamWeapon,({30:'LASER',31:'SWORD',32:'GUN'})[slot]);
  assert.equal(x.combat.session.gBotWeapon,({1:'LASER',2:'SWORD',3:'GUN'})[draw]);
  assert.equal(r.pendingGo.to,115);
  assert.equal(adapter.calls.filter(v=>v.type==='EXISTING_TRANSLATED_ORIGINAL_HANDLER').length,1);
  verified++;
 }
 assert.equal(verified,9);
});
t('Original ATTACK and DEFEND source buttons preserve original CP85 outcome, no double constructor',()=>{
 for(const stance of [31,32]){
  const x=nativeEncounter();x.bridge.weapon(30,2);
  const {r,adapter}=isolatedRuntime(130,x.bridge);
  assert.equal(r.start().status,'STARTED');
  assert.equal(r.mouseDown(stance).status,'EXECUTED');
  assert.equal(x.combat.phase,'RESOLVED');
  assert.equal(x.combat.result.original_damage_evaluator,'SourceBattle85.resolve');
  assert.equal(x.combat.session.GundamAttack,stance===31?'ATTACK':'DEFEND');
  assert.equal(adapter.calls.filter(v=>v.type==='ORIGINAL_ATTACK_SCRIPT_NEW').length,1);
  assert.equal(x.bridge.committed,false);
 }
});
t('Original frame126 Tie Tester calls EXISTING CP170 tie calculator and queues winner',()=>{
 const x=nativeEncounter();assert.equal(x.bridge.weapon(30,1).status,'SOURCE_BOUND_HANDLER_EXECUTED');
 const r=new R({score:Score,bindings:{bindings:{},labels:Bind.labels},catalog:Cat,
  startFrame:126,scoreActions:w.GundamCP175OriginalScoreActions});
 r.register('MovieScript',1,'prepareMovie',()=>{}).register('MovieScript',1,'startMovie',()=>{});
 const adapter=new Adapter(r,x.bridge).register();
 assert.equal(r.start().status,'STARTED');
 const result=r.step();assert.equal(result.status,'GO_APPLIED');
 assert.equal(x.combat.phase,'RESOLVED');assert.equal(x.combat.result.winner,'tie');
 assert.equal(adapter.calls.filter(e=>e.handler==='Tie Tester.exitFrame').length,1);
 assert.equal(x.bridge.committed,false);
 assert.equal(x.g.armor[x.g.units[93].index-1],x.combat.session.gArmorList[x.g.units[93].index-1]);
});
t('Missing Director event timing/full stage compositor not misreported as complete',()=>{
 const x=nativeEncounter(),{r,adapter}=isolatedRuntime(114,x.bridge);r.start();
 assert.equal(r.advanceTime(1000).code,'ORIGINAL_TEMPO_METADATA_NOT_VERIFIED');
 const q=adapter.audit();assert.equal(q.original_callback_order_certified,false);assert.equal(q.director_rng_verified,false);
 assert.equal(q.existing_calculator,'SourceBattle85 via CP168/CP170');
});
console.log(JSON.stringify({checkpoint:176,status:'PASS',checks,authored_battle_handlers:'CP168/CP169/CP170 reused',native_source_collision:true,fullDirectorRuntimeCertified:false,physicalAPKTested:false}));
