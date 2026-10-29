/* CP182: literal source-ordered BATTLEINIT.new at score 105.
 * All stage members and dynamic cast text writes are journaled, NOT rendered.
 * No placeholder art, combat math, or alternate state machine is created.
 */
(function(root){'use strict';
const SHA='4befe804cb395a3d077bcd5161c712134b91c631b2e5f96c8518f86025ce0fc5';
const PILOTS={'WING GUNDAM':'HEERO','DEATH SCYTHE':'DUO','HEAVY ARMS':'TROWA','SANDROCK':'QUATRE','SHENLONG':'CHANG'};
const DOLL2=new Set([98,99,100,104,106]),DOLL=new Set([96,97,101,102,103]);
class SourceBattleInit182 {
 constructor(runtime,boot){this.runtime=runtime;this.boot=boot;this.results=[];}
 register(){this.runtime.registerFrameScript(2,7,'new',(ctx,state)=>{
  if(ctx.frame!==105||state.done)throw Error('CP182_BATTLEINIT_SCORE_INSTANCE_DRIFT');
  const g=this.boot?.globals||{},slot=g.gBattleGun,bot=g.gBattleBot;
  const nme=Array.isArray(g.gGundamList)&&Number.isInteger(slot)&&slot>=91&&slot<=95?
    g.gGundamList[slot-91]:null;
  const pilot=PILOTS[nme];
  if(!pilot||!Number.isInteger(bot)||bot<96||bot>106||!this.boot.initialized)
   throw Error('CP182_BATTLEINIT_MISSING_SOURCE_GLOBALS');
  let enemy;
  if(DOLL2.has(bot))enemy='BATTLEDOLL 2 BIG';
  else if(DOLL.has(bot))enemy='BATTLEDOLL BIG';
  else if(bot===105)enemy='TALLGEESE BIG';
  else throw Error('CP182_BATTLEINIT_BOT_NAME_NOT_RECOVERED');
  const playerBig=nme+' big'; // Lingo `&&` is concatenation with a space.
  // Original statements in bytecode order, no invented sprite artwork.
  this.boot.stage('set_sprite_member',{slot:26,member:pilot,source:'BATTLEINIT.new'});
  this.boot.stage('set_sprite_member',{slot:3,member:playerBig,source:'BATTLEINIT.new'});
  this.boot.stage('put_member_text',{member:'PilotName',text:pilot,source:'BATTLEINIT.new'});
  this.boot.stage('set_sprite_member',{slot:4,member:enemy,source:'BATTLEINIT.new'});
  this.boot.showAll();state.done=true;
  const out={frame:ctx.frame,source:'Scripts/BehaviorScript 7 - BATTLEINIT.ls',player:slot,bot,
   pilot,playerBig,enemy,stageWritesRendered:false,priorCombatDamageReused:true};
  this.results.push(out);return out;
 },{sourceSha256:SHA});return this;}
 audit(){return {checkpoint:182,originalBATTLEINITSourcePorted:true,
  nativeCastNameResolutionCertified:false,events:this.results.slice()};}
}
root.GundamSourceBattleInitCP182={SourceBattleInit182};
})(typeof window!=='undefined'?window:globalThis);
