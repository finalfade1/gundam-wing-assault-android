/* CP168 — an explicit manual source-handler exercise in the existing Android research app.
   No clock, RNG, cinematic/audio playback, or Director side effect is fabricated. */
(function(){'use strict';
const el=id=>document.getElementById(id);
const root=window,source=root.SOURCE_BATTLE85,rules=root.WING_COMBAT_RULES_CP168;
const Runtime=root.OriginalCombatCP168.OriginalCombat168;
const player=el('cp168Player'),bot=el('cp168Bot'),rand=el('cp168Roll'),weapon=el('cp168Weapon');
const attack=el('cp168Attack'),feed=el('cp168Output'),state=el('cp168State');
let game=new Runtime(source,rules,root.SourceBattle85);
for(let slot=91;slot<=106;slot++){
 const o=document.createElement('option');o.value=slot;
 o.textContent=slot+' · '+source.original_roster[slot-91];
 (slot<=95?player:bot).append(o);
}
const write=x=>{feed.textContent=JSON.stringify(x,null,2);state.textContent='Source handler phase: '+game.phase;};
const fire=(operation)=>{
 try{const rec=operation();window.dispatchEvent(new CustomEvent('cp168-source-record',{detail:{record:rec}}));write({status:'SOURCE_HANDLER_EXECUTED_AS_ANDROID_JS',
     director_stage_mutations_applied:false,last:rec,
     current_result:game.snapshot().result});}
 catch(err){write({status:'BLOCKED_NO_MUTATION',message:err.message,current_phase:game.phase});}
};
el('cp168Begin').addEventListener('click',()=>fire(()=>game.begin({playerSprite:Number(player.value),botSprite:Number(bot.value)})));
el('cp168Select').addEventListener('click',()=>fire(()=>game.selectWeapon(weapon.value,Number(rand.value))));
el('cp168Tie').addEventListener('click',()=>fire(()=>game.tieTesterExitFrame()));
el('cp168AttackNew').addEventListener('click',()=>fire(()=>game.attackScriptNew()));
el('cp168AttackClick').addEventListener('click',()=>fire(()=>game.attackButtonMouseDown(attack.value)));
el('cp168Timeout').addEventListener('click',()=>fire(()=>{
 let r=null;for(let n=0;n<21;n++){r=game.attackExitFrameStep();if(game.phase==='RESOLVED')break;}return r;
}));
el('cp168GridPlan').addEventListener('click',()=>fire(()=>game.backToGridSourcePlan({BotToGoBack:Number(bot.value),PreBattlePos:21})));
el('cp168Continue').addEventListener('click',()=>fire(()=>game.continueFightClick('Checkbox3',{BotToGoBack:Number(bot.value)}))); 
el('cp168Reset').addEventListener('click',()=>fire(()=>game.reset()));
el('cp168Trace').addEventListener('click',()=>write(game.snapshot()));
state.textContent='Source handler phase: '+game.phase;
root.CP168_SourceHandler_UI={get game(){return game;}};
})();
