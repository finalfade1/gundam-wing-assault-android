/* CP87 source-ordered battle continuation model: observation, never Director playback. */
(function(root){'use strict';
const block=(code)=>({status:'BLOCKED',code});
function plan(context){
 if(!context||![1,-1].includes(context.turn)||!context.encounter||!Array.isArray(context.armor)||context.armor.length!==16)return block('SOURCE_BATTLE_CONTEXT_REQUIRED');
 const {turn,encounter,armor}=context,gun=encounter.player,bot=encounter.bot,mover=encounter.initiator;
 if(!Number.isInteger(gun)||gun<91||gun>95||!Number.isInteger(bot)||bot<96||bot>106||![gun,bot].includes(mover))return block('ORIGINAL_BATTLE_SLOTS_REQUIRED');
 const gunA=armor[gun-91],botA=armor[bot-91];
 if(!Number.isFinite(gunA)||!Number.isFinite(botA)||!Number.isInteger(encounter.entryFrom))return block('ARMOR_AND_PREBATTLEPOS_REQUIRED');
 const plan=[{op:'go',label:'GridPlay',source:'Back to the grid Script.exitFrame'},
  {op:'updateStage',source:'Back to the grid Script.exitFrame',runtime_order_unverified:true}];
 // BotToGoBack is the actor who MOVED to start the battle, stored by Checkforbattle.
 if(mover===gun && botA>0)plan.push({op:'sendSprite.startmoving',actor:mover,dest:encounter.entryFrom,reason:'player mover returns if bot survived'});
 if(mover===bot && gunA>0)plan.push({op:'sendSprite.startmoving',actor:mover,dest:encounter.entryFrom,reason:'bot mover returns if Gundam survived'});
 if((gunA<=0||botA<=0)&&turn===-1)plan.push({op:'Ozmove',reason:'neutralization && bot turn',scheduler_unverified:true});
 if(armor.slice(5).every(x=>x<=0))plan.push({op:'go',label:'GundamWin',reason:'all bots neutralized'});
 if(armor.slice(0,5).every(x=>x<=0))plan.push({op:'go',label:'BotWin',reason:'all players neutralized'});
 return {status:'PLAN_ONLY',source:'Back to the grid Script.exitFrame',original_runtime_executed:false,context:{gun,bot,mover,turn,gunA,botA},operations:plan,warnings:['go(GridPlay) occurs BEFORE follow-up effects in source; Director go() scheduling may change their reachability','BattleOver timing, checkbox choice and gTurn reversal remain separate event-dependent paths']};
}
function checkbox3(context){if(!context||![1,-1].includes(context.turn)||!context.encounter)return block('CHOICE_CONTEXT_REQUIRED');const e=context.encounter;
 return {status:'PLAN_ONLY',source:'Continue Fight script.mouseDown Checkbox3',operations:[...(e.initiator===e.bot?[{op:'gStratCycle-=1'}]:[]),{op:'gTurn*=-1',value:-context.turn},{op:'go',to:'the frame+1'}],original_runtime_executed:false};}
root.SourceContinuation87={plan,checkbox3};
})(typeof window!=='undefined'?window:globalThis);
