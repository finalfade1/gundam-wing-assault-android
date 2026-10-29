/* CP177: strict original-script boot experiment, opt-in only.
 * NO narrowed score bindings, hand-rolled movie startup, or fake stage draws.
 * Grid jump is explicitly marked a RESEARCH JUMP, not natural startup.
 */
(function(root){'use strict';if(!root.document)return;
const $=id=>root.document.getElementById(id);
const out=$('cp177Trace');if(!out)return;
let runtime=null,bootstrap=null,correction=null;
const report=(title,result)=>{
 const data={title,result,frame:runtime?.frame??null,
  pending:runtime?.pendingGo??null,bootstrap:bootstrap?.audit()??null,
  correctedOriginalGuardBindings:correction?.corrections??null,
  recentSourceEvents:runtime?.log?.slice(-14)??[]};
 out.textContent=JSON.stringify(data,null,2);
};
$('cp177Boot').addEventListener('click',()=>{
  try{
   correction=root.GundamCP177GuardBindingFix.correctOriginalBindings177(root.SOURCE_BEHAVIORS85);
   const Engine=root.GundamDirector7RuntimeCP175.Director7EventRuntime175;
   runtime=new Engine({score:root.SOURCE_84,bindings:correction.bindings,
    catalog:root.GundamDirector7SourceCatalogCP175,startFrame:1,
    scoreActions:root.GundamCP175OriginalScoreActions,
    frameScriptEvidence:root.GundamCP175FrameEvidence});
   const sourceDraw=Number($('cp177Draw').value);
   const random7=Number.isInteger(sourceDraw)&&sourceDraw>=1&&sourceDraw<=7?()=>sourceDraw:null;
   bootstrap=new root.GundamDirectorMovieBootstrapCP177.DirectorMovieBootstrap177(runtime,
    {runMode:'Standalone',random7});
   bootstrap.register();
   // Reuse CP175's previously registered recovered handlers for OTHER frames.
   root.GundamDirector7RecoveredFramePortsCP175.registerVerifiedSourceFrameHandlers175(runtime);
   report('Original movie bootstrap',runtime.start());
  }catch(e){out.textContent='CP177 startup refused: '+String(e?.stack||e);}
 });
$('cp177Step').addEventListener('click',()=>{
 if(!runtime)return out.textContent='Boot original source score first.';
 report('ONE native recovered-score event step',runtime.step());
});
$('cp177GridJump').addEventListener('click',()=>{
 if(!runtime)return out.textContent='Boot original source score first.';
 if(runtime.halted)return report('Runtime already halted; reboot to run a new research experiment',runtime.halted);
 const go=runtime.go('gridplay');if(go.status!=='GO_QUEUED')return report('Jump refused',go);
 const step=runtime.step();report('EXPLICIT RESEARCH JUMP: frame1/2 to 89 skipped. NOT original continuous game.',step);
});
$('cp177Audit').addEventListener('click',()=>{
 if(!runtime)return out.textContent='Boot original source score first.';
 report('Original handler inventory (not full implementation)',runtime.audit());
});
})(typeof window!=='undefined'?window:globalThis);
