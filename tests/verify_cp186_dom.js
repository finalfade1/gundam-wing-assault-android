'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const a=path.join(__dirname,'../android_studio/app/src/main/assets');
const html=fs.readFileSync(path.join(a,'index.html'),'utf8');
for(const s of ['source_weapon_init_cp185.js','source_weapon_init_cp185_ui.js','source_battle_continue_cp186.js','source_battle_continue_cp186_ui.js'])assert(html.includes('<script src="'+s+'"></script>'));
const events=new Map(),nodes={cp186Audit:{addEventListener(t,fn){events.set(t,fn)}},cp186Trace:{textContent:''}};
const ctx=vm.createContext({window:{},console,document:{getElementById:n=>nodes[n]||null}});
for(const f of ['data.js','behavior85_data.js','source_battle_continue_cp186.js','source_battle_continue_cp186_ui.js'])
 vm.runInContext(fs.readFileSync(path.join(a,f),'utf8'),ctx,{filename:f});
assert.equal(typeof events.get('click'),'function');events.get('click')();
const x=JSON.parse(nodes.cp186Trace.textContent);
assert.equal(x.checkpoint,186);assert.equal(x.sourceHandlerPortAvailable,true);
assert.equal(x.actualOriginalDirector7TimingCertified,false);
assert.equal(x.automaticResultScreenAdvanceCertified,false);
assert.equal(x.originalFlashScaleModeVerified,false);
assert.equal(x.nativeAndroidApkBuilt,false);
assert.equal(JSON.stringify(x.originalFrame149Bindings.map(y=>[y.slot,y.script])),JSON.stringify([[46,27],[47,28],[50,19],[51,19]]));
console.log('PASS CP186 DOM source audit safety + native score provenance');
