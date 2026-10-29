/* CP200 preserves original ink and Score compositor, replacing only the
 * Flash epoch policy with independently audited, strictly bounded behavior. */
(function(root){'use strict';
const Parent=root.GundamWingStage199?.ScoreStage199,Presentation=root.GundamWingStage199?.WingPresentation199;
if(!Parent||!Presentation||!root.GundamWingFlash200)throw Error('CP200_STAGE_DEPS');
class ScoreStage200 extends Parent{
 constructor(stage){super(stage);this.flash199=new root.GundamWingFlash200.FlashTimeline200();}
 audit(){return {...super.audit(),checkpoint:200,flashRuntime:this.flash199.audit()};}
}
class WingPresentation200 extends Presentation{
 constructor(canvas){super(canvas);this.scoreStage=new ScoreStage200(this);}
 audit(){return {...super.audit(),checkpoint:200};}
}
root.GundamWingStage200={ScoreStage200,WingPresentation200};
})(typeof window!=='undefined'?window:globalThis);
