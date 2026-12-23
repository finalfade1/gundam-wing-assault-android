// Battle and transition bitmap layout shared by the offline PNG builder and renderer.
// Leave a one-pixel gutter on each edge for scaled canvas draws.
(function(root){
 'use strict';
 const battle=[[34,35,36,37],[38,39,40,41],[22,23,58,59,60,61,62,112,113],
  [50,51,52,53,54,66,67,68],[74,75,76,77,78,81],[1,4]];
 function layout(rows){
 const rects=new Map();
 let width=0,height=0;
 for(const row of rows){
  let x=0,h=0;
  for(const id of row){
   const m=root.SOURCE_84.members[id];
   rects.set(id,[x+1,height+1,m.width,m.height]);
   x+=m.width+2;h=Math.max(h,m.height+2);
  }
  height+=h;width=Math.max(width,x);
 }
 return {rects,width,height};
 }
 root.GundamBattle205=layout(battle);
 root.GundamEnd209=layout([[122,136,131,135],[123,124],[130,125],[24]]);
})(typeof window!=='undefined'?window:globalThis);
