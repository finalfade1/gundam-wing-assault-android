/* CP184 adapter extends existing CP182 source transition; no duplicate gameplay. */
(function(root){'use strict';
class SourceTransition184 extends root.GundamSourceTransitionCP182.SourceTransition182 {
 constructor(runtime,{allowResearchCandidate=false,mode='showAll',score=null}={}){
  const compositor=new root.GundamDirectorStageCP184.SourceStageCompositor184({score:score||root.SOURCE_84,allowResearchCandidate,mode});
  super(runtime,{snapshotProvider:arg=>compositor.snapshot(arg)});
  this.cp184Compositor=compositor;
 }
 audit(){return {...super.audit(),checkpoint:184,sourceStageCompositor:this.cp184Compositor.audit(),
   nativeDirectorVisualFidelityVerified:false,completeBattleVerified:false};}
}
root.GundamSourceTransitionCP184={SourceTransition184};
})(typeof window!=='undefined'?window:globalThis);
