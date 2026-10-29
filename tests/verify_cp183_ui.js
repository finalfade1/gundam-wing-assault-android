'use strict';
const assert=require('assert');const fs=require('fs');const p=require('path');
const base=p.join(__dirname,'..','android_studio/app/src/main/assets');
const html=fs.readFileSync(p.join(base,'index.html'),'utf8');
assert.strictEqual((html.match(/id="cp183FlashRender"/g)||[]).length,1);
for(const name of ['original_s1_cp183.png','original_s2_cp183.png','original_frame103_source_geometry_cp183.png','original_frame104_source_geometry_cp183.png']) {
 assert(fs.existsSync(p.join(base,name)),'missing original rendered resource '+name);
 assert(html.includes('src="'+name+'"'),'preview not wired '+name);
}
assert(html.includes('not a Director 7 pixel parity certificate'));
assert(html.includes('does not replace CP182'));
assert(html.includes('Strobes is the original internal cast #4'));
for(const js of ['source_transition_cp182.js','source_battleinit_cp182.js','source_transition_cp181.js','director_guard_reentrancy_cp180.js']) assert(html.includes('src="'+js+'"'));
console.log('PASS: original s1/s2 stage previews, corrected CP181 cast UI note, preserved previous runtime');
