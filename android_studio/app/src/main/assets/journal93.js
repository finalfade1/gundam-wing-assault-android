/* CP93: reversible research-model journal, not a Director 7 event interpreter.
   Uses already validated CP91 session envelopes and CP92 transactional scheduler.
   It never automatically approves unverified scene transitions. */
(function(root){'use strict';
const Session=root.SourceSession91;
if(!Session)throw Error('CP93 requires validated CP91 session support');
const bad=(code,extra={})=>({status:'BLOCKED',code,...extra});
const fingerprint=(text)=>Session.checksum(text);
const isBlocked=(r)=>r&&((r.status==='BLOCKED')||(r.status==='RUN_PAUSED'&&r.last?.status==='BLOCKED'));
class Journal93{
 constructor(grid,ai,scheduler,{max=32}={}){
  if(!Number.isInteger(max)||max<2||max>64)throw Error('CP93 invalid journal capacity');
  this.grid=grid;this.ai=ai;this.scheduler=scheduler;this.max=max;this.audit=[];this.opNo=0;
  const initial=Session.create(grid,ai,scheduler);
  if(initial.status!=='EXPORTED')throw Error('CP93 initial model invalid '+initial.code);
  this.frames=[{text:initial.text,label:'INITIAL',digest:fingerprint(initial.text)}];this.cursor=0;
 }
 entry(){return this.frames[this.cursor];}
 snapshot(){const s=Session.create(this.grid,this.ai,this.scheduler);return s.status==='EXPORTED'?s:null;}
 record(label,result,before,after=null){
  this.audit.push({seq:++this.opNo,label,code:result.code||null,status:result.status||'UNKNOWN',
   before:fingerprint(before),after:after?fingerprint(after):null,
   directorRuntimeVerified:false});if(this.audit.length>120)this.audit.shift();
 }
 matched(){const s=this.snapshot();return s&&s.text===this.entry().text?{status:'MATCH',text:s.text}:bad(s?'EXTERNAL_MODEL_CHANGE':'LIVE_MODEL_INVALID');}
 rebase(){const s=this.snapshot();if(!s)return bad('REBASE_REQUIRES_VALID_MODEL');
  this.frames=[{text:s.text,label:'EXPLICIT_REBASE',digest:fingerprint(s.text)}];this.cursor=0;
  this.record('EXPLICIT_REBASE',{status:'REBASED'},s.text,s.text);
  return {status:'REBASED',historyLength:1,warning:'All previous journal undo states discarded'};
 }
 act(label,fn){
  if(typeof label!=='string'||label.length>80||!label||typeof fn!=='function')return bad('INVALID_ACTION');
  const live=this.matched();if(live.status!=='MATCH')return live;
  const before=live.text;let outcome;
  try{outcome=fn();}catch(e){outcome=bad('ACTION_EXCEPTION',{detail:String(e?.message||e)});}
  const after=this.snapshot();
  if(!after||isBlocked(outcome)){
   const rolled=Session.restore(before,this.grid,this.ai,this.scheduler);
   const result=bad(!after?'POSTACTION_STATE_INVALID':(outcome?.code||outcome?.last?.code||'ACTION_BLOCKED'),{
    rolledBack:rolled.status==='RESTORED_RESEARCH_MODEL',modelOnly:true});
   this.record(label,result,before);return result;
  }
  if(after.text===before){const result={status:'NO_STATE_CHANGE',actionStatus:outcome?.status||null,modelOnly:true};this.record(label,result,before,before);return result;}
  this.frames=this.frames.slice(0,this.cursor+1);
  this.frames.push({text:after.text,label,digest:fingerprint(after.text)});
  if(this.frames.length>this.max)this.frames.shift();
  this.cursor=this.frames.length-1;
  const result={status:'RESEARCH_ACTION_COMMITTED',actionStatus:outcome?.status||null,
   cursor:this.cursor,historyLength:this.frames.length,modelOnly:true,sourceRuntimeVerified:false};
  this.record(label,result,before,after.text);
  return {...result,underlying:outcome};
 }
 travel(direction){
  if(direction!==-1&&direction!==1)return bad('INVALID_TRAVEL');
  const live=this.matched();if(live.status!=='MATCH')return live;
  const dest=this.cursor+direction;if(dest<0||dest>=this.frames.length)return bad(direction===-1?'NO_UNDO':'NO_REDO');
  const r=Session.restore(this.frames[dest].text,this.grid,this.ai,this.scheduler);
  if(r.status!=='RESTORED_RESEARCH_MODEL')return bad('RESTORE_REJECTED',{reason:r.code});
  this.cursor=dest;
  const status=direction===-1?'UNDO_RESEARCH_STATE':'REDO_RESEARCH_STATE';
  this.record(status,{status},live.text,this.entry().text);
  return {status,action:this.entry().label,cursor:this.cursor,historyLength:this.frames.length,
   autoResumed:false,historicalEventOrderVerified:false};
 }
 undo(){return this.travel(-1);}
 redo(){return this.travel(1);}
 describe(){return {checkpoint:93,modelOnly:true,capacity:this.max,cursor:this.cursor,total:this.frames.length,
  currentDigest:this.entry().digest,labels:this.frames.map(e=>e.label),
  runtimeCaptured:false,pendingBattle:!!this.scheduler.pending,retreat:!!this.scheduler.retreat,
  branchValid:this.matched().status==='MATCH'};}
 import(json){
  if(typeof json!=='string'||json.length>4000000)return bad('JOURNAL_IMPORT_SIZE_LIMIT');
  const live=this.matched();if(live.status!=='MATCH')return live;
  let obj;try{obj=JSON.parse(json);}catch(e){return bad('INVALID_JOURNAL_JSON');}
  if(!obj||Array.isArray(obj)||obj.format!=='FINALFADE1_WINGASSAULT_EVENT_JOURNAL_CP93'||
     obj.researchModelOnly!==true||obj.directorRuntimeCaptured!==false||obj.sessionVersion!==91||
     !Array.isArray(obj.history)||obj.history.length<1||obj.history.length>this.max||
     !Number.isInteger(obj.cursor)||obj.cursor<0||obj.cursor>=obj.history.length||
     !Array.isArray(obj.audit)||obj.audit.length>120)return bad('INVALID_JOURNAL_SCHEMA');
  for(const h of obj.history){
   if(!h||typeof h.label!=='string'||h.label.length>80||typeof h.session!=='string'||
       h.session.length>1502048||h.digest!==fingerprint(h.session))return bad('JOURNAL_ENTRY_TAMPERED');
  }
  // CP91 restore validates shape, roster, continuity, and nested session checksum.
  // Even on failure, recover the pre-import live model and leave journal untouched.
  for(let i=0;i<obj.history.length;i++){
   const r=Session.restore(obj.history[i].session,this.grid,this.ai,this.scheduler);
   if(r.status!=='RESTORED_RESEARCH_MODEL'){
    const recovered=Session.restore(live.text,this.grid,this.ai,this.scheduler);
    return bad('JOURNAL_STATE_INVALID',{entry:i,reason:r.code,recovered:recovered.status==='RESTORED_RESEARCH_MODEL'});
   }
  }
  const r=Session.restore(obj.history[obj.cursor].session,this.grid,this.ai,this.scheduler);
  if(r.status!=='RESTORED_RESEARCH_MODEL'){
   Session.restore(live.text,this.grid,this.ai,this.scheduler);return bad('JOURNAL_CURSOR_INVALID');
  }
  this.frames=obj.history.map(h=>({label:h.label,text:h.session,digest:h.digest}));this.cursor=obj.cursor;
  this.audit=obj.audit.slice();this.opNo=Math.max(0,...this.audit.map(a=>Number.isSafeInteger(a?.seq)?a.seq:0));
  const outcome={status:'JOURNAL_IMPORTED',entries:this.frames.length,cursor:this.cursor,autoResumed:false,
     directorRuntimeVerified:false};this.record('JOURNAL_IMPORT',outcome,live.text,this.entry().text);
  return outcome;
 }
 export(){return {format:'FINALFADE1_WINGASSAULT_EVENT_JOURNAL_CP93',researchModelOnly:true,
  directorRuntimeCaptured:false,sessionVersion:91,
  history:this.frames.map(e=>({digest:e.digest,label:e.label,session:e.text})),
  cursor:this.cursor,audit:this.audit.slice(),warning:'Not original Director runtime traces; may include conditional hypotheses'};}
}
root.SourceJournal93={Journal93};
})(typeof window!=='undefined'?window:globalThis);
