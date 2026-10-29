/* In-memory DOM simulation of the *actual* CP171 UI JS. Not a WebView or device test. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const base=path.resolve(__dirname,'../android_studio/app/src/main/assets');
const ctx=vm.createContext({window:{},console});const w=ctx.window;
for(const f of ['data.js','behavior85_data.js','compiled_source_cp167.js','battle85_data.js','battle85.js','grid86.js',
 'combat_rules_cp168.js','original_combat_cp168.js','original_event_binding_cp169.js','source_encounter_bridge_cp170.js','source_touch_cp171.js'])
 vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
class FakeEl {
 constructor(tag='div',id=''){this.tag=tag;this.id=id;this.listeners={};this.children=[];this.value='';this.style={};this.textContent='';this.innerHTML='';this._rect={left:40,top:20,width:432,height:330};}
 addEventListener(name,handler){(this.listeners[name]??=[]).push(handler)}
 fire(name,evt={}){for(const f of this.listeners[name]||[])f({...evt,preventDefault(){},stopPropagation(){}})}
 append(c){this.children.push(c);if(c.innerHTML){for(const match of c.innerHTML.matchAll(/id="([^"]+)"/g))elems.set(match[1],new FakeEl('div',match[1]));}}
 replaceChildren(){this.children=[]}
 setAttribute(name,value){this[name]=value}
 getBoundingClientRect(){return this._rect}
 getContext(){return {clearRect(){},fillRect(){},strokeRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fillStyle:'',strokeStyle:'',font:'',lineWidth:1,textAlign:'',textBaseline:''}}
 get count(){return this.children.length}
}
const elems=new Map([['cp170SourceEncounter',new FakeEl('section','cp170SourceEncounter')],['cp170Random',new FakeEl('select','cp170Random')]]);
elems.get('cp170Random').value='2';
w.document={getElementById:id=>elems.get(id)||null,createElement:tag=>new FakeEl(tag)};
w.PointerEvent=function(){};w.eventHandlers={};w.addEventListener=(name,fn)=>(w.eventHandlers[name]??=[]).push(fn);
const grid=new w.SourceGrid86.Grid86(w.SOURCE_84,w.SOURCE_BATTLE85);
const combat=new w.OriginalCombatCP168.OriginalCombat168(w.SOURCE_BATTLE85,w.WING_COMBAT_RULES_CP168,w.SourceBattle85);
const bridge=new w.GundamSourceEncounterCP170.SourceEncounterBridge170(grid,combat,w.SOURCE_84,w.SOURCE_BEHAVIORS85);
for(let dest=35;dest<=38;dest++){if(grid.turn!==1)grid.manualResume(1);grid.select(93);grid.move(dest);for(let i=0;i<100&&grid.motion;i++)grid.tick();}
assert.equal(bridge.open({sourceTurn:1}).status,'SOURCE_ENCOUNTER_OPEN');
const bank={enabled:false,suspendCalls:0,suspend(){this.suspendCalls++}};
w.SourceAudio90_UI={bank};w.CP170_SOURCE_LAB={getBridge:()=>bridge,getGrid:()=>grid};
vm.runInContext(fs.readFileSync(path.join(base,'source_touch_cp171_ui.js'),'utf8'),ctx,{filename:'source_touch_cp171_ui.js'});
assert(w.CP171_SOURCE_TOUCH);const buttons=elems.get('cp171Buttons');assert.equal(buttons.count,3);
assert.equal(buttons.children.map(c=>c.textContent).join(','),'LASER · 30,SWORD · 31,GUN · 32');
const canvas=elems.get('cp171Canvas');assert(canvas.listeners.pointerdown&&canvas.listeners.pointerup);
// Both pointer and accessible button flows send exactly ONE native source call.
const evt=(id,x,y)=>({pointerId:id,clientX:x+40,clientY:y+20});
canvas.fire('pointerdown',evt(7,73,311));canvas.fire('pointerup',evt(7,73,311));
assert.equal(combat.phase,'WEAPON_SELECTED');assert.equal(combat.trace.filter(t=>t.handler==='WeaponButtonScript.mouseDown').length,1);
assert.equal(buttons.count,2);const attack=buttons.children.find(b=>b.textContent.includes('ATTACK'));assert(attack);attack.fire('click');
assert.equal(combat.phase,'RESOLVED');assert.equal(elems.get('cp171Commit').style.display,'block');
const before=grid.armor[8];elems.get('cp171Commit').fire('click');assert.equal(grid.armor[8],before-2);
assert.equal(elems.get('cp171Commit').style.display,'none');
// Pure window resize never opens another battle or audio instance.
for(const cb of w.eventHandlers.resize||[])cb();assert.equal(grid.armor[8],before-2);assert.equal(w.SourceAudio90_UI.bank,bank);
for(const cb of w.eventHandlers.pagehide||[])cb();assert.equal(bank.suspendCalls,1);
console.log(JSON.stringify({checkpoint:171,status:'PASS',simulated_dom_events:true,native_score_pointer_verified:true,touch_then_accessible_click:true,damage_once:true,fold_doesnt_replace_bank:true,real_browser:false}));
