'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assets=path.join(__dirname,'../android_studio/app/src/main/assets');
const html=fs.readFileSync(path.join(assets,'game_cp192.html'),'utf8');
const java=fs.readFileSync(path.join(__dirname,'../android_studio/app/src/main/java/org/finalfade1/wingassault/source/MainActivity.java'),'utf8');
const refs=[...html.matchAll(/<script src="([^"]+)"/g)].map(a=>a[1]);
assert.equal(refs.at(-1),'source_game_cp192_ui.js');
assert.equal(refs.filter(x=>x==='source_game_cp190.js').length,1);assert.equal(refs.filter(x=>x==='source_encounter_lifecycle_cp191.js').length,1);
assert(refs.indexOf('data.js')<refs.indexOf('source_game_cp192_ui.js'));
assert(refs.indexOf('source_post_battle_tail_cp189.js')<refs.indexOf('source_game_cp190.js'));
assert(refs.indexOf('source_game_cp190.js')<refs.indexOf('source_encounter_lifecycle_cp191.js'));
assert(refs.indexOf('source_encounter_lifecycle_cp191.js')<refs.indexOf('source_game_cp192_ui.js'));
for(const n of refs)assert(fs.existsSync(path.join(assets,n)),'Missing gameplay script '+n);
assert.match(java,/webView\.loadUrl\(ASSET_PREFIX \+ "game_cp192\.html"\)/);
assert.match(java,/GundamSourceGameCP192_UI.*suspend/);
assert.match(html,/href="index\.html"/);
assert.match(html,/id="researchConsent"/);
assert.match(html,/Experimental|experimental/i);
// Small DOM harness tests the game shell startup controls without a browser
// that is unavailable in the CI sandbox. Full canvas and Android rendering remain untested.
const nodeIds=[...html.matchAll(/id="([A-Za-z0-9_]+)"/g)].map(x=>x[1]);
assert.equal(new Set(nodeIds).size,nodeIds.length,'Duplicate HTML id');
const elements={};const handlers={};
for(const id of nodeIds){elements[id]={id,textContent:'',hidden:['gameControls','err'].includes(id),disabled:id==='startGame',
 checked:false,children:[],style:{},addEventListener(type,fn){handlers[id+':'+type]=fn;},
 replaceChildren(...x){this.children=x;},getBoundingClientRect(){return {left:0,top:0,width:432,height:330}},
 getContext(){return ctx}};}
const ctx={fillRect(){},beginPath(){},ellipse(){},fill(){},stroke(){},arc(){},save(){},restore(){},
 fillText(){},drawImage(){},createImageData(){return {data:new Uint8Array(432*330*4)}},putImageData(){}};
class FakeEngine{
 constructor(){this.frame=1;this.ctx=ctx;}render(){}setFrame(f){this.frame=f;this.render();}drawLayer(){}}
let started=0;
class FakeSourceGame{
 constructor(opts){assert.equal(opts.researchCompatibility,true);this.boot={grid:{motion:null},globals:{}};this.field={stage:{layers:new Map()}};
 this.events=[];this.battleCount=0;this.bridge={committed:false};this.return189=null;this.runtime={};}
 start(){started++;return this.state();}
 state(){return {frame:89,mode:'GRID',turn:1,motion:null,selected:null,legal:[],units:[],returnCompleted:false,
 damageCommitted:false,halted:null,battlesOpened:0,completedBattles:0};}
 audit(){return {checkpoint:192,events:[{frame:89}]};}
}
let nativeTrace='', acceptNativeExport=true; const fakeWindow={innerWidth:900,innerHeight:600,devicePixelRatio:2,
 LocalDiagnosticExport:{exportSourceTrace(trace){nativeTrace=trace;return acceptNativeExport;}},
 SOURCE_84:{frames:{'89':[]}},SourceEngine84:{Engine84:FakeEngine},
 GundamSourceGameCP191:{SourceGame191:FakeSourceGame},
 SOURCE_AUDIO89:{},SOURCE_PCM90:{},SourceAudio90:{SoundBank90:class {constructor(){this.enabled=false;}stopAll(){}suspend(){}}},
 addEventListener(){},document:{getElementById:id=>elements[id],createElement(tag){return {tag,textContent:'',
 onclick:null,className:''};}}};
const sandbox={window:fakeWindow,document:fakeWindow.document,console,Uint8Array,navigator:{userAgent:'CP192 test WebView'},Date,
 setTimeout:()=>42,clearTimeout:()=>{},Blob:class {},URL:{createObjectURL:()=>'',revokeObjectURL:()=>{}},Image:class {}};
vm.runInNewContext(fs.readFileSync(path.join(assets,'source_game_cp192_ui.js'),'utf8'),sandbox,{filename:'source_game_cp192_ui.js'});
assert.equal(elements.startGame.disabled,true);
elements.researchConsent.checked=true;handlers['researchConsent:change']();
assert.equal(elements.startGame.disabled,false);
handlers['startGame:click']();
assert.equal(started,1);assert.equal(elements.setup.hidden,true);assert.equal(elements.gameControls.hidden,false);
assert.equal(elements.phaseBadge.textContent,'GRID');
assert.match(elements.instruction.textContent,/Tap a friendly unit/);
assert.equal(typeof fakeWindow.GundamSourceGameCP192_UI.suspend,'function');
handlers['exportButton:click']();
assert(nativeTrace.length>100,'Android export bridge not invoked');
const exported=JSON.parse(nativeTrace);
assert.equal(exported.format,'FINALFADE1_WINGASSAULT_SOURCE_TRACE_CP192');
assert.equal(exported.checkpoint,192);
assert.equal(exported.researchMode,true);
assert.equal(exported.directorRuntimeCertified,false);
assert.equal(exported.audit.checkpoint,192);
assert.equal(exported.viewport.devicePixelRatio,2);
assert.match(elements.instruction.textContent,/Android.*Save dialog/);
assert.match(java,/ACTION_CREATE_DOCUMENT/);
assert.match(java,/exportSourceTrace\(String json\)/);
assert.match(java,/MAX_SOURCE_TRACE_BYTES = 8_000_000/);
assert.match(java,/payload\.optInt\("checkpoint"\) != 192/);
assert.match(java,/requestCode != REQUEST_SOURCE_TRACE_CP192/);
assert.match(html,/Export trace \(Android Save dialog\)/);
assert.match(java,/webView\.loadUrl\(ASSET_PREFIX \+ "game_cp192\.html"\)/);
assert.match(java,/GundamSourceGameCP192_UI.*suspend/);
acceptNativeExport=false;
handlers['exportButton:click']();
assert.equal(elements.err.hidden,false,'Android rejection must be shown to the user');
assert.match(elements.err.textContent,/Native Android trace export rejected/);
assert.match(java,/resultCode != RESULT_OK/);
assert.match(java,/getContentResolver\(\)\.openOutputStream/);
assert.doesNotMatch((fs.readFileSync(path.join(assets,'game_cp191.html'),'utf8')),/source_game_cp192_ui\.js/,'CP191 baseline must stay untouched');
console.log('PASS CP192 static script order, Java entry, offline assets, consent gate and DOM shell startup');
