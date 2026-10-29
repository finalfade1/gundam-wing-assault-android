'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.join(__dirname,'../android_studio/app/src/main/assets');
const ctx=vm.createContext({window:{},console});
for(const f of ['compiled_source_cp167.js','source_battleinit_cp182.js'])
 vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
const w=ctx.window;
const expected=['HEERO','DUO','TROWA','QUATRE','CHANG'];
const roster=w.WING_LINGO_CP167.original_roster;
assert.equal(roster.length,16);
let cases=0;
for(let player=91;player<=95;player++)for(let bot=96;bot<=106;bot++){
 const ports=new Map();const e={registerFrameScript(c,m,n,f){ports.set(`${c}:${m}:${n}`,f);}};
 const effects=[],boot={initialized:true,globals:{gBattleGun:player,gBattleBot:bot,gGundamList:roster},
  stage(op,data){effects.push({op,...data});},showAll(){effects.push({op:'showAll',count:120});}};
 const b=new w.GundamSourceBattleInitCP182.SourceBattleInit182(e,boot).register();
 const state={};const r=ports.get('2:7:new')({frame:105},state);
 assert.equal(r.player,player);assert.equal(r.bot,bot);assert.equal(r.pilot,expected[player-91]);
 assert.equal(r.playerBig,roster[player-91]+' big');
 assert.equal(r.enemy,bot===105?'TALLGEESE BIG':([98,99,100,104,106].includes(bot)?'BATTLEDOLL 2 BIG':'BATTLEDOLL BIG'));
 assert.deepEqual(effects.map(x=>x.op),['set_sprite_member','set_sprite_member','put_member_text','set_sprite_member','showAll']);
 assert.equal(effects[0].slot,26);assert.equal(effects[1].slot,3);assert.equal(effects[2].member,'PilotName');assert.equal(effects[3].slot,4);
 assert.throws(()=>ports.get('2:7:new')({frame:105},state),/SCORE_INSTANCE_DRIFT/);
 assert.equal(b.results.length,1);cases++;
}
console.log(JSON.stringify({checkpoint:182,matrix:cases,passed:true,originalBATTLEINITHandler:true,
 originalStageRenderingCertified:false,sourceCastNamesMayRequireRuntimeResolution:true}));
