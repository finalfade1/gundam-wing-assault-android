/* CP194: one event-derived 11-sample native PCM sound router.
 * Source sound identities are original; exact Director channel timings uncertified.
 */
(function(root){'use strict';
class WingSound194 {
 constructor(bank){this.bank=bank;this.scene='SILENT';this.unlocked=false;this.muted=false;
  this.requests=[];this.gridSoundIndex=0;this.soundIndex176=0;this.soundIndex186=0;this.lastMovement=null;}
 startOnGesture(){this.unlocked=true;this.bank.enabled=true;this.bank.allowLoop=true;this.change('INTRO');}
 play(name,channel=1,loop=false){if(this.muted||!this.unlocked)return {status:'NOT_UNLOCKED'};
  const r=this.bank.play(name,{channel,loop,userGesture:true});this.requests.push({name,channel,loop,status:r.status});if(this.requests.length>180)this.requests.shift();return r;}
 change(scene){if(!this.unlocked||this.muted)return;
  if(this.scene===scene)return;this.scene=scene;this.bank.stop(2);
  if(scene==='INTRO')this.play('gundam_intro',2,false);
  else if(scene==='GRID')this.play('gundam_intro',2,true); // loop candidate pending native soundtrack confirmation
  else if(scene==='BATTLE')this.play('gundam_fight_loop',2,true);
 }
 action(type){if(!this.unlocked)return;
  if(['INTRO_NEXT','PLAY','WEAPON','STANCE','END_FIGHT','SELECT','MOVE','RESTART'].includes(type))this.play('click.aif ',1,false);
 }
 update(snapshot,game){if(!game||!this.unlocked)return;
  this.change(['WIN','LOSE'].includes(snapshot.scene)?'END':snapshot.scene==='BATTLE'?'BATTLE':'GRID');
  const field=game.field?.stage?.requestedSound||[];
  while(this.gridSoundIndex<field.length){const ev=field[this.gridSoundIndex++];
   if(ev.member.toLowerCase()==='silence'){this.bank.stop(ev.channel);continue;}
   // Music must be on channel 2; original field click commands also request
   // channel 2. Keep soundtrack on its own channel until Director mixing parity.
   this.play(ev.member,ev.channel===2?1:ev.channel,false);
  }
  const e176=game.ports176?.effects||[],e186=game.continue186?.effects||[];
  for(const [arr,key] of [[e176,'soundIndex176'],[e186,'soundIndex186']]){
   while(this[key]<arr.length){const e=arr[this[key]++];if(e.op!=='puppetSound')continue;
    const name=e.name||e.member;if(name)this.play(name,e.channel===2?1:e.channel||1,false);
   }
  }
  const m=snapshot.state?.motion;
  if(m){const id=[m.slot,m.dest,m.mode].join(':');if(this.lastMovement!==id){this.lastMovement=id;
   const isBot=Number(m.slot)>=96;this.play(isBot?'BotMove':'gundam_move',3,false);}}
  else this.lastMovement=null;
 }
 suspend(){this.bank.suspend();this.unlocked=false;this.scene='SILENT';}
 resumeGesture(){this.unlocked=true;this.bank.enabled=true;this.bank.allowLoop=true;this.scene='SILENT';}
 mute(v){this.muted=!!v;if(this.muted)this.bank.stopAll();else{this.scene='SILENT';}}
 audit(){return {originalSounds:11,schedulingNativeVerified:false,scene:this.scene,unlocked:this.unlocked,requests:this.requests.slice(-100),bank:this.bank.export()};}
}
root.GundamWingAudio194={WingSound194};
})(typeof window!=='undefined'?window:globalThis);
