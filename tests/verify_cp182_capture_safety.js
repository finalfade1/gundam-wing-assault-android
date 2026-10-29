'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.join(__dirname,'../android_studio/app/src/main/assets');
const context=vm.createContext({window:{},console});
for(const f of ['source_transition_cp181.js','original_stage_cast_cp182.js','source_transition_cp182.js'])
 vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),context,{filename:f});
const w=context.window,tests=[];
function run(label,fn){fn();tests.push(label);console.log('PASS',label);}
function runtime(){const ports=new Map(),halted=[];return {ports,halted,
  registerFrameScript(c,m,n,f){ports.set(`${c}:${m}:${n}`,f);},
  _block(code,opts){const stop={status:'BLOCKED',code,...opts};halted.push(stop);return stop;}};}
const PIXEL_COUNT=432*330*4;
const pixels=new Uint8ClampedArray(PIXEL_COUNT);for(let i=0;i<PIXEL_COUNT;i++)pixels[i]=(i*13)%256;
const native={width:432,height:330,format:'RGBA8888',pixels,provenance:'UNIT_TEST_ONLY_NON_ORIGINAL',isTestFixture:true};
const cast={name:'Strobes',verifiedExistence:true,storage:new Map(),
 slotOccupied(n){return this.storage.has(n);},memberCount(){return this.storage.size;},moveBitmap(n,x){assert(!this.storage.has(n));this.storage.set(n,Uint8Array.from(x));}};
function setup({snapshotProvider=null,castProvider=null}={}){
 const e=runtime(),t=new w.GundamSourceTransitionCP182.SourceTransition182(e,{snapshotProvider,castProvider}).register();
 const state={};e.ports.get('2:23:new')({frame:103},state);return {e,t,state};
}
run('Recovered ConvertTopict source initializes once',()=>{
 const {e,t,state}=setup();assert.equal(t.gStobeN,0);
 assert.equal(state.created,true);assert.equal(e.halted.length,0);
});
run('Missing native Flash stage stops before bitmap or counter mutation',()=>{
 const {e,t,state}=setup();const r=e.ports.get('2:23:exitFrame')({frame:103},state);
 assert.equal(r.code,'ORIGINAL_FLASH_XTRA_STAGE_PIXELS_NOT_IMPLEMENTED');
 assert.equal(t.gStobeN,0);assert.equal(t.stageCast.slots.size,0);
});
run('Missing named Strobes cast does not create an imaginary cast',()=>{
 const {e,t,state}=setup({snapshotProvider:({frame})=>({...native,frame})});
 const r=e.ports.get('2:23:exitFrame')({frame:103},state);
 assert.equal(r.code,'ORIGINAL_NAMED_STROBES_CAST_UNAVAILABLE');assert.equal(t.gStobeN,0);
});
run('Wrong native Stage dimensions and missing pixel bytes refuse source commit',()=>{
 for(const bad of [{...native,width:431},{...native,pixels:new Uint8Array(3)},
  {...native,provenance:''},{...native,frame:104}]){
  const {e,t,state}=setup({snapshotProvider:()=>bad,castProvider:()=>cast});
  assert.equal(e.ports.get('2:23:exitFrame')({frame:103},state).status,'BLOCKED');
  assert.equal(t.gStobeN,0);assert.equal(t.stageCast.captures.length,0);
 }
});
run('Bitmap copy and source-ordered cast slot 1 and 2 are independent',()=>{
 const local={...cast,storage:new Map()};
 const {e,t,state}=setup({snapshotProvider:({frame})=>({...native,frame}),castProvider:()=>local});
 for(const n of [103,104]){
  e.ports.get('2:23:exitFrame')({frame:n},state);
  assert.equal(t.gStobeN,n-102);
 }
 assert.equal(t.stageCast.captures.length,2);
 assert.deepEqual(Array.from(t.stageCast.captures,x=>x.unusedOriginalN),[1,2]);
 assert.deepEqual([...t.stageCast.slots.keys()],[1,2]);
 assert.equal(local.storage.size,2);assert.notStrictEqual(local.storage.get(1),local.storage.get(2));
 const v=local.storage.get(1)[14];pixels[14]^=255;
 assert.equal(local.storage.get(1)[14],v,'Cast pixels not shared with source mutable buffer');
 assert.equal(t.stageCast.originalPixelsCertified,false);
});
run('Duplicate frame call cannot silently create a third image',()=>{
 const local={...cast,storage:new Map()};
 const {e,t,state}=setup({snapshotProvider:({frame})=>({...native,frame}),castProvider:()=>local});
 e.ports.get('2:23:exitFrame')({frame:103},state);
 assert.throws(()=>e.ports.get('2:23:exitFrame')({frame:103},state),/LIFETIME_DRIFT/);
 assert.equal(t.stageCast.slots.size,1);
});
console.log(JSON.stringify({checkpoint:182,tests:tests.length,passed:true,
 authenticNativeDirectorStagePixels:false,syntheticFixtureOnly:true}));
