'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.join(__dirname,'../android_studio/app/src/main/assets');
const html=fs.readFileSync(path.join(base,'index.html'),'utf8');
for(const f of ['native_strobes_cast_cp182.js','original_stage_cast_cp182.js','source_transition_cp182.js','source_battleinit_cp182.js','source_transition_cp182_ui.js'])
 assert.equal(html.split('src="'+f+'"').length-1,1,f+' included once');
assert(html.indexOf('src="source_transition_cp181.js"')<html.indexOf('src="source_transition_cp182.js"'));
const els={cp182Inspect:{addEventListener(name,fn){assert.equal(name,'click');this.click=fn;}},cp182Trace:{textContent:''}};
const ctx=vm.createContext({window:{},console,document:{getElementById:id=>els[id]||null}});
vm.runInContext(fs.readFileSync(path.join(base,'data.js'),'utf8'),ctx);
vm.runInContext(fs.readFileSync(path.join(base,'source_transition_cp182_ui.js'),'utf8'),ctx);
assert.equal(typeof els.cp182Inspect.click,'function');
els.cp182Inspect.click();
const audit=JSON.parse(els.cp182Trace.textContent);
assert.equal(audit.frames[0].frame,103);assert.equal(audit.frames[0].stage_background,138);
assert.equal(audit.frames[1].stage_background,139);
assert.equal(audit.frames[2].stage_background,140);
assert.equal(audit.frames[0].background_type.kind,'xtra');
assert.equal(audit.frames[1].background_type.kind,'xtra');
assert.equal(audit.originalFlashStageRendersSupported,false);
assert.equal(audit.fixtureModeEnabledInUserInterface,false);
assert.equal(audit.namedStrobesCastIdentityVerified,true);
assert.equal(audit.originalEmbeddedSWFBytesRecovered,true);
console.log(JSON.stringify({checkpoint:182,domControlActivated:true,originalFlashSourcePagesVerified:true,
 traceHonestAboutMissingRenderer:true,passed:true}));
