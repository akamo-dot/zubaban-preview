"use strict";
// Guard browser gestures without consuming the game's PointerEvents.
(()=>{
  let start=null;
  const opts={capture:true,passive:false};
  function playing(){
    if(!document.getElementById("menu")?.hidden)return false;
    if(document.getElementById("picker")?.getClientRects().length)return false;
    if(document.querySelector("dialog[open],#end:not([hidden]),#rank:not([hidden]),#entry:not([hidden])"))return false;
    return true;
  }
  document.addEventListener("touchstart",e=>{
    start=null;
    if(e.touches.length!==1||!playing())return;
    const {clientX:x,clientY:y}=e.touches[0];
    // Leave the home indicator and upward system gestures alone.
    if(y>=innerHeight-32)return;
    const side=x<=32||x>=innerWidth-32;
    start={x,y};
    if((side||y<=32)&&e.cancelable&&!e.target.closest("button,a,input,summary,select"))e.preventDefault();
  },opts);
  document.addEventListener("touchmove",e=>{
    if(!start||!e.cancelable||e.touches.length!==1)return;
    const p=e.touches[0],dx=Math.abs(p.clientX-start.x),dy=p.clientY-start.y;
    if(dx>Math.abs(dy)||dy>0)e.preventDefault();
  },opts);
  for(const type of ["touchend","touchcancel"])document.addEventListener(type,()=>{start=null},{capture:true,passive:true});
})();
