"use strict";
const brand = (() => {
  const name = "ズバババーン",
    motto = "斬っちゃダメなものほど、気持ちいい。";
  const make = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };
  // Keep the two-row title for the movie and share cards.
  const home=new Image();
  home.onload=()=>{
    const canvas=$("logo"),g=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
    g.drawImage(home,0,-55);
    // Only remove the exterior white matte. Preserve the paper inside the ink outline.
    const frame=g.getImageData(0,0,w,h),a=frame.data,q=new Uint32Array(w*h);
    let start=0,end=0;
    function visit(i){
      const j=i*4;
      if(a[j+3]&&Math.min(a[j],a[j+1],a[j+2])>158){a[j+3]=0;q[end++]=i}
    }
    for(let x=0;x<w;x++){visit(x);visit((h-1)*w+x)}
    while(start<end){
      const i=q[start++];
      if(i%w)visit(i-1);
      if(i%w<w-1)visit(i+1);
      if(i>=w)visit(i-w);
      if(i<w*(h-1))visit(i+w)
    }
    g.putImageData(frame,0,0)
  };
  home.src="./home166.jpg";
  const logo = make(1278,976),
    ctx = logo.getContext("2d");

  let logoReady=false;
  const movie=make(1278,976),tiles=[];
  const ready=Promise.all([4,0,1,2,3].map(i=>new Promise(resolve=>{
    const img=new Image();
    img.onload=()=>{
      if(i===4){ctx.drawImage(img,0,-220);logoReady=true}
      else tiles[i]=img;
      finish();resolve()
    };
    img.onerror=()=>resolve();
    img.src="./ink163-"+i+".png"
  })));
  // Bounds in the supplied two-row artwork, excluding transparent top padding.
  const positions=[[175,74,420],[494,96,324],[730,89,314],[16,310,1241]];
  function lettering(g,count,age){
    if(count===4&&age>=.23&&logoReady){g.drawImage(logo,0,0);return}
    if(!tiles[0]&&logoReady){g.drawImage(logo,0,0);return}
    const reveal=count===4&&logoReady?Math.min(1,Math.max(0,(age-.10)/.13)):0;
    g.save();
    if(reveal){g.globalAlpha=reveal;g.drawImage(logo,0,0)}
    g.globalAlpha=1-reveal**3;g.shadowColor="#000d";g.shadowBlur=10;g.shadowOffsetY=5;
    tiles.forEach((tile,i)=>{
      if(i>=count)return;
      const [x,y,w]=positions[i],h=w*tile.height/tile.width;
      const punch=i===count-1?Math.max(0,1-age/(i===3?.19:.155))**3:0;
      g.save();g.translate(x+w/2,y+h/2);g.scale(1+punch*(i===3?.04:.22),1+punch*.42);
      g.drawImage(tile,-w/2,-h/2,w,h);g.restore()
    });g.restore()
  }
  function finish(){
    const out=movie.getContext("2d");
    out.clearRect(0,0,1278,976);
    for(const side of [-1,1]){
      out.save();out.beginPath();out.moveTo(0,552);out.lineTo(1278,424);
      out.lineTo(1278,side<0?0:976);out.lineTo(0,side<0?0:976);out.closePath();out.clip();
      out.translate(side*6,side*8);lettering(out,4,1);out.restore()
    }
  }
  let item = "",
    n = 0;
  function hit(id, swing) {
    item = photoCatalog.get(id)?.name || item;
    if (swing) {
      if (swing.scored) return;
      swing.scored = true;
    }
    n++;
  }
  function result() {
    if (matGame.active)
      return {
        what: matGame.subject,
        count: matGame.swings,
      };
    return { what: item, count: n };
  }
  function caption(r) {
    return r.count && r.what
      ? r.what + "を、ズバった。"
      : "斬っちゃダメなものほど、気持ちいい。";
  }
  function show() {

    const r = result();
    $("outcome").textContent = caption(r);
    $("resultBrand").hidden = false;
  }
  function card(r) {
    const card = make(1200, 630),
      c = card.getContext("2d");
    c.fillStyle = "#080c17";
    c.fillRect(0, 0, 1200, 630);
    const im = $("mark");
    if (im.naturalWidth) {
      c.drawImage(im, 0, 65, 500, 500);
      const vignette = c.createRadialGradient(250, 315, 210, 250, 315, 250);
      vignette.addColorStop(0, "#080c1700");
      vignette.addColorStop(1, "#080c17");
      c.fillStyle = vignette;
      c.fillRect(0, 65, 500, 500);
    }
    c.drawImage(movie, 570, 12, 492, 376);
    c.textAlign = "center";
    c.fillStyle = "white";
    c.font = "bold 34px sans-serif";
    c.fillText(caption(r), 816, 460, 670);
    if (r.count) {
      c.fillStyle = "#86dcff";
      c.font = "bold 38px sans-serif";
      c.fillText(r.count + "太刀", 816, 532);
    }
    return card;
  }
  return {
    name,
    ready,card,tiles,movie,lettering,
    finish,
    hit,
    show,
    reset() {
      item = "";
      n = 0;
      $("resultBrand").hidden = true;
    },
    message() {
      const r = result(),
        choices = ["ストレスやわー。もうズバるしかないわ。", motto];
      if (r.what && r.count) choices.push(caption(r) + r.count + "太刀。");
      return {
        r,
        text: name + "　" + choices[Math.floor(Math.random() * choices.length)],
      };
    },
  };
})();
