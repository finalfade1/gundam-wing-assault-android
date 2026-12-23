// The game owns the outcome. Advance its separate presentation on the
// existing 20 Hz clock, including the looping sprites on the held last cell.
(function(root){
 'use strict';
 const score=root.SOURCE_84;
 const ranges={WIN:266,LOSE:176};
 const blast=n=>'assets/kaboom_'+String(n).padStart(2,'0')+'.png';
 const cast=id=>'assets/m'+id+'_mtw.png';
 function age(sequence,frame,op){
  let start=frame;
  while(start>0&&sequence[start-1]?.some(r=>r.slot===op.slot&&r.member===op.member))start--;
  return frame-start;
 }
 class FinalStage extends root.GundamWingStage200.WingPresentation200 {
  constructor(canvas){
   super(canvas);
   this.endTick=0;
   this.extraImage('ending209.png');
   for(const id of [148,149])this.extraImage(cast(id));
  }
  drawImage(name,...args){
   const ready=super.drawImage(name,...args);
   if(name==='title.png'){
    // Loading was part of the single title bitmap. Keep the feet and
    // replace the whole lower-right badge, including its raised edge.
    this.ctx.fillStyle='#040c22';this.ctx.fillRect(191,279,241,51);
    this.ctx.fillStyle='#c59545';this.ctx.fillRect(191,279,241,1);
   }
   return ready;
  }
  intro(s){
   if(s.scene!=='TITLE')return super.intro(s);
   this.drawImage('title.png',0,0,432,330);
   this.action('START',195,283,233,44,'INTRO_NEXT');
  }
  scoreFrame(s){
   return ranges[s.scene]?ranges[s.scene]+Math.min(this.endTick,83):s.frame;
  }
  ending(s){
   const frame=this.scoreFrame(s),held=Math.max(0,this.endTick-83);
   for(const op of score.frames[frame])this.paintEnd(op,age(score.frames,frame,op)+held);
   if(this.endTick<83)return;
   const won=s.scene==='WIN',c=this.ctx;
   c.fillStyle='rgba(2,9,25,.89)';c.fillRect(0,251,432,79);
   c.fillStyle='#547696';c.fillRect(0,251,432,1);
   const lines=won?['Space Station Libra has been destroyed.','The threat to Earth has been neutralized.']:
    ['Treize and the Mobile Dolls have breached the defenses.','Reassemble your army for another attempt.'];
   lines.forEach((line,i)=>this.text(line,216,264+i*15,{size:12}));
   const plate=this.extraImage('ending209.png');
   if(plate){
    c.fillStyle='#0a1a34';c.fillRect(108,292,216,35);
    c.strokeStyle='#e9b446';c.lineWidth=1;c.strokeRect(108.5,292.5,215,34);
    c.drawImage(plate,...root.GundamEnd209.rects.get(125),135,300,162,19);
    this.buttons.push({label:'TRY AGAIN',type:'RESTART',x:106,y:287,w:220,h:43});
   }else this.button('TRY AGAIN',108,292,216,35,{type:'RESTART'});
  }
  paintEnd(op,t){
   const {member:id,cx,cy,w,h}=op,c=this.ctx;
   const x=Math.round(cx-w/2),y=Math.round(cy-h/2);
   if([133,134,150,151].includes(id)){
    const film=score.films[id],i=t%film.frames.length;
    const [top,left,bottom,right]=film.rect;
    c.save();c.translate(x,y);c.scale(w/(right-left),h/(bottom-top));c.translate(-left,-top);
    for(const child of film.frames[i])this.paintEnd(child,age(film.frames,i,child));
    c.restore();return;
   }
   if(id===1){
    const stars=this.extraImage('battle205.png');
    if(stars)c.drawImage(stars,...root.GundamBattle205.rects.get(1),x,y,w,h);
   }else if(id===31){
    // Limit the intensity of the original whole-stage flash.
    c.fillStyle='rgba(255,77,37,.12)';c.fillRect(0,0,432,330);
   }else if(id===126||id===148||id===149){
    const img=this.extraImage(id===126?blast(1+Math.floor(t*12/20)%25):cast(id));
    if(img)c.drawImage(img,x,y,w,h);
   }else if(id===127){
    // The Flash beam has a motion track but no raster export. Orient the
    // light along the channel's travel vector toward the impact point.
    const angle={5:.78,6:-.82,7:.71,8:0}[op.slot]||0;
    c.save();c.translate(cx,cy);c.rotate(angle);
    c.fillStyle='rgba(66,218,255,.19)';c.fillRect(-w/2,-h/2,w,h);
    c.fillStyle='#2adedf';c.fillRect(-w/2,-h*.17,w,h*.34);
    c.fillStyle='#f3ffff';c.fillRect(-w/2,-1.5,w,3);c.restore();
   }else if(id!==125){
    // The two text fields and the retry control are laid out above for touch.
    const rect=root.GundamEnd209.rects.get(id),atlas=this.extraImage('ending209.png');
    if(rect&&atlas)c.drawImage(atlas,...rect,x,y,w,h);
   }
  }
  audit(){return {...super.audit(),endingTicks:this.endTick,endingNativeFlashCertified:false};}
 }
 root.GundamWingStage200.WingPresentation200=FinalStage;
})(window);
