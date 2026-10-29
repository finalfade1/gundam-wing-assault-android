// CP168 source-handler parity and regression suite. Node 18+, no browser or Android SDK needed.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto');
const base=path.resolve(__dirname,'../android_studio/app/src/main/assets');
const ctx=vm.createContext({window:{},console});
const scriptNames=['compiled_source_cp167.js','battle85_data.js','battle85.js',
 'combat_rules_cp168.js','original_combat_cp168.js'];
for(const f of scriptNames)vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
const w=ctx.window,s=w.SOURCE_BATTLE85, Rules=w.WING_COMBAT_RULES_CP168;
const Runner=w.OriginalCombatCP168.OriginalCombat168;
const build=()=>new Runner(s,Rules,w.SourceBattle85);
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
let cases=0;const check=(fn)=>{fn();cases++;};
check(()=>assert.equal(Rules.original_dcr_sha256,w.WING_LINGO_CP167.provenance.original_dcr_sha256));
check(()=>assert.equal(Rules.scripts.weapon.sha256,w.WING_LINGO_CP167.weapon_button_source_sha256));
for(const meta of Object.values(Rules.scripts))check(()=>assert.equal(hash(fs.readFileSync(path.resolve(__dirname,'..',meta.path))),meta.sha256));

const WM=['LASER','GUN','SWORD'];const rock=[['LASER','SWORD'],['GUN','LASER'],['SWORD','GUN']];
const roll={LASER:1,SWORD:2,GUN:3};
const nextWinner=(wp,wb,attack)=>attack==='NONE'?'bot':
 wp===wb?'tie':rock.some(([a,b])=>a===wp&&b===wb)?'gundam':'bot';
function expectedDelta(winner,attack){
 if(winner==='tie')return [0,0];
 if(winner==='gundam')return [0,attack==='ATTACK'?-2:0];
 return [attack==='ATTACK'?-2:attack==='DEFEND'?-1:-3,0];
}
// Exhaustive 3x3x3 weapon/attack combinations. For equal weapons the original
// Tie Tester executes first and sets DEFEND; ATTACK or NONE is not a reachable
// source route there, so require the same resulting tie for each input label.
for(const wp of WM)for(const wb of WM)for(const attack of ['ATTACK','DEFEND','NONE']){
 check(()=>{
  const x=build();x.begin({playerSprite:91,botSprite:105});
  const selected=x.selectWeapon(wp,roll[wb]);
  assert.equal(selected.gGundamWeapon,wp);assert.equal(selected.gBotWeapon,wb);
  if(wp===wb){const z=x.tieTesterExitFrame();assert.equal(z.battle.winner,'tie');assert.equal(z.battle.attack,'DEFEND');
   assert(z.stage_effects_NOT_executed.some(y=>y.op==='go'&&y.target==='winner'));
  }else{
   x.attackScriptNew();
   if(attack==='NONE')for(let i=0;i<21;i++)x.attackExitFrameStep();
   else x.attackButtonMouseDown(attack);
  }
  assert.equal(x.phase,'RESOLVED');
  const winner=wp===wb?'tie':nextWinner(wp,wb,attack),stance=wp===wb?'DEFEND':attack;
  assert.equal(x.result.winner,winner);
  const [dp,db]=expectedDelta(winner,stance);
  assert.equal(x.result.playerDelta,dp);assert.equal(x.result.botDelta,db);
  assert.equal(x.session.gArmorList[0],4+dp);assert.equal(x.session.gArmorList[14],5+db);
  assert.equal(x.session.gTurn,1);
  assert.equal(x.result.displayName,'TREIZE');
  assert.equal(x.result.native_stage_effects_executed,false);
 });
}
// Portrait / opponent mapping is exact per the original BATTLEINIT branches.
for(let p=91;p<=95;p++)for(let bot=96;bot<=106;bot++){
 check(()=>{
  const a=build(),r=a.begin({playerSprite:p,botSprite:bot});
  const pn=s.original_roster[p-91],bn=s.original_roster[bot-91];
  assert.equal(a.session.playerName,pn);assert.equal(a.session.botName,bn);
  assert.equal(a.session.pilotName,Rules.pilot_by_unit[pn]);
  const sourceArt=Object.keys(Rules.bot_sprite_art).find(k=>Rules.bot_sprite_art[k].includes(bot));
  assert.equal(r.original_sprite_art,sourceArt);
  assert(r.stage_effects_NOT_executed.some(e=>e.sprite===4&&e.member===sourceArt));
 });
}
// Six original named artwork overrides. No attempts to fake special graphics.
for(const special of Rules.special_weapon_art){
 check(()=>{
  const p=s.original_roster.indexOf(special.unit)+91,b=s.original_roster.indexOf(special.unit)+91;
  const x=build();x.begin({playerSprite: special.unit==='TALLGEESE'?91:p,
   botSprite: special.unit==='TALLGEESE'?105:96});
  const pick=x.selectWeapon(special.unit==='TALLGEESE'?'LASER':special.weapon,
    special.unit==='TALLGEESE'?roll[special.weapon]:1);
  assert(pick.stage_effects_NOT_executed.some(e=>e.op==='set_sprite_member'
    &&e.sprite===(special.unit==='TALLGEESE'?6:5)&&e.member===special.cast_member));
 });
}
// Armor neutralization: source toggles the turn and sends BattleOver to sprite 51.
check(()=>{
 const armor=Array.from(s.original_armor);armor[14]=1;const a=build();
 a.begin({playerSprite:91,botSprite:105,armor,gTurn:1,gStratCycle:5});
 a.selectWeapon('LASER',2);a.attackScriptNew();const out=a.attackButtonMouseDown('ATTACK');
 assert.equal(out.battle.winner,'gundam');assert.equal(out.battle.botAfter,-1);
 assert.equal(out.battle.gTurn,-1);assert.equal(out.battle.gStratCycle,6);
 assert.equal(out.battle.winnerText,'TREIZE has been neutralized');
 assert(out.stage_effects_NOT_executed.some(x=>x.op==='sendSprite'&&x.sprite===51&&x.method==='BattleOver'));
 assert(out.stage_effects_NOT_executed.some(x=>x.op==='set_sprite_member'&&x.sprite===6&&x.member==='Explosions2'));
 const plan=a.backToGridSourcePlan({BotToGoBack:105,PreBattlePos:28});
 assert.equal(plan.applied,false);assert.equal(plan.stage_effects_NOT_executed[0].target,'GridPlay');
 assert(plan.tail_REQUIRES_Director_go_continuation_validation.some(x=>x.op==='call'&&x.method==='Ozmove'));
});
check(()=>{
 const armor=Array.from(s.original_armor);armor[0]=1;const a=build();
 a.begin({playerSprite:91,botSprite:96,armor,gTurn:-1,gStratCycle:4});
 a.selectWeapon('SWORD',1);a.attackScriptNew();const out=a.attackButtonMouseDown('DEFEND');
 assert.equal(out.battle.winner,'bot');assert.equal(out.battle.playerAfter,0);
 assert.equal(out.battle.gTurn,1);assert.equal(out.battle.gStratCycle,4);
 assert.equal(out.battle.winnerText,'HEERO has been neutralized');
 assert(out.stage_effects_NOT_executed.some(x=>x.sprite===5&&x.member==='Explosions2'));
});
check(()=>{
 const a=build();a.begin({playerSprite:91,botSprite:96});a.selectWeapon('GUN',2);
 a.attackScriptNew();for(let n=0;n<20;n++){
  const z=a.attackExitFrameStep();assert.equal(z.will_call_battle,false);
  assert.equal(a.phase,'ATTACK_SELECTION');
 }
 const z=a.attackExitFrameStep();assert.equal(a.phase,'RESOLVED');
 assert.equal(z.battle.attack,'NONE');assert.equal(z.battle.playerDelta,-3);
 assert.deepEqual(Array.from(z.stage_effects_NOT_executed.slice(-2).map(x=>x.op)),['sendAllSprites','go']);
});
// Exact post-battle checkbox effect routes, including native bot-mover rollback.
check(()=>{
 const a=build();a.begin({playerSprite:91,botSprite:96,gTurn:-1,gStratCycle:4});
 a.selectWeapon('GUN',1);a.attackScriptNew();a.attackButtonMouseDown('DEFEND');
 const retry=a.continueFightClick('Checkbox2');
 assert.equal(retry.route,'WeaponSelect');
 assert.equal(a.session.gTurn,-1);
 const end=a.continueFightClick('Checkbox3',{BotToGoBack:96});
 assert.equal(end.gTurn,1);assert.equal(end.gStratCycle,3);
 assert(end.stage_effects_NOT_executed.some(x=>x.op==='go'&&x.target==='the frame + 1'));
});
// Strict failure semantics: never add fallback weapons, damage, guesses or duplicate battle hits.
check(()=>{
 const a=build();a.begin({playerSprite:91,botSprite:96});
 let before=JSON.stringify(a.snapshot());
 assert.throws(()=>a.selectWeapon('LASER',4),/random\(3\)/);
 assert.equal(JSON.stringify(a.snapshot()),before);
 assert.throws(()=>a.selectWeapon('beam',1),/cast member/);
 assert.equal(JSON.stringify(a.snapshot()),before);
 a.selectWeapon('GUN',1);a.attackScriptNew();
 before=JSON.stringify(a.snapshot());
 assert.throws(()=>a.attackButtonMouseDown('DEFENDISH'),/ATTACK\/DEFEND/);
 assert.equal(JSON.stringify(a.snapshot()),before);
 a.attackButtonMouseDown('ATTACK');before=JSON.stringify(a.snapshot());
 assert.throws(()=>a.attackButtonMouseDown('ATTACK'),/wrong event order/);
 assert.equal(JSON.stringify(a.snapshot()),before);
});
// Preserved scripts and existing candidate renderer are not modified.
const baseline=path.resolve(__dirname,'../../Gundam_Wing_CP167_Original_Lingo_Source_Port');
if(fs.existsSync(baseline)){
 const walk=(folder,prefix='')=>fs.readdirSync(folder,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(path.join(folder,x.name),prefix+x.name+'/'):[prefix+x.name]);
 const cp167Files=walk(baseline);
 for(const name of cp167Files){
  if(name==='android_studio/app/src/main/assets/index.html')continue;
  check(()=>assert.equal(hash(fs.readFileSync(path.join(baseline,name))),
    hash(fs.readFileSync(path.resolve(__dirname,'..',name))),'CP167 original altered: '+name));
 }
}
const html=fs.readFileSync(path.join(base,'index.html'),'utf8');
check(()=>assert(html.indexOf('combat_rules_cp168.js')<html.indexOf('original_combat_cp168.js')));
check(()=>assert(html.indexOf('original_combat_cp168.js')<html.indexOf('original_combat_cp168_ui.js')));
for(const f of scriptNames)check(()=>new vm.Script(fs.readFileSync(path.join(base,f),'utf8')));
console.log('PASS CP168:',cases,'independent checks, 27 weapon/stance cases, 55 pilot/enemy mappings, 6 native artwork overrides, kill/draw/timeout and no-mutation regressions.');
