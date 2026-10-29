/* Pure numerical model of the original Lingo MovieScript FindWinner. No stage side effects. */
(function(root){'use strict';
const W=new Set(['LASER','GUN','SWORD']),A=new Set(['ATTACK','DEFEND','NONE']);
function resolve(config,source){
 if(!source||!Array.isArray(source.original_armor)||source.original_armor.length!==16)throw Error('Native startit data missing');
 const w=String(config.playerWeapon||'').toUpperCase(),b=String(config.botWeapon||'').toUpperCase(),attack=String(config.attack||'').toUpperCase();
 if(!W.has(w)||!W.has(b)||!A.has(attack))throw Error('Battle globals incomplete or invalid; no invented defaults');
 const p=Number(config.playerIndex),op=Number(config.botIndex);
 if(!Number.isInteger(p)||p<1||p>5||!Number.isInteger(op)||op<6||op>16)throw Error('Original roster indices required');
 const armor=config.armor===undefined?source.original_armor.slice():config.armor.slice();
 if(armor.length!==16||armor.some(n=>!Number.isInteger(n)))throw Error('Bad 16-member original armor list');
 // Winner follows source assignment order, with case-insensitive Lingo `=` comparisons.
 let winner='bot';
 if(w===b)winner='tie';
 if(source.battle_rules.GUNDAM_beats.some(([x,y])=>x===w&&y===b))winner='gundam';
 if(attack==='NONE')winner='bot';
 let playerDelta=0,botDelta=0;
 if(winner==='gundam'&&attack==='ATTACK')botDelta=-2;
 if(winner==='bot'&&attack==='ATTACK')playerDelta=-2;
 if(winner==='bot'&&attack==='DEFEND')playerDelta=-1;
 if(winner==='bot'&&attack==='NONE')playerDelta=-3;
 // winner === tie -> zero deltas; source has this as the final assignment.
 const playerBefore=armor[p-1],botBefore=armor[op-1];
 armor[p-1]=playerBefore+playerDelta;armor[op-1]=botBefore+botDelta;
 return {winner,attack,playerWeapon:w,botWeapon:b,playerIndex:p,botIndex:op,
  playerName:source.original_roster[p-1],botName:source.original_roster[op-1],
  playerBefore,botBefore,playerDelta,botDelta,playerAfter:armor[p-1],botAfter:armor[op-1],
  playerNeutralized:armor[p-1]<=0,botNeutralized:armor[op-1]<=0,armor,
  case_insensitive_Lingo_eq:true,isolated_calculation_only:true,
  caveat:'Original FindWinner arithmetic only; sprite visibility, collision, score navigation, gTurn, sound and actual Director dispatch not emulated'};
}
root.SourceBattle85={resolve};
})(typeof window!=='undefined'?window:globalThis);
