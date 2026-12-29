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
  const tiles=Array.from(name,stamp),short=Array.from("ズババン",stamp);
  const movie=make(1400,600);
  function lettering(g,full,count=6,age=1){
    const x=full?[50,167,278,389,493,550]:[68,245,403,550];
    const scales=full?[.85,.72,.72,.755,.53,.865]:[1.06,.955,.965,1.035];
    g.save();g.shadowColor="#000b";g.shadowBlur=9;g.shadowOffsetY=5;
    (full?tiles:short).forEach((tile,i)=>{
      if(i>=count)return;
      const k=scales[i],bump=i===count-1?Math.max(0,1-age/.15)**2:0;
      g.save();g.translate(x[i]+k*51,150+(350-x[i])*.067);
      g.scale(k*(full?(i===4?.82:i===5?.94:.885):.925)*(1+bump*.38),k*(1+bump*.54));g.drawImage(tile,-125,-125,260,250);g.restore()
    });g.restore()
  }
  // Home lettering has its own proportions. The opening uses the full title plates.
  function homeMark(g){
    g.setTransform(1,0,0,1,0,0);
    g.clearRect(0,0,logo.width,logo.height);
    g.save();g.translate(6,66);g.scale(1.08,1.08);
    const paper=make(1400,470),b=paper.getContext("2d");
    b.scale(1.08,1.08);
    let state=8917;
    const rand=()=> (state=state*16807%2147483647)/2147483647;
    const wash=b.createLinearGradient(0,22,28,409);
    wash.addColorStop(0,"#f5f8ff");wash.addColorStop(.47,"#fffef9");wash.addColorStop(.82,"#fff");wash.addColorStop(1,"#c2c7d4");
    function brush(path,x=0,y=0,w=1,h=1){
      b.save();b.translate(x,y);b.scale(w,h);const p=new Path2D(path);
      b.fillStyle=wash;b.fill(p);
      b.strokeStyle="#fff9";b.lineWidth=1.4;
      for(let i=0;i<7;i++){
        b.save();b.translate(rand()*7-4,rand()*5-3);b.setLineDash([rand()*25+2,rand()*31+6]);b.stroke(p);b.restore()
      }
      b.clip(p);b.globalCompositeOperation="destination-out";
      for(let j=0;j<690;j++){
        const x=rand()*355,y=rand()*418,k=rand()**6*35+1;
        b.globalAlpha=rand()*.57;b.beginPath();b.moveTo(x,y);b.lineTo(x+rand()*2,y+1);b.lineTo(x-k,y+k*.77);b.fill()
      }
      b.restore()
    }
    function marks(x,y,k){
      brush("M1 57Q2 29 77 0C52 19 38 65 14 68Q-1 70 1 57ZM50 74C37 55 79 21 111 0Q95 19 83 51C73 76 57 90 50 74Z",x,y,k,k)
    }
    brush("M51 139C7 200 86 154 139 126C212 87 249 96 273 138C301 186 253 186 189 251Q246 281 324 410Q248 349 151 294Q102 332 13 414Q92 277 195 172C132 185 80 272 35 243C0 222 7 163 51 139Z");
    marks(210,22,1);
    function ba(x,y,w,h){
      brush("M8 112C84 7 142 72 98 143Q69 192 0 235Q25 189 44 131L25 146Q46 122 47 108Q31 91 8 112ZM81 49C168 -31 221 37 203 128Q181 220 53 304C106 237 159 112 129 66Q113 40 81 49Z",x,y,w,h)
    }
    ba(269,88,1.16,1);marks(439,30,.80);
    ba(515,76,1.25,1.02);marks(695,8,.92);
    brush("M816 138C862 57 989 25 1013 91C1030 138 956 180 909 197Q938 136 897 130Q861 119 816 138ZM817 267C868 232 903 221 925 213L853 292Q970 212 1148 52C1088 167 1001 299 884 362C792 410 748 322 817 267Z");
    brush("M1148 273Q1158 136 1201 58C1248 -19 1301 38 1256 109Q1185 237 1148 273ZM1095 352C1081 308 1151 270 1170 301C1194 342 1108 396 1095 352Z");
    for(const [x,y,r] of [[60,117,11],[331,116,8],[482,323,7],[796,300,8],[1196,276,6],[744,350,4],[1114,78,6]]){
      b.fillStyle="#fff";b.beginPath();b.ellipse(x,y,r*.54,r*1.2,.78,0,7);b.fill()
    }
    g.shadowBlur=12;g.shadowColor="#000";g.shadowOffsetY=6;
    g.drawImage(paper,0,0,1400/1.08,470/1.08);g.shadowBlur=g.shadowOffsetY=0;
    g.translate(8,285);g.rotate(-.0934);
    const metal=g.createLinearGradient(0,-10,0,8);
    for(const [offset,color] of [[0,"#fff"],[.18,"#838899"],[.39,"#dae1ed"],[.48,"#11141d"],[.76,"#020309"],[1,"#e2edff"]])metal.addColorStop(offset,color);
    g.fillStyle=metal;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(180,-10,635,-9);g.quadraticCurveTo(1110,-9,1276,0);g.quadraticCurveTo(1060,8,635,7);g.quadraticCurveTo(143,8,0,0);g.fill();
    g.strokeStyle="#eef4ff";g.lineWidth=1.7;g.beginPath();g.moveTo(32,-1);g.quadraticCurveTo(634,-17,1240,-1);g.stroke();
    for(const x of [418,876]){const shine=g.createRadialGradient(x,-5,0,x,-5,59);shine.addColorStop(0,"#fff");shine.addColorStop(1,"#fff0");g.save();g.translate(0,-4);g.scale(1,.18);g.fillStyle=shine;g.fillRect(x-60,-65,120,121);g.restore()}
    g.restore()
  }
  function finish(){
    homeMark(ctx);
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
