/* CP168 — source-linked translation of original Gundam Wing Assault battle HANDLERS.
 * The original assets and score remain in the CP167 Android project.
 * Numeric winner/armor evaluation intentionally REUSES the existing SourceBattle85
 * interpreter, so no second game-damage rule implementation is introduced.
 * Stage/Director effects are represented as ordered commands, NOT falsely executed.
 * All original frame scheduling is opt-in via explicit source-handler calls.
 */
(function(root){'use strict';
const WEAPONS=['LASER','SWORD','GUN'],STANCES=['ATTACK','DEFEND'];
const requireTrue=(ok,msg)=>{if(!ok)throw Error('CP168 SOURCE BLOCKED: '+msg);};
const normalized=x=>String(x??'').trim().toUpperCase();
const deepCopy=x=>JSON.parse(JSON.stringify(x));
class OriginalCombat168 {
 constructor(source,rules,calculator){
  requireTrue(source && rules && calculator?.resolve,'Original CP167 and CP85 dependencies required');
  requireTrue(rules.original_dcr_sha256 === root.WING_LINGO_CP167?.provenance?.original_dcr_sha256,'DCR fingerprints differ');
  requireTrue(source.original_roster === root.WING_LINGO_CP167?.original_roster,'CP167 roster identity mismatch');
  this.source=source;this.rules=rules;this.calculator=calculator;
  this.reset();
 }
 reset(){
  this.session=null;this.phase='IDLE';this.trace=[];this.result=null;this.sequence=0;
  return {status:'RESET',source:'CP168'};
 }
 log(handler,ops=[],data={}){
  const record={seq:++this.sequence,handler,phase:this.phase,status:'SOURCE_HANDLER_SIMULATED',
   stage_effects_NOT_executed:deepCopy(ops),...deepCopy(data)};
  this.trace.push(record);return deepCopy(record);
 }
 requirePhase(...p){requireTrue(p.includes(this.phase),'wrong event order, phase='+this.phase+', expected '+p.join('/'));}
 begin({playerSprite,botSprite,armor,sourceFrame=114,gTurn=1,gStratCycle=0}={}){
  this.requirePhase('IDLE','RESOLVED');
  requireTrue(Number.isInteger(playerSprite)&&playerSprite>=91&&playerSprite<=95,'player sprite must be 91-95');
  requireTrue(Number.isInteger(botSprite)&&botSprite>=96&&botSprite<=106,'opponent sprite must be 96-106');
  requireTrue(Number.isInteger(sourceFrame)&&sourceFrame>=1&&sourceFrame<=363,'original score frame required');
  requireTrue([1,-1].includes(gTurn),'original gTurn must be ±1');
  requireTrue(Number.isInteger(gStratCycle)&&gStratCycle>=0,'original strategy cycle required');
  const a=armor===undefined?Array.from(this.source.original_armor):armor;
  requireTrue(Array.isArray(a)&&a.length===16&&a.every(v=>Number.isInteger(v)),'16 original armor entries required');
  const pn=this.source.original_roster[playerSprite-91],bn=this.source.original_roster[botSprite-91];
  requireTrue(a[playerSprite-91]>0&&a[botSprite-91]>0,'both original units must be alive');
  const pilot=this.rules.pilot_by_unit[pn];requireTrue(!!pilot,'unmapped original pilot');
  const botArt=Object.entries(this.rules.bot_sprite_art).find(([name,ids])=>ids.includes(botSprite))?.[0];
  requireTrue(!!botArt,'unmapped original enemy graphics');
  const session={gBattleGun:playerSprite,gBattleBot:botSprite,gArmorList:Array.from(a),
   gGundamWeapon:null,gBotWeapon:null,GundamAttack:null,BotAttack:null,gTurn,gStratCycle,
   sourceFrame,playerName:pn,botName:bn,pilotName:pilot,pTimer:0};
  this.session=session;this.result=null;this.phase='WEAPON';
  // Exact operations from BATTLEINIT.new (sprite changes are pending, not applied).
  return this.log('BATTLEINIT.new',[
   {op:'set_sprite_member',sprite:26,member:pilot},
   {op:'set_sprite_member',sprite:3,member:pn+' big'},
   {op:'set_cast_text',member:'PilotName',text:pilot},
   {op:'set_sprite_member',sprite:4,member:botArt},
   {op:'call',method:'showAll'}],{playerSprite,botSprite,original_sprite_art:botArt});
 }
 selectWeapon(spriteMemberName,directorRandom3){
  this.requirePhase('WEAPON');
  const playerWeapon=normalized(spriteMemberName);
  requireTrue(WEAPONS.includes(playerWeapon),'sprite cast member is not LASER/SWORD/GUN');
  // Director random(3) output is 1..3. We do not guess its hidden RNG seed/state.
  requireTrue(Number.isInteger(directorRandom3)&&directorRandom3>=1&&directorRandom3<=3,
   'supply actual/injected result of native random(3) in [1,2,3]');
  const botWeapon=this.rules.random3[String(directorRandom3)];
  requireTrue(WEAPONS.includes(botWeapon),'unrecognized recovered random(3) branch');
  const s=this.session;
  const specialP=this.rules.special_weapon_art.find(x=>x.unit===s.playerName&&x.weapon===playerWeapon);
  const specialB=this.rules.special_weapon_art.find(x=>x.unit===s.botName&&x.weapon===botWeapon);
  s.gGundamWeapon=playerWeapon;s.gBotWeapon=botWeapon;
  this.phase='WEAPON_SELECTED';
  const ops=[{op:'puppetSound',channel:2,name:'click.aif '},
   {op:'set_cast_text',member:'GundamSlider',text:playerWeapon},
   {op:'set_cast_text',member:'BotSlider',text:botWeapon},
   {op:'set_sprite_member',sprite:5,member:playerWeapon},
   {op:'set_sprite_member',sprite:6,member:botWeapon}];
  if(specialP)ops.push({op:'set_sprite_member',sprite:5,member:specialP.cast_member});
  if(specialB)ops.push({op:'set_sprite_member',sprite:6,member:specialB.cast_member});
  ops.push({op:'set_sprite_visible',sprite:5,value:1},
   {op:'set_sprite_visible',sprite:6,value:1},
   {op:'go',target:'the frame + 1',source_frame:s.sourceFrame});
  return this.log('WeaponButtonScript.mouseDown',ops,{gGundamWeapon:playerWeapon,gBotWeapon:botWeapon,
   directorRandom3,random_provenance:'INJECTED_OUTCOME_NOT_ORIGINAL_RNG_TRACE'});
 }
 tieTesterExitFrame(){
  this.requirePhase('WEAPON_SELECTED');
  const s=this.session;
  if(s.gGundamWeapon!==s.gBotWeapon)return this.log('Tie Tester.exitFrame',[],{matched:false,not_a_transition:true});
  // This is an authored source route. Other score labels/timing remain unverified.
  s.GundamAttack='DEFEND';
  return this.finish('Tie Tester.exitFrame'); // finish() emits the single authored go('winner')
 }
 attackScriptNew(){
  this.requirePhase('WEAPON_SELECTED');
  requireTrue(this.session.gGundamWeapon!==this.session.gBotWeapon,
    'matching weapons use the original Tie Tester handler');
  this.session.GundamAttack='NONE';this.session.pTimer=0;
  this.phase='ATTACK_SELECTION';
  return this.log('AttackScript.new',[],{GundamAttack:'NONE',pTimer:0});
 }
 attackButtonMouseDown(memberName){
  this.requirePhase('ATTACK_SELECTION');
  const choice=normalized(memberName);
  requireTrue(STANCES.includes(choice),'original click requires an ATTACK/DEFEND cast member');
  this.session.GundamAttack=choice;
  return this.finish('AttackButtonScript.mouseDown',[{op:'puppetSound',channel:2,name:'click.aif '}]);
 }
 attackExitFrameStep(){
  this.requirePhase('ATTACK_SELECTION');
  this.session.pTimer+=1;
  if(this.session.pTimer<=20)return this.log('AttackScript.exitFrame',[
   {op:'sendAllSprites',method:'doyourthing'},{op:'go',target:'the frame'}],
   {timer:this.session.pTimer,will_call_battle:false,MANUALLY_STEPPED_not_a_60Hz_clock:true});
  // Actual source executes Battle() at >20; after calling it, it also requests go(the frame).
  return this.finish('AttackScript.timeit',[],[{op:'sendAllSprites',method:'doyourthing'},
   {op:'go',target:'the frame'}]);
 }
 finish(caller,leadingEffects=[],trailingEffects=[]){
  this.requirePhase('WEAPON_SELECTED','ATTACK_SELECTION');
  const s=this.session;requireTrue(!!s.gGundamWeapon&&!!s.gBotWeapon&&!!s.GundamAttack,
   'cannot call FindWinner without original weapon and attack globals');
  // SourceBattle85.resolve has the exact decoded FindWinner arithmetic and has
  // already been exhaustively regression-tested; reuse it, do not invent arithmetic.
  const p=s.gBattleGun-90,bot=s.gBattleBot-90;
  const result=this.calculator.resolve({playerWeapon:s.gGundamWeapon,
   botWeapon:s.gBotWeapon,attack:s.GundamAttack,playerIndex:p,botIndex:bot,
   armor:s.gArmorList},this.source);
  const actor=result.winner==='gundam'?'GUNDAM':result.winner==='bot'?'bot':'tie';
  const enemyLabel=s.botName==='TALLGEESE'?'TREIZE':'MOBILE DOLL';
  // Director's "&&" inserts a space; "&" directly concatenates.
  let message=result.winner==='tie'?'This battle is a draw':
     result.winner==='bot'?`The winner is ${enemyLabel}. ${s.pilotName} loses ${-result.playerDelta} points.`:
     `The winner is ${s.pilotName}. ${enemyLabel} loses ${-result.botDelta} points.`;
  const effects=[...leadingEffects];
  if(caller!=='Tie Tester.exitFrame'){
   effects.push({op:'set_cast_text',member:'gundamSlider',text:s.GundamAttack},
    {op:'set_cast_text',member:'BotSlider',text:'ATTACK'});
   if(s.GundamAttack==='DEFEND')effects.push({op:'set_sprite_member',sprite:5,member:s.playerName+' shield'});
  }
  effects.push({op:'set_cast_text',member:'WinnerTxt',text:message},
   {op:'set_array_at',array:'gArmorList',one_based_index:p,value:result.playerAfter},
   {op:'set_array_at',array:'gArmorList',one_based_index:bot,value:result.botAfter});
  let turn=s.gTurn,cycle=s.gStratCycle;
  if(result.playerNeutralized){
   for(const ch of [46,48,50])effects.push({op:'set_sprite_visible',sprite:ch,value:0});
   effects.push({op:'set_sprite_member',sprite:5,member:'Explosions2'});
   message=s.pilotName+' has been neutralized';effects.push({op:'set_cast_text',member:'WinnerTxt',text:message});
   turn*=-1;if(turn===-1)cycle++;
   for(let ch=46;ch<=51;ch++)effects.push({op:'set_sprite_visible',sprite:ch,value:0});
   effects.push({op:'sendSprite',sprite:51,method:'BattleOver'});
  }
  if(result.botNeutralized){
   for(const ch of [46,48,50])effects.push({op:'set_sprite_visible',sprite:ch,value:0});
   effects.push({op:'set_sprite_member',sprite:6,member:'Explosions2'});
   turn*=-1;if(turn===-1)cycle++;
   message=enemyLabel+' has been neutralized';effects.push({op:'set_cast_text',member:'WinnerTxt',text:message});
   for(let ch=46;ch<=51;ch++)effects.push({op:'set_sprite_visible',sprite:ch,value:0});
   effects.push({op:'sendSprite',sprite:51,method:'BattleOver'});
  }
  for(let i=0;i<=5;i++){
   if(result.playerAfter<=i)effects.push({op:'set_sprite_visible',sprite:i+33,value:0});
   if(result.botAfter<=i)effects.push({op:'set_sprite_visible',sprite:i+39,value:0});
  }
  // Original Battle() requests a next-frame after FindWinner; tie tester instead goes to 'winner'.
  if(caller==='Tie Tester.exitFrame')effects.push({op:'go',target:'winner'});
  else effects.push({op:'go',target:'the frame + 1',source_frame:s.sourceFrame});
  effects.push(...trailingEffects);
  // Commit only after all source-state calculations succeed (no partial mutation on error).
  s.gArmorList=Array.from(result.armor);s.gTurn=turn;s.gStratCycle=cycle;
  this.phase='RESOLVED';this.result={...result,displayName:enemyLabel,winnerText:message,
   gTurn:turn,gStratCycle:cycle,original_damage_evaluator:'SourceBattle85.resolve',
   native_stage_effects_executed:false,Director_runtime_compatibility_unverified:true};
  return this.log(caller,effects,{battle:this.result,source_winner:actor});
 }
 continueFightClick(checkboxMember,{BotToGoBack}={}){
  this.requirePhase('RESOLVED');
  const choice=normalized(checkboxMember),s=this.session;
  requireTrue(choice==='CHECKBOX2'||choice==='CHECKBOX3',
    'only original Checkbox2/Checkbox3 may route post-battle');
  const effects=[{op:'puppetSound',channel:2,name:'click.aif '},{op:'cursor',value:-1}];
  if(choice==='CHECKBOX2'){
   effects.push({op:'go',target:'WeaponSelect'});
   // New behavior initialization is NOT performed in this original handler.
   return this.log('Continue Fight script.mouseDown',effects,{
    choice,route:'WeaponSelect',next_new_behavior_NOT_executed:true});
  }
  requireTrue(Number.isInteger(BotToGoBack),'native BotToGoBack sprite must be provided');
  if(BotToGoBack===s.gBattleBot)s.gStratCycle-=1;
  s.gTurn*=-1;
  effects.push({op:'go',target:'the frame + 1',source_frame:s.sourceFrame});
  return this.log('Continue Fight script.mouseDown',effects,{
   choice,route:'next frame',gTurn:s.gTurn,gStratCycle:s.gStratCycle,
   Director_go_effect_NOT_executed:true});
 }
 backToGridSourcePlan({BotToGoBack,PreBattlePos}={}){
  this.requirePhase('RESOLVED');
  const s=this.session;
  requireTrue(Number.isInteger(BotToGoBack)&&Number.isInteger(PreBattlePos),'retreat actor and grid position required');
  // Exact source starts with go("GridPlay") followed by more operations; Director go()
  // continuation semantics are not validated, so DO NOT run the rest automatically.
  const tail=[{op:'updateStage'}];
  if(BotToGoBack===s.gBattleGun && this.result.botAfter>0)
    tail.push({op:'sendSprite',sprite:BotToGoBack,method:'startmoving',args:[PreBattlePos]});
  if(BotToGoBack===s.gBattleBot && this.result.playerAfter>0)
    tail.push({op:'sendSprite',sprite:BotToGoBack,method:'startmoving',args:[PreBattlePos]});
  if((this.result.playerAfter<=0||this.result.botAfter<=0)&&s.gTurn===-1)tail.push({op:'call',method:'Ozmove'});
  if(s.gArmorList.slice(5).every(v=>v<=0))tail.push({op:'go',target:'GundamWin'});
  if(s.gArmorList.slice(0,5).every(v=>v<=0))tail.push({op:'go',target:'BotWin'});
  return this.log('Back to the grid Script.exitFrame',[{op:'go',target:'GridPlay'}],{
   tail_REQUIRES_Director_go_continuation_validation:tail,applied:false});
 }
 snapshot(){return deepCopy({checkpoint:168,phase:this.phase,session:this.session,result:this.result,
  original_source_linked:true,full_Director_runtime_emulated:false,trace:this.trace});}
}
root.OriginalCombatCP168={OriginalCombat168};
})(typeof window!=='undefined'?window:globalThis);
