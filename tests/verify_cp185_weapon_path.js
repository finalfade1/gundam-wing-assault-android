'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.join(__dirname,'../android_studio/app/src/main/assets');
let checks=0;
function test(label,fn){try{fn();checks++;console.log('PASS',label);}catch(e){console.error('FAIL',label);throw e;}}
function fixture({draw=3,guardDraw=null,supplied=false}={}){
 const ctx=vm.createContext({window:{},console});
 for(const f of ['data.js','behavior85_data.js','compiled_source_cp167.js','strategy86_data.js',
  'grid86.js','ai87.js','battle85_data.js','battle85.js',
  'combat_rules_cp168.js','original_combat_cp168.js','original_event_binding_cp169.js',
  'source_encounter_bridge_cp170.js','source_handler_catalog_cp175.js','source_score_actions_cp175.js',
  'source_frame_evidence_cp175.js','director7_event_runtime_cp175.js','source_frame_handlers_cp175.js',
  'original_guard_binding_evidence_cp177.js','source_binding_correction_cp177.js',
  'director_movie_bootstrap_cp177.js','native_cast_evidence_cp178.js',
  'director_battlefield_cp178.js','director_battlefield_cp179.js','director_guard_reentrancy_cp180.js','director_navigation_cp181.js','source_transition_cp181.js','native_strobes_cast_cp182.js','original_stage_cast_cp182.js','source_transition_cp182.js','source_battleinit_cp182.js','source_stage_pixels_cp184.js','source_stage_compositor_cp184.js','source_transition_cp184.js','director_source_ports_cp176.js','source_weapon_init_cp185.js'])
  vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
 const w=ctx.window,binding=w.GundamCP177GuardBindingFix.correctOriginalBindings177(w.SOURCE_BEHAVIORS85).bindings;
 const e=new w.GundamDirectorNavigationCP181.DirectorNavigation181({score:w.SOURCE_84,
  bindings:binding,catalog:w.GundamDirector7SourceCatalogCP175,startFrame:1,
  scoreActions:w.GundamCP175OriginalScoreActions,frameScriptEvidence:w.GundamCP175FrameEvidence});
 const boot=new w.GundamDirectorMovieBootstrapCP177.DirectorMovieBootstrap177(e,
  {runMode:'Standalone',random7:()=>draw}).register();
 const pixels=new Uint8Array(432*330*4);pixels.fill(71);
 // Reuses original CP182 named cast 4 and source transition: NO mock pixels.
 const transition=new w.GundamSourceTransitionCP184.SourceTransition184(e,{score:w.SOURCE_84,
  allowResearchCandidate:supplied,mode:'showAll'}).register();
 const battleInit=new w.GundamSourceBattleInitCP182.SourceBattleInit182(e,boot).register();
 const b=new w.GundamBattlefieldCP180.DirectorGuardReentrancy180(e,boot,
  {soundBusy2:()=>0,guardDraw:guardDraw===null?null:()=>guardDraw}).register();
 assert.equal(e.start().status,'STARTED');assert.equal(e.go('gridplay').status,'GO_QUEUED');
 assert.equal(e.step().status,'GO_APPLIED');b.setPointerFromVerifiedSlot(null,'EXPLICIT_POINTER_OUTSIDE');
 assert.equal(e.step().status,'GO_APPLIED');assert.equal(e.frame,89);
 return {e,boot,b,w,transition,battleInit};
}
function finishMovement(f,{max=250}={}){
 let n=0,last;while(f.boot.grid.motion&&n++<max){last=f.e.step();if(last.status==='BLOCKED')break;}
 assert(n<max,'Source sprite movement did not terminate');
 if(last?.status==='BLOCKED')throw Error('Source frame failed: '+JSON.stringify(last));
 return {n,last};
}
function displaceGuardWithSource(f,{guard=105,to=40}={}){
 const {e,boot,b}=f;
 assert.equal(boot.grid.units[guard].grid,({104:30,105:39,106:49})[guard]);
 boot.grid.turn=-1;boot.globals.gTurn=-1;
 const start=e.sendSprite(guard,'startmoving',{dest:to});
 assert.equal(start.status,'EXECUTED',JSON.stringify(start));
 assert.equal(boot.grid.motion?.slot,guard);
 const done=finishMovement(f);assert(done.n>0);
 assert.equal(boot.grid.units[guard].grid,to);
 assert.equal(boot.grid.motion,null);
 assert.equal(boot.grid.turn,1);
 assert.equal(boot.globals.gTurn,1);
 assert.equal(b.stage.get(guard).cx,b.stage.get(to).cx);
 return done;
}
function playerMove(f,{unit=91}={}){
 const {e,boot,b}=f;
 assert.equal(e.mouseDown(unit).status,'INPUT_DISPATCHED');
 const legal=boot.grid.possible(unit).filter(c=>b.stage.get(c).member===19 && c!==32);
 assert(legal.length,'No source-legal marked grid cells');
 const dest=legal[0];assert.equal(e.mouseDown(dest).status,'INPUT_DISPATCHED');
 let n=0,last;while(boot.grid.motion?.mode==='player'&&n++<100){last=e.step();if(last.status==='BLOCKED')break;}
 if(last?.status==='BLOCKED')throw Error('Player movement failed '+JSON.stringify(last));
 assert(n<100);return {n,dest,last};
}




function reachNativeWeaponScreen({random3=2}={}){
 const f=fixture({draw:1,guardDraw:1,supplied:true});
 const {boot,e,b,w}=f;
 const combat=new w.OriginalCombatCP168.OriginalCombat168(w.SOURCE_BATTLE85,w.WING_COMBAT_RULES_CP168,w.SourceBattle85);
 const bridge=new w.GundamSourceEncounterCP170.SourceEncounterBridge170(boot.grid,combat,w.SOURCE_84,w.SOURCE_BEHAVIORS85);
 b.armCombatBridge(bridge);
 let moves=0,last;
 while(moves++<18&&!e.halted&&!boot.grid.encounter){
  assert.equal(e.frame,89);assert.equal(boot.grid.turn,1);
  const options=boot.grid.possible(93).filter(c=>b.stage.get(c).member!==18);
  const dest=[35,36,37,38].find(c=>options.includes(c))??options[0];
  assert.equal(e.mouseDown(93).status,'INPUT_DISPATCHED');
  assert.equal(e.mouseDown(dest).status,'INPUT_DISPATCHED');
  let n=0;while(boot.grid.motion&&n++<180){last=e.step();if(last.status==='BLOCKED')break;}
  assert(n<180);assert.notEqual(last?.status,'BLOCKED',JSON.stringify(last));
 }
 assert(boot.grid.encounter,'No authentic CP86 collision');
 assert.equal(bridge.opened,true);assert.equal(bridge.committed,false);assert.equal(e.frame,90);
 const cp176=new w.GundamDirectorSourcePortsCP176.OriginalHandlerBridge176(e,bridge,{random3:()=>random3}).register();
 const cp185Weapon=new w.GundamSourceWeaponInitCP185.SourceWeaponInit185(e,boot,bridge).register();
 const cp185Continue=new w.GundamSourceWeaponInitCP185.SourceContinueInit185(e,bridge).register();
 w.GundamDirector7RecoveredFramePortsCP175.registerVerifiedSourceFrameHandlers175(e);
 let steps=0;while(e.frame!==114&&steps++<60){last=e.step();if(last.status==='BLOCKED')break;}
 assert(steps<60);assert.notEqual(last?.status,'BLOCKED',JSON.stringify(last));assert.equal(e.frame,114);
 return {...f,bridge,cp176,cp185Weapon,cp185Continue};
}

test('Original Lingo/compiled bytecode, source binding and aliases unchanged',()=>{
 const sha=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(__dirname,'../original_lingo/Scripts/BehaviorScript 8 - WeaponInit.ls'))).digest('hex');
 assert.equal(sha,'72beb937f0dd0ebe3fb5edba3561e14d13dd8bb04baa3b91dca4909345c0f8dd');
 const lasm=fs.readFileSync(path.join(__dirname,'../original_lingo/Scripts/BehaviorScript 8 - WeaponInit.lasm'),'utf8');
 assert(lasm.includes('sprite(sprt).visible = 0'));
 const sha19=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(__dirname,'../original_lingo/Scripts/BehaviorScript 19 - Continue Fight script.ls'))).digest('hex');
 assert.equal(sha19,'2d54023e840d8b3aef1b7df3c67e6bcc8199a44464c9c9cc3c391ade807f5014');
});

test('Original frame114 full score initializes both equipment slots once without damage',()=>{
 const f=reachNativeWeaponScreen(),{e,boot,bridge,cp185Weapon,cp176}=f;
 assert.deepEqual([...cp185Weapon.calls.map(x=>x.slot)],[5,6]);
 assert(cp185Weapon.calls.every(x=>x.frame===114&&x.rendered===false));
 const effects=boot.effects.filter(x=>x.source==='WeaponInit.new');
 assert.deepEqual([...effects.map(x=>[x.op,x.slot,x.value])],[['sprite.visible',5,0],['sprite.visible',6,0]]);
 assert.deepEqual([e.active.get(5).state.sprt,e.active.get(6).state.sprt],[5,6]);
 assert(cp176.calls.some(x=>x.type==='ORIGINAL_WEAPON_SCORE_NEW'));
 assert.deepEqual([...e.inspectActive().filter(x=>[5,6,30,31,32].includes(x.slot)).map(x=>x.slot)],[5,6,30,31,32]);
 assert.equal(bridge.committed,false);assert.equal(bridge.combat.phase,'WEAPON');
 assert.equal(f.transition.stageCast.slots.size,2);
 assert.equal(f.transition.cp184Compositor.audit().nativeDirectorStagePictureCertified,false);
 f.w.GundamDirector7RecoveredFramePortsCP175.registerVerifiedSourceFrameHandlers175(e); // registration idempotence, no alternate scheduler
 const snapshot=e.step();assert.notEqual(snapshot.status,'BLOCKED');assert.equal(e.frame,114);
 assert.equal(cp185Weapon.calls.length,2,'No repeated constructor in looping original frame');
});

test('Original LASER click advances authored 115..130 and initializes attack and continuation UI',()=>{
 const f=reachNativeWeaponScreen({random3:2}),{e,bridge,cp176,cp185Weapon,cp185Continue}=f;
 const click=e.mouseDown(30,{random3:2});assert.equal(click.status,'EXECUTED',JSON.stringify(click));
 assert.equal(bridge.combat.session.gGundamWeapon,'LASER');assert.equal(bridge.combat.session.gBotWeapon,'SWORD');
 assert.equal(bridge.combat.phase,'WEAPON_SELECTED');
 const frames=[];let r;
 for(let i=0;i<22;i++){r=e.step();frames.push(e.frame);if(r.status==='BLOCKED'||e.frame>=130)break;}
 assert.deepEqual(frames,Array.from({length:16},(_,i)=>115+i));
 assert.equal(e.frame,130);assert.equal(bridge.combat.phase,'ATTACK_SELECTION');
 assert.equal(cp185Weapon.calls.length,2,'Persistent weapon sprites must not be re-created');
 assert.deepEqual(Array.from(cp185Continue.calls,x=>x.slot),[51]);
 const state=e.active.get(51).state;
 assert.equal(state.state,0);assert.equal(state.Cycle,0);assert.equal(state.sprt,51);
 assert.equal(state.opacity,0);assert.equal(state.DIRECTION,0);
 assert(cp176.calls.some(x=>x.type==='ORIGINAL_ATTACK_SCRIPT_NEW'));
 assert.equal(bridge.combat.session.pTimer,0);
 assert.equal(bridge.committed,false);
 const stop=e.step();assert.equal(stop.status,'BLOCKED');
 assert.equal(stop.code,'ORIGINAL_SCORE_HANDLER_NOT_YET_PORTED');
 assert.equal(stop.script_member,16);assert.equal(stop.name,'exitFrame');
});

test('Original tie outcome follows frame126 original Tie Tester without another damage calculator',()=>{
 const f=reachNativeWeaponScreen({random3:1}),{e,bridge}=f;
 assert.equal(e.mouseDown(30,{random3:1}).status,'EXECUTED');
 let r,frames=[];for(let i=0;i<24;i++){r=e.step();frames.push(e.frame);if(r.status==='BLOCKED'||e.frame>127||bridge.combat.phase==='RESOLVED')break;}
 assert.equal(frames.includes(126),true);
 console.log('CP185_SOURCE_TIE_TRACE',JSON.stringify({frame:e.frame,status:r.status,code:r.code,phase:bridge.combat.phase,committed:bridge.committed,route:e.pendingGo?.to,damageResult:!!bridge.combat.result}));
 assert.equal(bridge.committed,false);
 assert.equal(bridge.combat.phase,'RESOLVED');
 assert.equal(bridge.combat.trace.filter(x=>x.handler==='Tie Tester.exitFrame').length,1);
});


test('Original ATTACK click resolves once, but does not prematurely commit grid damage',()=>{
 const f=reachNativeWeaponScreen({random3:2}),{e,bridge,cp176}=f;
 assert.equal(e.mouseDown(30,{random3:2}).status,'EXECUTED');
 let r;for(let i=0;i<16;i++){r=e.step();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}
 assert.equal(e.frame,130);assert.equal(bridge.combat.phase,'ATTACK_SELECTION');
 const before=JSON.stringify(bridge.grid.armor);
 const click=e.mouseDown(31);assert.equal(click.status,'EXECUTED');
 assert.equal(bridge.combat.phase,'RESOLVED');
 assert.equal(bridge.combat.session.GundamAttack,'ATTACK');
 assert.equal(bridge.combat.trace.filter(x=>x.handler==='AttackButtonScript.mouseDown').length,1);
 assert.equal(bridge.committed,false);assert.equal(JSON.stringify(bridge.grid.armor),before);
 assert.equal(e.step().status,'GO_APPLIED');assert.equal(e.frame,131);
 const blocked=e.step();assert.equal(blocked.status,'BLOCKED');
 assert.equal(blocked.code,'ORIGINAL_LINGO_HANDLER_UNPORTABLE_OR_UNIMPLEMENTED');
 assert.equal(blocked.kind,'BehaviorScript');assert.equal(blocked.id,19);assert.equal(blocked.name,'exitFrame');
 assert.equal(bridge.committed,false);assert.equal(JSON.stringify(bridge.grid.armor),before);
 assert(cp176.calls.some(x=>x.type==='EXISTING_TRANSLATED_ORIGINAL_HANDLER'&&x.handler==='AttackButtonScript.mouseDown'));
});

test('Strict source preconditions reject wrong sprite, counterfeit binding, repeated new before stage mutation',()=>{
 const f=reachNativeWeaponScreen(),{e,boot,bridge}=f;
 const native=e.ports.get('behaviorscript:8:new');assert.equal(typeof native,'function');
 const previous=boot.effects.length,ctx={frame:114,slot:5,spriteNum:5,
  sourceBindings:e.bindings,sourceScore:e.score};
 assert.throws(()=>native({...ctx,slot:7,spriteNum:7},{spriteNum:7}),/ORIGINAL_SPRITE_CONTEXT/);
 assert.throws(()=>native({...ctx,sourceBindings:{bindings:{'114':[]}}},{spriteNum:5}),/CAST_BINDING_DRIFT/);
 assert.throws(()=>native(ctx,e.active.get(5).state),/DUPLICATE_NEW/);
 const init=e.ports.get('behaviorscript:19:new');
 assert.throws(()=>init({...ctx,frame:130,slot:51,spriteNum:51},{}),/REQUIRES_ACTIVE_ORIGINAL_BATTLE/);
 assert.throws(()=>init({...ctx,frame:130,slot:51,spriteNum:51,sourceBindings:{bindings:{'130':[]}}},{}),/SOURCE_BINDING_DRIFT/);
 assert.equal(boot.effects.length,previous);
 assert.equal(bridge.committed,false);
});
console.log('PASS CP185 original weapon source path:',checks,'test groups');
