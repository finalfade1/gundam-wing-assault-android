'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const A=path.join(__dirname,'../android_studio/app/src/main/assets');
const markup=fs.readFileSync(path.join(A,'index.html'),'utf8');
for(const s of ['source_weapon_init_cp185.js','source_weapon_init_cp185_ui.js'])assert(markup.includes('<script src="'+s+'"></script>'));
const events=new Map(),nodes={cp185Audit:{addEventListener(t,f){events.set(t,f)}},cp185Trace:{textContent:''}};
const c=vm.createContext({window:{},console,document:{getElementById:n=>nodes[n]||null}});
for(const f of ['data.js','behavior85_data.js','source_handler_catalog_cp175.js','source_weapon_init_cp185.js','source_weapon_init_cp185_ui.js'])
 vm.runInContext(fs.readFileSync(path.join(A,f),'utf8'),c,{filename:f});
assert.equal(typeof events.get('click'),'function');events.get('click')();
const x=JSON.parse(nodes.cp185Trace.textContent);
assert.equal(x.originalSourceBindingsVerified,true);
assert.equal(x.stageEffectsRendered,false);
assert.equal(x.automaticDirectorBattleCompletionVerified,false);
assert.deepEqual(Array.from(x.sourceRecords,row=>[row.frame,row.script,row.slots.length]),[[114,8,2],[114,15,3],[130,17,2],[130,19,1]]);
console.log('PASS CP185 DOM source binding inventory and research safety labels');
