/* CP93: explicit research journal controls. No automatic Director event advancement. */
(function(root){'use strict';
const q=id=>document.getElementById(id),sim=root.CP88_UI?.scheduler,grid=root.CP86_UI?.model,ai=sim?.ai;
if(!sim||!grid||!ai||!root.SourceJournal93)throw Error('CP93 UI requires the loaded CP88/CP92 research models');
const journal=new root.SourceJournal93.Journal93(grid,ai,sim,{max:32});
const section=document.createElement('section');section.className='pane';section.id='journal93';
section.innerHTML='<h2>Checkpoint 93 · Reversible gameplay research</h2>'+
 '<p class="stage-note">Checkpoint before and after each action, undo/redo 32 bounded states, and export event provenance. This is a research model, NOT the original Director scheduler. This panel is independent of the older controls: use Rebase after changing the model outside this panel.</p>'+
 '<div class="controls">'+
 '<label>Source strategy 1–7<input id="j93Strategy" type="number" min="1" max="7" value="1"></label><button id="j93SetStrategy">Choose strategy</button>'+
 '<label>Gundam<select id="j93Actor"></select></label><label>Valid destination<select id="j93Dest"></select></label><button id="j93Move">Commit player move</button>'+
 '<button id="j93Step">Single event</button><button id="j93Run">Advance to boundary</button></div>'+
 '<div class="controls"><label>Player weapon<select id="j93PW"><option>LASER</option><option>GUN</option><option>SWORD</option></select></label>'+
 '<label>Bot weapon (manual)<select id="j93BW"><option>SWORD</option><option>GUN</option><option>LASER</option></select></label>'+
 '<label>Attack mode<select id="j93Attack"><option>ATTACK</option><option>DEFEND</option><option>NONE</option></select></label>'+
 '<label>Hypothetical source turn<select id="j93SourceTurn"><option value="">Required</option><option value="1">Gundam</option><option value="-1">Bot</option></select></label>'+
 '<button id="j93Battle">Apply combat math / pause</button></div>'+
 '<div class="controls"><label class="toggle"><input type="checkbox" id="j93Consent">I approve a hypothetical (not verified) post-battle transition</label>'+
 '<label>Assumed next turn<select id="j93ResumeTurn"><option value="">Required</option><option value="1">Gundam</option><option value="-1">Bot</option></select></label>'+
 '<button id="j93Continue">Test provisional continuation</button></div>'+
 '<div class="controls"><button id="j93Undo">Undo</button><button id="j93Redo">Redo</button><button id="j93Rebase">Rebase to existing state</button><button id="j93Export">Export journal JSON</button><label>Import journal JSON<input id="j93ImportFile" type="file" accept=".json,application/json"></label><button id="j93Import">Validate and import journal</button><button id="j93AndroidSave">Save journal on Android</button><button id="j93AndroidLoad">Restore Android journal</button></div>'+
 '<pre id="j93Status" role="status" aria-live="polite" style="max-height:240px;overflow:auto;white-space:pre-wrap;font:12px ui-monospace,monospace"></pre>';
q('playtest90').append(section);
const num=id=>q(id).value===''?null:Number(q(id).value);
function sync(){const actor=q('j93Actor'),dest=q('j93Dest'),a=actor.value,d=dest.value;actor.replaceChildren();dest.replaceChildren();
 for(const unit of Object.values(grid.units).filter(u=>u.side==='player'&&u.alive)){
  const option=document.createElement('option');option.value=unit.slot;option.textContent=unit.name+' / '+unit.grid;actor.add(option);
 }if([...actor.options].some(x=>x.value===a))actor.value=a;
 if(grid.turn===1&&!grid.motion&&!grid.encounter&&!sim.pending&&!sim.retreat){const slot=num('j93Actor'),u=grid.units[slot];
  if(u){const prev=grid.selected;grid.selected=slot;let legal=[];try{legal=grid.possible(slot);}finally{grid.selected=prev;}
   for(const cell of legal){const opt=document.createElement('option');opt.value=cell;opt.textContent='Cell '+cell;dest.add(opt);}
  }}if([...dest.options].some(x=>x.value===d))dest.value=d;
 root.CP86_UI.renderUI?.();root.SourcePlaytest90?.sync?.();}
function say(result){q('j93Status').textContent=JSON.stringify({result,journal:journal.describe()},null,2);root.CP88_UI.print?.(result);sync();return result;}
function doAction(label,fn){return say(journal.act(label,fn));}
q('j93Actor').onchange=sync;
q('j93SetStrategy').onclick=()=>doAction('SOURCE_STRATEGY',()=>sim.strategy(num('j93Strategy')));
q('j93Move').onclick=()=>doAction('PLAYER_MOVE',()=>sim.player(num('j93Actor'),num('j93Dest')));
q('j93Step').onclick=()=>doAction('BOUNDED_EVENT',()=>sim.step());
q('j93Run').onclick=()=>doAction('RUN_TO_BOUNDARY',()=>sim.run({maxSteps:100}));
q('j93Battle').onclick=()=>doAction('EXPLICIT_COMBAT',()=>sim.combat({playerWeapon:q('j93PW').value,botWeapon:q('j93BW').value,attack:q('j93Attack').value},{assumedSourceTurn:num('j93SourceTurn')}));
q('j93Continue').onclick=()=>doAction('HYPOTHETICAL_CONTINUATION',()=>sim.continueHypothesis({approveUnverifiedGoSuffix:q('j93Consent').checked,resumeTurn:num('j93ResumeTurn')}));
q('j93Undo').onclick=()=>say(journal.undo());q('j93Redo').onclick=()=>say(journal.redo());
q('j93Rebase').onclick=()=>say(journal.rebase());
q('j93AndroidSave').onclick=()=>{const bridge=root.LocalDiagnosticExport;
 if(typeof bridge?.saveJournal!=='function')return say({status:'BLOCKED',code:'ANDROID_JOURNAL_BRIDGE_UNAVAILABLE'});
 try{const result=bridge.saveJournal(JSON.stringify(journal.export()));return say({status:result?'ANDROID_RESEARCH_JOURNAL_SAVED':'BLOCKED',code:result?null:'ANDROID_JOURNAL_SAVE_REJECTED'});}
 catch(e){return say({status:'BLOCKED',code:'ANDROID_JOURNAL_SAVE_ERROR',detail:String(e.message||e)});}};
q('j93AndroidLoad').onclick=()=>{const bridge=root.LocalDiagnosticExport;
 if(typeof bridge?.loadJournal!=='function')return say({status:'BLOCKED',code:'ANDROID_JOURNAL_BRIDGE_UNAVAILABLE'});
 try{const text=bridge.loadJournal();if(!text)return say({status:'BLOCKED',code:'ANDROID_JOURNAL_NOT_FOUND'});return say(journal.import(text));}
 catch(e){return say({status:'BLOCKED',code:'ANDROID_JOURNAL_LOAD_ERROR',detail:String(e.message||e)});}};
q('j93Import').onclick=async()=>{const file=q('j93ImportFile').files?.[0];if(!file)return say({status:'BLOCKED',code:'SELECT_JOURNAL_FILE'});if(file.size>4000000)return say({status:'BLOCKED',code:'JOURNAL_IMPORT_SIZE_LIMIT'});try{return say(journal.import(await file.text()));}catch(e){return say({status:'BLOCKED',code:'JOURNAL_FILE_READ_ERROR',detail:String(e.message||e)});}};
q('j93Export').onclick=()=>{const blob=new Blob([JSON.stringify(journal.export(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='WingAssault_CP93_Replay_Journal_RESEARCH.json';document.body.append(a);a.click();a.remove();root.setTimeout(()=>URL.revokeObjectURL(url),1000);};
say({status:'JOURNAL93_READY',historicalRuntimeVerified:false});
root.SourceJournal93_UI={journal,sync,show:say};
})(window);
