// CP167 source-to-runtime consistency check, runs offline with Node 18+.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const base=path.resolve(__dirname,'../android_studio/app/src/main/assets');
const window={};let ctx=vm.createContext({window,console});
for(const f of ['compiled_source_cp167.js','battle85_data.js','strategy86_data.js']){
 vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
}
const c=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../SOURCE_PORT_CP167_VALIDATION.json'),'utf8'));
const original=window.WING_LINGO_CP167;
assert.equal(original.provenance.original_dcr_sha256,c.original_dcr_sha256);
assert.equal(original.original_roster.length,16);
assert.equal(original.original_armor.length,16);
assert.deepEqual(Array.from(original.possible_offsets),[1,-1,-10,-9,9,10]);
assert.equal(Object.keys(original.strategies).length,7);
assert.equal(window.SOURCE_BATTLE85.original_roster,original.original_roster);
assert.equal(window.SOURCE_BATTLE85.original_armor,original.original_armor);
assert.equal(window.SOURCE_STRATEGY86.strategies,original.strategies);
const movie=fs.readFileSync(path.resolve(__dirname,'../original_lingo/Scripts/MovieScript 1 - Start Script.ls'));
const crypto=require('node:crypto');const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
assert.equal(sha(movie),c.source_movie_script_sha256);
const weapon=fs.readFileSync(path.resolve(__dirname,'../original_lingo/Scripts/BehaviorScript 15 - WeaponButtonScript.ls'));
assert.equal(sha(weapon),c.source_weapon_script_sha256);
const html=fs.readFileSync(path.join(base,'index.html'),'utf8');
assert(html.indexOf('compiled_source_cp167.js')<html.indexOf('battle85_data.js'));
for(const f of ['compiled_source_cp167.js','battle85_data.js','strategy86_data.js','grid86.js','ai87.js'])new vm.Script(fs.readFileSync(path.join(base,f),'utf8'),{filename:f});
console.log('PASS CP167: preserved original source hashes, all seven exact Lingo strategies, roster, armor, AI/grid offsets and runtime source order.');
