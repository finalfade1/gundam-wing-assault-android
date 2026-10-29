'use strict';const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const ctx=vm.createContext({window:{}});vm.runInContext(fs.readFileSync(path.join(__dirname,'../android_studio/app/src/main/assets/wing_event_clock195.js'),'utf8'),ctx);
let q=[],canceled=[],steps=0,draws=[];
const clock=new ctx.window.GundamWingEventClock195.WingEventClock195({step:()=>{steps++;return{status:'OK'};},draw:(now,phase)=>draws.push({now,phase}),requestFrame:f=>{q.push(f);return q.length;},cancelFrame:id=>canceled.push(id),now:()=>0,ticksPerSecond:12,maxCatchup:3});
function frame(t){const f=q.shift();assert(f);f(t);}
clock.start();frame(0);frame(16);frame(32);frame(84);
assert.equal(steps,1,'a render at 60fps should not cause 60 gameplay events');assert.equal(draws.length,4);
frame(168);assert.equal(steps,2);frame(300);assert(steps>=3&&steps<=5);
const before=steps;frame(3000);assert(steps-before<=3,'catchup must be bounded');assert(clock.audit().ticks>0,'clock should retain deterministic event ticks');
clock.stop();const c=clock.audit();assert(!clock.running);assert(c.renders>c.ticks,'display refresh must not equal source event count');
assert.equal(c.nativeDirectorMovieTempoCertified,false);
console.log('PASS CP195 dual clock: uncoupled rAF draw, fixed source event step, capped catchup, suspend, explicit unverified native tempo');
