/* CP177 — recovered original MovieScript 1 / frame scripts, SOURCE-BOUNDED.
 * This executes original startMovie / startit global assignments through the
 * existing CP175 event runtime. The prior CP86 grid and CP87 AI are reused.
 * Score positions are original CP84 frame 89, NOT inferred from the art.
 * Static source stage edits are recorded, not falsely reported as rendered.
 * Supported startit RNG is injected/recorded: the native Director RNG seed
 * and exact Director event ordering are NOT certified here.
 */
(function(root){'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
const START_SHA='b17327a77c7fe4771f457e5f2b919863e880706e0b84a14ba379bc4be1bab002';
const labels=['WING GUNDAM','DEATH SCYTHE','HEAVY ARMS','SANDROCK','SHENLONG'];
function requireTrue(ok,message){if(!ok)throw Error('CP177_SOURCE_PRECONDITION: '+message);}
class DirectorMovieBootstrap177 {
 constructor(runtime,{runMode,random7=null,gridFactory=null,aiFactory=null,strictStage=true}={}){
  requireTrue(runtime?.register&&runtime?.registerFrameScript&&runtime?.score?.frames?.['89'],'Original CP175 event runtime and entire recovered score required');
  requireTrue(typeof runMode==='string','Caller must explicitly supply Director runMode, including standalone empty mode');
  requireTrue(random7===null||typeof random7==='function','random7 must be an explicitly supplied provider');
  requireTrue(root.WING_LINGO_CP167?.provenance?.source_sha256===START_SHA,'Recovered MovieScript 1 literals differ');
  requireTrue(root.WING_LINGO_CP167.strategies&&root.WING_LINGO_CP167.possible_offsets.length===6,'Original strategy and offsets unavailable');
  requireTrue(gridFactory===null||typeof gridFactory==='function','Invalid source grid factory');
  requireTrue(aiFactory===null||typeof aiFactory==='function','Invalid original AI factory');
  this.runtime=runtime;this.runMode=runMode;this.random7=random7;
  this.gridFactory=gridFactory||((score,data)=>new root.SourceGrid86.Grid86(score,data));
  this.aiFactory=aiFactory||((grid,tables)=>new root.SourceAI87.SourceAI87(grid,tables));
  this.strictStage=strictStage;
  this.globals={MovieState:null};this.grid=null;this.ai=null;this.events=[];this.effects=[];
  this.stopMovieEffects=[];this.prepared=false;this.started=false;this.initialized=false;
  this.random7Source=null;
 }
 log(type,fields={}){const e={seq:this.events.length+1,type,...clone(fields)};this.events.push(e);return e;}
 stage(op,fields={}){const e={n:this.effects.length+1,op,...clone(fields),execution:'RECORDED_NOT_RENDERED'};this.effects.push(e);return e;}
 shocked(){return this.runMode.includes('Plugin');}
 prepareMovie(){requireTrue(!this.prepared,'prepareMovie only once');this.prepared=true;
  if(this.shocked()){
   // Director `tellStreamStatus(1)` requires browser Shockwave streaming Xtra,
   // not present in this offline source-runtime. Don't invent bytesSoFar.
   throw Error('CP177_EXTERNAL_SHOCKWAVE_STREAM_XTRA_REQUIRED');
  }
  return this.log('ORIGINAL_PREPARE_MOVIE',{runMode:this.runMode,isShocked:false,source:'MovieScript 1.prepareMovie'});
 }
 startMovie(){requireTrue(this.prepared&&!this.started,'startMovie lifecycle or order invalid');
  this.globals.MovieState=0;this.started=true;
  return this.log('ORIGINAL_START_MOVIE',{MovieState:0,source:'MovieScript 1.startMovie'});
 }
 // Source showAll sets every sprite 1..120 visible. Do not apply render.
 showAll(){for(let i=1;i<=120;i++)this.stage('sprite.visible',{slot:i,value:1,source:'MovieScript.showAll'});
  return this.log('ORIGINAL_SHOW_ALL',{count:120});
 }
 // Source FindGrid uses sprite.center threshold < 15 and first 3..78.
 findGrids(score){const f=score.frames['89'];requireTrue(Array.isArray(f),'Original grid frame missing');
  const sprites=new Map(f.map(s=>[s.slot,s]));const available=[];
  for(let slot=3;slot<=78;slot++){const cell=sprites.get(slot);if(cell)available.push(cell);}
  requireTrue(available.length===72,'Original score grid lacks expected 72 cells');
  const matches=[],effects=[];
  for(let slot=91;slot<=106;slot++){
   const sprite=sprites.get(slot);requireTrue(sprite,'Missing original unit slot '+slot);
   const cell=available.find(g=>Math.abs(sprite.cx-g.cx)<15&&Math.abs(sprite.cy-g.cy)<15);
   requireTrue(cell,'MovieScript.FindGrid source match absent for sprite '+slot);
   matches.push(cell.slot);effects.push({slot,cell:cell.slot,loc:[cell.cx,cell.cy],member:slot<96?'grid5':'grid7'});
  }
  requireTrue(new Set(matches).size===16,'Original FindGrid yields duplicate source unit locations');
  return {matches,effects};
 }
 startit(ctx){
  requireTrue(this.started&&this.globals.MovieState===0&&!this.initialized,'startit can only initialize uninitialized movie');
  requireTrue(ctx?.frame===89,'startit must be triggered through original LoopOop on source frame89');
  const tables=root.WING_LINGO_CP167;const draw=this.random7?.();
  // Validate BEFORE changes: no partially started strategy, armor or pixels.
  requireTrue(Number.isInteger(draw)&&draw>=1&&draw<=7,'Original random(7) outcome missing; must be explicitly supplied');
  const positions=this.findGrids(ctx.sourceScore);
  const chosen=tables.strategies[String(draw)];requireTrue(chosen?.length>0,'Recovered strategy table not found');
  requireTrue(tables.original_roster?.length===16&&tables.original_armor?.length===16,'Missing original roster and armor');
  const grid=this.gridFactory(ctx.sourceScore,tables);
  requireTrue(grid&&grid.units&&grid.armor?.length===16,'Existing CP86 grid implementation unavailable');
  for(let slot=91;slot<=106;slot++){
   requireTrue(grid.units[slot]?.grid===positions.matches[slot-91],`Grid86 disagrees with original FindGrid(${slot})`);
   requireTrue(grid.units[slot]?.armor===tables.original_armor[slot-91],`Grid86 armor discrepancy (${slot})`);
  }
  // AI87 chooseStrategy is the PRIOR implemented original lookup; preserve it.
  const ai=this.aiFactory(grid,{strategies:tables.strategies});
  requireTrue(ai?.strategy===null&&typeof ai.chooseStrategy==='function','Existing SourceAI87 lookup missing or initialized twice');
  const aiChoice=ai.chooseStrategy(draw);
  requireTrue(aiChoice.status!=='BLOCKED'&&ai.strategy===draw,'Existing SourceAI87 refused source random(7)');
  // Source order: showAll first, followed by list/global initialization and
  // FindGrid appearance effects. This does not mutate a 2D stage renderer.
  this.showAll();
  for(const e of positions.effects){
   this.stage('set_sprite_loc',{slot:e.slot,point:e.loc,source:'MovieScript.FindGrid'});
   this.stage('set_sprite_member',{slot:e.cell,member:e.member,source:'MovieScript.FindGrid'});
  }
  Object.assign(this.globals,{gGundamList:tables.original_roster.slice(),
   gArmorList:tables.original_armor.slice(),gGridList:positions.matches.slice(),
   MovieState:1,gTurn:1,PreBattlePos:0,BotToGoBack:0,
   PossibleL:tables.possible_offsets.slice(),gStratagy:chosen.map(p=>p.slice()),
   Botmove:1,gStratCycle:0});
  this.initialized=true;this.random7Source={source:'EXPLICIT_TEST_OR_RECORDED_DRAW',draw};
  this.grid=grid;this.ai=ai;
  return this.log('ORIGINAL_STARTIT_EXECUTED',{frame:ctx.frame,source:'MovieScript 1.startit',
   draw,gridCells:positions.matches.slice(),unitCount:16,strategyPairs:chosen.length,
   stageWritesRendered:false,nativeRngSeedVerified:false});
 }
 register(){const e=this.runtime;
  e.register('MovieScript',1,'prepareMovie',()=>this.prepareMovie(),{sourceSha256:START_SHA});
  e.register('MovieScript',1,'isShocked',()=>this.shocked(),{sourceSha256:START_SHA});
  e.register('MovieScript',1,'startMovie',()=>this.startMovie(),{sourceSha256:START_SHA});
  e.register('MovieScript',1,'startit',ctx=>this.startit(ctx),{sourceSha256:START_SHA});
  e.register('MovieScript',1,'showAll',()=>this.showAll(),{sourceSha256:START_SHA});
  e.register('MovieScript',1,'FindGrid',(_ctx,_state,payload)=>{
   const slot=payload?.slot;
   requireTrue(Number.isInteger(slot)&&slot>=91&&slot<=106,'FindGrid requires sprite 91..106');
   return this.findGrids(e.score).matches[slot-91];
  },{sourceSha256:START_SHA});
  e.register('MovieScript',1,'stopMovie',()=>{
   // Original deletes 20 members from Stro bes external cast. Stage/editor
   // cache mutation requires authentic cast library, so fail closed instead
   // of fabricating file deletion or stopping silently.
   throw Error('CP177_EXTERNAL_STROBES_CAST_REQUIRED: stopMovie erase(member(i,"Strobes"))');
  },{sourceSha256:START_SHA});
  // When the Director score reaches GridPlay (frame89), it creates 90 real
  // behavior instances. We port the six original `new` handlers strictly
  // for the INITIAL grid entry, where MovieState=0. Return/re-entry at
  // MovieState=1 must rehydrate mutable sprite locations and is NOT guessed.
  const gridNewScripts={2:new Set([91,92,93,94,95]),
   3:new Set([96,97,98,99,100,101,102,103]),
   30:new Set([104,105,106]),5:new Set([112]),6:new Set([113])};
  for(let s=3;s<=78;s++)gridNewScripts[4]??=new Set(),gridNewScripts[4].add(s);
  for(const [script,slots] of Object.entries(gridNewScripts)){
   e.register('BehaviorScript',Number(script),'new',(ctx,state)=>{
    requireTrue(ctx.frame===89&&slots.has(ctx.slot),'Original grid sprite binding context mismatch');
    requireTrue(this.globals.MovieState===0,'INITIAL-only source new: return-to-grid recreation still unimplemented');
    requireTrue(state&&Number.isInteger(ctx.slot),'Missing per-sprite Lingo behavior property state');
    const original=e.score.frames['89'].find(x=>x.slot===ctx.slot);
    requireTrue(original&&Number.isFinite(original.cy),'Missing native score position on new');
    state.sprt=ctx.slot;
    if(Number(script)===4){state.state=0;this.stage('sprite.locZ',{slot:ctx.slot,value:3,source:'GridScript.new'});}
    else if([2,3,30].includes(Number(script))){
     state.state=0;
     if([3,30].includes(Number(script)))this.stage('sprite.visible',{slot:ctx.slot,value:1,source:'BotScript/GuardBotScript.new'});
     this.stage('sprite.locZ',{slot:ctx.slot,value:original.cy,source:'Gundam/Bot/Guard new'});
    }else this.stage('sprite.locZ',{slot:ctx.slot,value:original.cy,source:'Earth/Station.new'});
    return {status:'ORIGINAL_INITIAL_SPRITE_NEW',slot:ctx.slot,script:Number(script)};
   });
  }
  // Original frame1: LoadingLoop.exitFrame if NOT Shockwave: go(+1),
  // else: hold at current frame. Shockwave already blocked in prepareMovie.
  e.registerFrameScript(2,29,'exitFrame',ctx=>{
   requireTrue(ctx.frame===1,'Recovered LoadingLoop bound to unexpected frame');
   return ctx.go(this.shocked()?'the frame':'the frame + 1');
  });
  // Original frame2 script Showall.exitFrame (repeat sprite1..120).
  e.registerFrameScript(2,20,'exitFrame',ctx=>{
   requireTrue(ctx.frame===2,'Showall frame source changed');
   return this.showAll();
  });
  // CP70 score frame11 already identifies INTERNAL cast library 1 member30.
  // This is NOT the sprite GuardBotScript at cast library 2 member30.
  // Source: original_lingo/Internal/BehaviorScript 30.ls: exitFrame go(47).
  e.registerFrameScript(1,30,'exitFrame',ctx=>{
   requireTrue(ctx.frame===11,'Original internal score go(47) invoked in wrong frame');
   return ctx.go(47);
  });
  // Original Next frame Script (BehaviorScript13): source-confirmed menu
  // navigation and stage/audio requests; the latter are journaled only.
  e.register('BehaviorScript',13,'mouseUp',ctx=>{
   this.stage('cursor',{value:-1,source:'Next frame Script.mouseUp'});
   return ctx.go('the frame + 1');
  });
  e.register('BehaviorScript',13,'mouseDown',ctx=>{
   this.stage('puppetSound',{channel:2,member:'click.aif ',source:'Next frame Script.mouseDown'});
  });
  e.register('BehaviorScript',13,'mouseWithin',()=>{
   this.stage('cursor',{value:280,source:'Next frame Script.mouseWithin'});
  });
  e.register('BehaviorScript',13,'mouseLeave',()=>{
   this.stage('cursor',{value:-1,source:'Next frame Script.mouseLeave'});
  });
  e.register('BehaviorScript',13,'endSprite',()=>{
   this.stage('cursor',{value:-1,source:'Next frame Script.endSprite'});
  });
  // The original source LoopOop invokes startit just ONCE when MovieState 0,
  // then sends doyourthing; holds frame89. Unsupported handlers BLOCK.
  e.registerFrameScript(2,10,'exitFrame',ctx=>{
   requireTrue(ctx.frame===89,'Original LoopOop score context must be frame89');
   if(this.globals.MovieState===0)this.startit(ctx);
   requireTrue(this.globals.MovieState===1,'MovieState initialization was not executed');
   const r=ctx.sendAllSprites('doyourthing');
   if(r.status==='BLOCKED')return r;
   return ctx.go('the frame');
  });
  return this;
 }
 audit(){return {checkpoint:177,source:'original MovieScript 1 - Start Script.ls',
  movieState:this.globals.MovieState,prepared:this.prepared,started:this.started,
  startitRun:this.initialized,random7Source:this.random7Source,
  nativeStreamingSupported:false,nativeStrobesCastSupported:false,
  nativeDirectorClockVerified:false,stageEffectsRendered:false,
  sourceStageEffects:this.effects.length,grid86Reused:!!this.grid,ai87Reused:!!this.ai,
  lastEvent:this.events.at(-1)||null};}
}
root.GundamDirectorMovieBootstrapCP177={DirectorMovieBootstrap177,START_SHA};
})(typeof window!=='undefined'?window:globalThis);
