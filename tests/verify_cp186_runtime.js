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
  'director_battlefield_cp178.js','director_battlefield_cp179.js','director_guard_reentrancy_cp180.js','director_navigation_cp181.js','source_transition_cp181.js','native_strobes_cast_cp182.js','original_stage_cast_cp182.js','source_transition_cp182.js','source_battleinit_cp182.js','source_stage_pixels_cp184.js','source_stage_compositor_cp184.js','source_transition_cp184.js','director_source_ports_cp176.js','source_weapon_init_cp185.js','source_battle_continue_cp186.js'])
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


function extended({random3=2,researchTimeout=false}={}){
 const f=reachNativeWeaponScreen({random3});
 const adapter=new f.w.GundamSourceBattleContinueCP186.SourceBattleContinue186(f.e,f.bridge,{researchTimeout}).register();
 return {...f,adapter};
}
function to130(f){
 assert.equal(f.e.mouseDown(30,{random3:2}).status,'EXECUTED');
 for(let i=0;i<16;i++){const r=f.e.step();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}
 assert.equal(f.e.frame,130);return f;
}
test('Recovered attack/continue/hotspot source SHA and original LASM match',()=>{
 for(const [member,name] of [[16,'AttackScript'],[19,'Continue Fight script']]){
  const f=path.join(__dirname,`../original_lingo/Scripts/BehaviorScript ${member} - ${name}.ls`);
  const sha=require('crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex');
  assert.equal(sha,member===16?'ce12230ada5e423db419d70c4e9db04a3bd44ae2708d20c1bcb22ca906f3c2e6':'2d54023e840d8b3aef1b7df3c67e6bcc8199a44464c9c9cc3c391ade807f5014');
 }
 const ls=fs.readFileSync(path.join(__dirname,'../original_lingo/Scripts/BehaviorScript 19 - Continue Fight script.lasm'),'utf8');
 assert(ls.includes('Cycle = Cycle + 1'));assert(ls.includes('set the blend of sprite sprt to opacity'));
});
test('Original attack source timer counts 20 exact exitFrame events and does not advance armor',()=>{
 const f=to130(extended()),{e,bridge,adapter}=f,before=JSON.stringify(bridge.grid.armor);
 for(let i=1;i<=20;i++){
  const r=e.step();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));
  assert.equal(e.frame,130);assert.equal(bridge.combat.session.pTimer,i);
  assert.equal(bridge.combat.phase,'ATTACK_SELECTION');assert.equal(bridge.committed,false);
 }
 const r=e.step();assert.equal(r.status,'BLOCKED');assert.equal(r.code,'ORIGINAL_FRAME_SCRIPT_THROW');
 assert.match(r.error,/CP186_ORIGINAL_ATTACK_TIMEOUT_NAVIGATION_REENTRANCY_UNVERIFIED/);
 assert.equal(bridge.combat.session.pTimer,20);assert.equal(bridge.combat.phase,'ATTACK_SELECTION');
 assert.equal(JSON.stringify(bridge.grid.armor),before);assert.equal(adapter.researchTimeoutUsed,false);
});
test('Explicit timeout research route reuses original CP168 calculation once and goes 131',()=>{
 const f=to130(extended({researchTimeout:true})),{e,bridge,adapter}=f;
 for(let i=0;i<20;i++){const r=e.step();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}
 assert.equal(e.frame,130);assert.equal(e.step().status,'GO_APPLIED');assert.equal(e.frame,131);
 assert.equal(bridge.combat.phase,'RESOLVED');assert.equal(bridge.combat.session.pTimer,21);
 assert.equal(bridge.combat.trace.filter(x=>x.handler==='AttackScript.timeit').length,1);
 assert.equal(bridge.committed,false);assert.equal(adapter.researchTimeoutUsed,true);
});
test('Manual source ATTACK advances through result timeline and original frame149 handlers',()=>{
 const f=to130(extended()),{e,bridge,adapter}=f;
 assert.equal(e.mouseDown(31).status,'EXECUTED');assert.equal(bridge.combat.phase,'RESOLVED');
 assert.equal(e.step().status,'GO_APPLIED');assert.equal(e.frame,131);
 const expected=[];for(let i=0;i<18;i++){const r=e.step();if(r.status==='BLOCKED')throw Error(JSON.stringify(r));expected.push(e.frame);}
 assert.deepEqual(expected,Array.from({length:18},(_,i)=>132+i));
 assert.equal(e.frame,149);
 assert.equal(JSON.stringify(e.inspectActive().filter(x=>[46,47,50,51].includes(x.slot)).map(x=>[x.slot,x.script])),JSON.stringify([[46,27],[47,28],[50,19],[51,19]]));
 assert.equal(adapter.journal.filter(x=>x.op==='set_sprite_blend').length>0,true);
 assert.equal(bridge.committed,false);
 f.expectedButton=f.bridge.binding.match(149,51,19);assert.equal(f.expectedButton.name,'Checkbox3');
});
test('Original hotspots forward inputs, source choice flips turn once, and does not claim a grid return',()=>{
 const f=to130(extended()),{e,bridge,adapter}=f;
 e.mouseDown(31);e.step();for(let i=0;i<18;i++)assert.notEqual(e.step().status,'BLOCKED');
 assert.equal(e.frame,149);
 const turn=bridge.combat.session.gTurn;
 const mouse=e.mouseDown(47);assert.equal(mouse.status,'EXECUTED',JSON.stringify(mouse));
 assert.equal(bridge.combat.session.gTurn,-turn);assert.equal(adapter.events.filter(x=>x.handler==='CONTINUE_CHOICE_SOURCE_DISPATCH').length,1);
 assert.equal(e.pendingGo.to,150);assert.equal(bridge.committed,false);
 assert.equal(e.step().status,'GO_APPLIED');assert.equal(e.frame,150);
 assert.equal(bridge.committed,false);
});
test('Original mouseEnter/mouseLeave and BattleOver operate on real sprite instance only',()=>{
 const f=to130(extended()),{e,adapter,bridge}=f;
 e.mouseDown(31);e.step();const state=e.active.get(51).state;
 assert.equal(e.sendSprite(51,'mouseEnter').status,'EXECUTED');assert.equal(state.DIRECTION,10);
 for(let i=0;i<3;i++)assert.notEqual(e.step().status,'BLOCKED');
 assert.equal(state.opacity,30);
 assert.equal(e.sendSprite(51,'mouseLeave').status,'EXECUTED');assert.equal(state.DIRECTION,-10);
 const r=e.sendSprite(51,'BattleOver');assert.equal(r.status,'EXECUTED');
 assert.equal(state.state,1);assert.equal(state.Cycle,0);
 assert.equal(adapter.autoClicks,0);assert.equal(bridge.committed,false);
});
test('Original LoopNOOop ordering blocks automatic Continue exitFrame on frame149; do not hide this gap',()=>{
 const f=to130(extended()),{e,bridge}=f;
 e.mouseDown(31);e.step();for(let i=0;i<18;i++)e.step();
 const state=e.active.get(51).state;
 e.sendSprite(51,'BattleOver');assert.equal(state.Cycle,0);
 const r=e.step();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));
 assert.equal(e.frame,149);assert.equal(state.Cycle,0, 'CP175 score loop currently suppresses sprite exitFrame - fidelity gap');
 assert.equal(bridge.committed,false);
});
test('Tampered original continuations and misrouted exitFrames fail before mutation',()=>{
 const f=to130(extended()),{e,bridge}=f;
 e.mouseDown(31);e.step();for(let i=0;i<18;i++)e.step();
 const pre=JSON.stringify(bridge.grid.armor),ctx=e._context(e.active.get(51),'mouseDown',{});
 const port=e.ports.get('behaviorscript:19:mousedown');assert.equal(typeof port,'function');
 assert.throws(()=>port({...ctx,slot:50},e.active.get(51).state),/CP186_SOURCE_CONTEXT/);
 const state=e.active.get(51).state;state.opacity=NaN;assert.throws(()=>port(ctx,state),/CP186_SOURCE_CONTEXT/);
 assert.equal(JSON.stringify(bridge.grid.armor),pre);
});
test('Original LASER/LASER tie reaches the result controls with a single source resolution',()=>{
 const f=extended({random3:1}),{e,bridge}=f;
 assert.equal(e.mouseDown(30,{random3:1}).status,'EXECUTED');
 let n=0;while(e.frame!==146&&n++<25){const r=e.step();assert.notEqual(r.status,'BLOCKED',JSON.stringify(r));}
 assert.equal(e.frame,146);assert.equal(bridge.combat.phase,'RESOLVED');
 assert.equal(bridge.combat.trace.filter(x=>x.handler==='Tie Tester.exitFrame').length,1);
 for(let i=0;i<3;i++)assert.notEqual(e.step().status,'BLOCKED');
 assert.equal(e.frame,149);assert.equal(e.active.get(51).state.state,0);
 assert.equal(e.mouseDown(47).status,'EXECUTED');
 assert.equal(e.pendingGo.to,150);assert.equal(bridge.committed,false);
});
test('Second end-fight click before navigation cannot flip gTurn twice',()=>{
 const f=to130(extended()),{e,bridge}=f;
 e.mouseDown(31);e.step();for(let i=0;i<18;i++)e.step();
 assert.equal(e.mouseDown(47).status,'EXECUTED');
 const turn=bridge.combat.session.gTurn,cycle=bridge.combat.session.gStratCycle;
 const repeated=e.mouseDown(47);assert.equal(repeated.status,'BLOCKED');
 assert.equal(bridge.combat.session.gTurn,turn);assert.equal(bridge.combat.session.gStratCycle,cycle);
});
console.log('PASS CP186 source attack/continuation:',checks,'test groups');
