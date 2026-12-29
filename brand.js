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
  const logo = $("logo"),
    ctx = logo.getContext("2d");
  // The original JPEG has a white matte. Key it at native size before the browser scales the logo.
  const homeImage=new Image();
  homeImage.onload=()=>{
    ctx.drawImage(homeImage,0,0);
    const frame=ctx.getImageData(0,0,logo.width,logo.height),px=frame.data;
    for(let i=0;i<px.length;i+=4){
      const white=Math.min(px[i],px[i+1],px[i+2]);
      px[i+3]=Math.min(255,(255-white)*92)
    }
    ctx.putImageData(frame,0,0)
  };
  homeImage.src="./home161.jpg";
  // Independent brush plates. A single blade axis is used by the title and fracture frames.
  const accent="M100 26Q115 9 122 16Q136 30 127 55L122 50 119 58Q115 37 100 26ZM128 14Q143 -1 151 7Q162 19 153 43L150 37 147 44Q143 28 128 14Z";
  const ink={
    ズ:"M4 76Q25 64 78 46L74 44 88 42Q101 37 114 63L110 74 104 75Q88 110 74 126Q127 143 150 204L135 190 141 204Q102 172 58 148Q25 187 -30 211L-10 193 -27 201Q46 144 71 82Q31 99 15 103L8 99 3 105Q-3 95 4 76Z"+accent,
    バ:"M38 77Q43 66 57 65L54 70Q77 68 74 86Q51 166 -20 201L-6 187 -25 198Q30 144 38 77ZM81 70Q107 66 111 76L109 80Q135 120 144 177L139 168 140 186 107 201 110 194 101 197Q107 140 81 70Z"+accent,
    ー:"M-6 117Q36 103 155 95L144 100 163 101Q109 124 21 144L5 149Q-8 145 -6 117Z",
    ン:"M27 56Q61 47 90 75L77 103 70 96 69 105Q52 74 27 56ZM24 167L32 166Q109 124 161 26L156 49 169 33Q125 151 41 205L44 199 31 210Q18 193 24 167Z"
  };
  let seed=4921;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  function stamp(key){
    const tile=make(520,500),g=tile.getContext("2d"),p=new Path2D(ink[key]);
    g.setTransform(2,0,-.32,2,140,28);
    const paint=g.createLinearGradient(0,0,0,214);
    for(const [t,col] of [[0,"#eff6ff"],[.33,"#ffffff"],[.62,"#f8f6ee"],[1,"#bac7d5"]])paint.addColorStop(t,col);
    g.fillStyle=paint;g.fill(p);g.clip(p);
    g.globalCompositeOperation="destination-out";
    for(let i=0;i<920;i++){
      const x=random()*210-35,y=random()*220,k=random()**5*19+1;
      g.globalAlpha=.12+.63*random();g.beginPath();g.moveTo(x,y);g.lineTo(x+random()*1.9,y+.6);g.lineTo(x-k,y+k*.72);g.fill()
    }
    return tile
  }
  const tiles=Array.from(name,stamp);
  const movie=make(1400,600);
  function lettering(g,full,count=6,age=1){
    const x=[50,167,278,389,493,550];
    const scales=[.85,.72,.72,.755,.53,.865];
    g.save();g.shadowColor="#000b";g.shadowBlur=9;g.shadowOffsetY=5;
    tiles.forEach((tile,i)=>{
      if(i>=count)return;
      const k=scales[i],bump=i===count-1?Math.max(0,1-age/.15)**2:0;
      g.save();g.translate(x[i]+k*51,150+(350-x[i])*.067);
      g.scale(k*(full?(i===4?.82:i===5?.94:.885):.925)*(1+bump*.38),k*(1+bump*.54));g.drawImage(tile,-125,-125,260,250);g.restore()
    });g.restore()
  }
  function finish(){

    for(const [out,full] of [[movie.getContext("2d"),true]]){
      out.setTransform(2,0,0,2,0,0);out.clearRect(0,0,700,300);
      for(const sign of [-1,1]){
        out.save();out.beginPath();out.moveTo(0,185);out.lineTo(700,115);out.lineTo(700,sign<0?0:300);out.lineTo(0,sign<0?0:300);out.closePath();out.clip();
        out.translate(sign*5,sign*6);lettering(out,full);out.restore()
      }
      const edge=out.createLinearGradient(0,0,700,0);
      for(const [t,color] of [[0,"#849bb700"],[.31,"#acc7d7"],[.66,"#fff"],[1,"#deedff00"]])edge.addColorStop(t,color);
      out.fillStyle=edge;out.shadowColor="#8acaff";out.shadowBlur=6;
      out.beginPath();out.moveTo(0,185);out.lineTo(438,139);out.lineTo(700,115);out.lineTo(438,143);out.fill();out.shadowBlur=0
    }
  }
  finish();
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
    c.drawImage(movie, 458, 87, 730, 313);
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
    card,tiles,movie,lettering,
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
