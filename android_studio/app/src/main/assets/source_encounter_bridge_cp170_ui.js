/* CP170 opt-in bridge on the EXISTING CP86 grid + EXISTING CP168 source logic.
 * Source-labeled research controls; original Director automatic navigation is NOT run.
 */
(function(){'use strict';
const el=id=>document.getElementById(id),grid=window.CP86_UI?.model;
const out=el('cp170Output');let bridge=null;
// CP171 exposes the SAME original CP170 encounter instance to source-bound touchscreen controls.
// Do not instantiate another combat engine, RNG, damage calculation or state manager.
window.CP170_SOURCE_LAB={getBridge:()=>bridge,getGrid:()=>grid};
const Engine=window.OriginalCombatCP168?.OriginalCombat168;
const Bridge=window.GundamSourceEncounterCP170?.SourceEncounterBridge170;
function write(r){out.textContent=JSON.stringify({cp170:r,current_native_collision:grid?.encounter||null,
  currently_verified_armor:grid?.armor||null,Director_go_executed:false},null,2);
 window.CP86_UI?.renderUI();
 if(typeof window.dispatchEvent==='function'&&typeof window.Event==='function')window.dispatchEvent(new window.Event('gundam:cp170-source-state'));}
function call(fn){try{write(fn());}catch(e){write({status:'BLOCKED',code:'SOURCE_PORT_EXCEPTION',reason:e.message});}}
function keepSourceLabIsolated(){
 if(window.CP88_UI?.scheduler?.pending||window.CP88_UI?.scheduler?.retreat)throw Error('Previous CP88 continuation is pending; finish or reset that research session first.');
}
el('cp170Open').addEventListener('click',()=>call(()=>{
 keepSourceLabIsolated();
 if(!grid?.encounter)return {status:'BLOCKED',code:'REACH_REAL_NATIVE_CP86_COLLISION_FIRST'};
 const source=window.SOURCE_BATTLE85;
 if(!Engine||!Bridge)return {status:'BLOCKED',code:'SOURCE_MODULE_MISSING'};
 const combat=new Engine(source,window.WING_COMBAT_RULES_CP168,window.SourceBattle85);
 const next=new Bridge(grid,combat,window.SOURCE_84,window.SOURCE_BEHAVIORS85);
 const result=next.open({sourceTurn:Number(el('cp170SourceTurn').value)});
 if(result.status==='SOURCE_ENCOUNTER_OPEN')bridge=next;
 return result;
}));
el('cp170WeaponButton').addEventListener('click',()=>call(()=>bridge?bridge.weapon(Number(el('cp170WeaponChannel').value),Number(el('cp170Random').value)):{status:'BLOCKED',code:'OPEN_FIRST'}));
el('cp170Resolve').addEventListener('click',()=>call(()=>{
 if(!bridge)return {status:'BLOCKED',code:'OPEN_FIRST'};
 const isTie=bridge.combat.session?.gGundamWeapon===bridge.combat.session?.gBotWeapon;
 return bridge.resolve(isTie?{}:{stanceChannel:Number(el('cp170AttackChannel').value)});
}));
el('cp170Commit').addEventListener('click',()=>call(()=>{
 keepSourceLabIsolated();return bridge?bridge.commit():{status:'BLOCKED',code:'OPEN_FIRST'};
}));
el('cp170Inspect').addEventListener('click',()=>call(()=>bridge?bridge.snapshot():{status:'BLOCKED',code:'OPEN_FIRST'}));
write({status:'READY',note:'Move original CP86 units into a real encounter, then OPEN. No game state is fabricated.'});
})();
