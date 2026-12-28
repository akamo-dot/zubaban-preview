// A standalone iOS window may report only the area below the status bar.
(()=>{
 function fit(){
   const root=document.documentElement;
   const full=navigator.standalone||matchMedia("(display-mode: standalone)").matches;
   const portrait=screen.height>=screen.width&&innerHeight>=innerWidth;
   const gap=screen.height-innerHeight;
   const h=full&&portrait&&Math.abs(screen.width-innerWidth)<3&&gap>0&&gap<=100?screen.height:Math.max(innerHeight,window.visualViewport?.height||0);
   root.style.setProperty("--pageH",h+"px");
 }
 fit();for(const k of ["resize","orientationchange","pageshow","focus"])addEventListener(k,fit);
 window.visualViewport?.addEventListener("resize",fit)
})();
// Position the monitor and the road's vanishing point, including the cover crop.
addEventListener("DOMContentLoaded",()=>{
 const anchors={maki:[.525,.306,1,1.20],runCity:[.50,.565,197/240,1]};
 const observer=new ResizeObserver(entries=>{
   for(const {target:card} of entries){
     const [x,y,aspect,zoom]=anchors[card.id],w=card.offsetWidth,h=card.offsetHeight;
     if(!w||!h)continue;
     const width=Math.max(w*zoom,h/aspect,w*.5/x,w*.5/(1-x),h*.5/(aspect*y),h*.5/(aspect*(1-y)));
     card.style.setProperty("--photoSize",width+"px auto");
     card.style.setProperty("--photoOrigin",(w/2-width*x)+"px "+(h/2-width*aspect*y)+"px");
   }
 });
 for(const id in anchors){const el=document.getElementById(id);if(el)observer.observe(el)}
});
