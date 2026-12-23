/* Explicit isolated combat arithmetic sandbox. Not original stage runtime. */
(function(){'use strict';
const e=id=>document.getElementById(id),bridge=window.CP85_UI.bridge,source=window.SOURCE_BATTLE85;
let preview=null;
for(let i=1;i<=5;i++){const o=document.createElement('option');o.value=i;o.textContent=`${i}: ${source.original_roster[i-1]} (armor ${source.original_armor[i-1]})`;e('actor85').append(o);}
for(let i=6;i<=16;i++){const o=document.createElement('option');o.value=i;o.textContent=`${i}: ${source.original_roster[i-1]} (armor ${source.original_armor[i-1]})`;e('opponent85').append(o);}
function write(txt){e('battleResult85').textContent=txt;}
e('initState85').onclick=()=>{
 bridge.state.armor=source.original_armor.slice();bridge.state.gTurn=1;
 bridge.record({frame:window.CP84_UI.engine.frame,event:'MANUAL_STARTIT_VALUES',status:'MOCKED_CONTEXT',reason:'Copied verified 16 original startit armor values and initial turn; NOT invoked original startit handler'});
 preview=null;write('Local armor/turn model initialized from original startit literals. This does NOT place units on the grid.');
};
e('calculateBattle85').onclick=()=>{
 try {
  const p=e('playerWeapon85').value||bridge.state.gGundamWeapon;
  const b=e('opponentWeapon85').value||bridge.state.gBotWeapon;
  const a=e('battleAttack85').value||bridge.state.GundamAttack;
  preview=SourceBattle85.resolve({playerWeapon:p,botWeapon:b,attack:a,playerIndex:Number(e('actor85').value),botIndex:Number(e('opponent85').value),armor:bridge.state.armor},source);
  bridge.record({frame:window.CP84_UI.engine.frame,event:'ISOLATED_BATTLE_PREVIEW',status:'MODEL_ONLY',reason:'Original FindWinner point calculations. No Director sprite/event side effects.',winner:preview.winner,playerDelta:preview.playerDelta,botDelta:preview.botDelta});
  write(`MODEL ONLY — ${preview.playerName} vs ${preview.botName}\nWeapon: ${preview.playerWeapon} vs ${preview.botWeapon}; stance: ${preview.attack}\nResult: ${preview.winner}\n${preview.playerName} armor: ${preview.playerBefore} → ${preview.playerAfter}\n${preview.botName} armor: ${preview.botBefore} → ${preview.botAfter}\nNeutralized? player=${preview.playerNeutralized}, bot=${preview.botNeutralized}\n\nNo stage navigation, sounds, AI or sprite updates have been performed.`);
 } catch(err){preview=null;write(`BLOCKED: ${err.message}`);}
};
e('commitBattle85').onclick=()=>{
 if(!preview){write('BLOCKED: calculate a valid model result before committing.');return;}
 if(!bridge.state.armor){write('BLOCKED: initialize the LOCAL armor model explicitly first.');return;}
 const present=bridge.state.armor;
 if(present[preview.playerIndex-1]!==preview.playerBefore||present[preview.botIndex-1]!==preview.botBefore){preview=null;write('BLOCKED: armor model changed since preview; recalculate.');return;}
 bridge.state.armor=preview.armor.slice();
 bridge.record({frame:window.CP84_UI.engine.frame,event:'LOCAL_ARMOR_COMMIT',status:'MOCKED_CONTEXT',reason:'Committed ONLY original formula damage in local sandbox, not original movie',player:preview.playerIndex,bot:preview.botIndex});
 write(`Local test model updated: ${preview.playerName} ${preview.playerAfter}, ${preview.botName} ${preview.botAfter}.\nNot applied to original Director score sprite attributes.`);
 preview=null;
};
})();
