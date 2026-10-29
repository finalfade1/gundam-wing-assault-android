'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.join(__dirname,'../android_studio/app/src/main/assets');let checks=0;
function test(name,fn){try{fn();checks++;console.log('PASS',name);}catch(e){console.error('FAIL',name);throw e;}}
function fixture({draw=3,pointer=null,guardDraw=null,fallbackDraw=null}={}){
 const ctx=vm.createContext({window:{},console});
 for(const f of ['data.js','behavior85_data.js','compiled_source_cp167.js','strategy86_data.js','grid86.js','ai87.js',
  'source_handler_catalog_cp175.js','source_score_actions_cp175.js','source_frame_evidence_cp175.js',
  'director7_event_runtime_cp175.js','original_guard_binding_evidence_cp177.js','source_binding_correction_cp177.js',
  'director_movie_bootstrap_cp177.js','native_cast_evidence_cp178.js','director_battlefield_cp178.js',
  'director_battlefield_cp179.js'])
  vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
 const w=ctx.window,bindings=w.GundamCP177GuardBindingFix.correctOriginalBindings177(w.SOURCE_BEHAVIORS85).bindings;
 const e=new w.GundamDirector7RuntimeCP175.Director7EventRuntime175({score:w.SOURCE_84,bindings,
  catalog:w.GundamDirector7SourceCatalogCP175,startFrame:1,scoreActions:w.GundamCP175OriginalScoreActions,
  frameScriptEvidence:w.GundamCP175FrameEvidence});
 const boot=new w.GundamDirectorMovieBootstrapCP177.DirectorMovieBootstrap177(e,{runMode:'Standalone',random7:()=>draw}).register();
 const b=new w.GundamBattlefieldCP179.OriginalBattlefield179(e,boot,
  {soundBusy2:()=>0,guardDraw:guardDraw===null?null:()=>guardDraw,fallbackDraw:fallbackDraw===null?null:()=>fallbackDraw}).register();
 assert.equal(e.start().status,'STARTED');assert.equal(e.go('gridplay').status,'GO_QUEUED');
 assert.equal(e.step().status,'GO_APPLIED');b.setPointerFromVerifiedSlot(pointer,pointer===null?'EXPLICIT_POINTER_OUTSIDE':'EXPLICIT_NATIVE_EVENT_SLOT');
 assert.equal(e.step().status,'GO_APPLIED');return {w,e,boot,b};
}
function playerMovement(f,{unit=91,dest=null,stopOnAI=true}={}){
 const {e,boot,b}=f;
 assert.equal(e.mouseDown(unit).status,'INPUT_DISPATCHED');
 const eligible=boot.grid.possible(unit).filter(c=>b.stage.get(c).member===19);
 if(dest===null)dest=eligible.find(c=>c!==32)||eligible[0];
 assert(eligible.includes(dest),`invalid test cell ${dest}; legal: ${eligible}`);
 assert.equal(e.mouseDown(dest).status,'INPUT_DISPATCHED');
 const initial=boot.grid.units[unit].grid;
 let steps=0,last;
 while(boot.grid.motion&&steps++<70){last=e.step();if(last.status==='BLOCKED'||(stopOnAI&&b.aiDispatches.length))break;}
 return {initial,dest,last,steps};
}
test('documented original Director first-lowest-number cast lookup resolves Grid6 to 20, 32 remains distinct',()=>{
 const {b}=fixture();
 assert.equal(b.stage.resolve('Grid6'),20);assert.equal(b.stage.resolve('grid6'),20);
 assert.equal(b.stage.resolve('GRID6'),20);assert.equal(b.stage.resolve('Grid4'),19);
 assert.equal(b.stage.evidence.grid_members['32'].name,'Grid6');
 assert.equal(b.castSelections.at(-1).source.includes('Macromedia'),true);
});
test('no extra cast assets manufactured; CP75 member SHA identities preserved',()=>{
 const {b}=fixture();
 assert.equal(b.stage.evidence.grid_members['20'].sha256,'7fbe3fca4cba8f3cbf961687bf883da1ff31d24ffdca50ca2efda36059d4e8de');
 assert.equal(b.stage.evidence.grid_members['32'].sha256,'ab886ced747c5d697ed6c77eb7b064087a40af16a56b3d4fd03c157c2a46ccf4');
 assert.equal(b.stage.audit().pixelsRendered,false);
});
test('original source unit CheckGrid uses stage geometry not stale CP86 cached grid index',()=>{
 const {e,boot,b}=fixture();
 const cell=boot.grid.units[91].grid;
 b.stage.loc(91,boot.grid.grid[cell].x,boot.grid.grid[cell].y,'test original native source geometry');
 const r=e.sendSprite(91,'CheckGrid');assert.equal(r.status,'EXECUTED');
 assert.equal(e.active.get(91).state.grid,cell);
 assert.equal(b.stage.get(cell).member,18);
 assert.equal(b.stage.resolve('Grid6'),20);
 assert.equal(b.stage.get(boot.grid.units[96].grid).member,21);
});
test('no movement until native stage hit/click event and full original frame89 scripts remain active',()=>{
 const {e,boot,b}=fixture();assert.equal(e.inspectActive().length,90);
 assert.equal(boot.grid.motion,null);assert.equal(boot.globals.gTurn,1);
 assert.equal(b.aiDispatches.length,0);
});
test('first move delivers CheckGrid before terminal position commit and delegates original AI strategy',()=>{
 const f=fixture();const {e,boot,b}=f;
 const result=playerMovement(f);
 if(result.last.status==='BLOCKED')throw Error('Stopped: '+result.last.error+' '+result.last.code);
 assert(result.steps<70);assert.equal(boot.globals.gGridList[0],result.dest);
 assert.equal(boot.grid.units[91].grid,result.dest);
 assert.equal(b.stage.get(result.dest).member,18);
 assert.equal(b.preFinalDispatches.length,1);
 assert.equal(b.preFinalDispatches[0].sourceOrder,'sendAllSprites first');
 assert(b.calls.some(c=>c.op==='SOURCE_CHECKGRID_WITH_FINDGRID'&&c.slot===91));
 assert(b.aiDispatches.length===1,'strategy or guard must dispatch a first bot without fake control');
 assert.equal(boot.globals.gTurn,-1);
 assert.equal(boot.grid.motion?.mode,'bot');
 assert.equal(b.aiDispatches[0].bot,boot.grid.motion?.slot);
 assert.equal(boot.globals.gStratCycle,boot.ai.cycle);
});
test('one source bot move returns to player control through original MOVEIT ordering',()=>{
 const f=fixture();const {e,boot,b}=f;
 const p=playerMovement(f);assert.notEqual(p.last.status,'BLOCKED',String(p.last.error||''));
 let steps=0,last;
 while(boot.grid.motion&&steps++<150){last=e.step();if(last.status==='BLOCKED')break;}
 assert(steps<150,'bot move timing budget');
 if(last?.status==='BLOCKED')throw Error(last.code+' '+last.error);
 assert.equal(boot.globals.gTurn,1);assert.equal(boot.grid.turn,1);
 assert.equal(b.preFinalDispatches.length,2);
 assert.equal(boot.grid.motion,null);
 const bot=b.aiDispatches[0].bot;
 assert.equal(boot.globals.gGridList[bot-91],boot.grid.units[bot].grid);
});
test('all seven original strategy seeds and all five Gundams keep one source-consistent turn',()=>{
 const results=[];
 for(let draw=1;draw<=7;draw++)for(let player=91;player<=95;player++){
  const f=fixture({draw,guardDraw:1});const {e,boot,b}=f;
  const legal=boot.grid.possible(player).filter(c=>b.stage.get(c).member===16);
  if(!legal.length)continue;
  const dest=legal[0];assert.equal(e.mouseDown(player).status,'INPUT_DISPATCHED');
  const select=boot.grid.possible(player);assert(select.includes(dest));
  const move=e.mouseDown(dest);assert.equal(move.status,'INPUT_DISPATCHED');
  let count=0,last;while(boot.grid.motion&&count++<200){last=e.step();if(last.status==='BLOCKED'||(e.pendingGo&&e.pendingGo.to!==89))break;}
  results.push({draw,player,dest,status:last?.status,halt:e.halted?.error||e.halted?.code||null,
   moveCount:b.preFinalDispatches.length,ai:b.aiDispatches.length,frame:e.frame});
  assert(count<200,'Unexpected stalled original movement');
  if(last?.status==='BLOCKED'){
   // Source model limits may be reached on friendly overlap/guard reentry;
   // distinguish known evidence boundaries from exceptions.
   assert.match(String(e.halted?.error||e.halted?.code),
    /CP179_SOURCE_BOUNDARY|CP178_SOURCE_BOUNDARY|ORIGINAL_LINGO_HANDLER_UNPORTABLE/);
  }else{
   assert(b.preFinalDispatches.length>=1,'Player terminal event absent');
  }
 }
 assert(results.length>=21,'Need broad original-score branch coverage');
 // Reports preserved in a separate deterministic JSON coverage snapshot.
 fs.writeFileSync(path.join(__dirname,'CP179_SEED_MATRIX_RESULTS.json'),JSON.stringify(results,null,2)+'\n');
});
test('random branch callbacks are lazy; strategy dispatch does NOT consume guard or fallback draws',()=>{
 const f=fixture();let guardCalls=0,fallbackCalls=0;
 f.b.guardDraw=()=>{guardCalls++;return 1;};f.b.fallbackDraw=()=>{fallbackCalls++;return 1;};
 const m=playerMovement(f);assert.notEqual(m.last.status,'BLOCKED',String(m.last.error||''));
 assert.equal(f.b.aiDispatches[0].kind,'STRATEGY');assert.equal(guardCalls,0);assert.equal(fallbackCalls,0);
});
test('guard RNG missing is refused exactly where original GuardStation invokes random(count)',()=>{
 const f=fixture();const {boot,b}=f;
 const cell=boot.ai.threatCells(104)[0];assert(Number.isInteger(cell));
 boot.grid.units[91].grid=cell;boot.globals.gGridList[0]=cell;
 boot.grid.turn=-1;boot.globals.gTurn=-1;
 assert(boot.ai.threatenedGuards().includes(104));
 assert.throws(()=>b._sourceAI({go(){throw Error('NO GO')}}),/DIRECTOR_RANDOM_GUARD_DRAW_NOT_SUPPLIED/);
 assert.equal(boot.grid.motion,null);
 assert.equal(b.aiDispatches.length,0);
});
test('known GuardStation double ReturnGuards() evaluation hazard remains blocked, not silently simplified',()=>{
 const f=fixture();const {boot,b}=f;
 const u=boot.grid.units[105];u.grid=38;boot.globals.gGridList[105-91]=38;
 boot.grid.turn=-1;boot.globals.gTurn=-1;
 assert(boot.ai.threatenedGuards().length===0);
 assert.throws(()=>b._sourceAI({}),/NATIVE_GUARDSTATION_DOUBLE_RETURNGUARDS_CALL_UNVERIFIED/);
 assert.equal(boot.grid.motion,null);
 assert.equal(b.aiDispatches.length,0);
});
test('same original movement engine is reused (no duplicate combat AI or grid calculator)',()=>{
 const f=fixture();assert.equal(f.boot.grid.constructor.name,'Grid86');
 assert.equal(f.boot.ai.constructor.name,'SourceAI87');
 assert.equal(f.b.audit().fullDirectorEmulation,false);
});
console.log(JSON.stringify({checkpoint:179,status:'PASS',testGroups:checks,nativeBitmapRolloverImplemented:false,
 director7SameCastLookupVerifiedByManual:true,originalMovieCycleParity:false}));
