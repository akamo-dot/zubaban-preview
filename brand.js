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

  // Native pixel bounds of ズ, バ, ー, ン in the supplied sheet.
  const movie=make(1400,600),tiles=[];
  const ready=new Promise(resolve=>{
    const sheet=new Image();
    sheet.onload=()=>{
      const parts=[[36,48,268,337],[352,62,265,292],[669,163,232,109],[968,85,270,274]].map(([x,y,w,h])=>{
        const tile=make(w,h),g=tile.getContext("2d");
        g.drawImage(sheet,x,y,w,h,0,0,w,h);
        const frame=g.getImageData(0,0,w,h),px=frame.data;
        // Use the local white level to suppress JPEG speckle within the ink.
        for(let i=0;i<px.length;i+=4){
          const luma=px[i];
          const adjacent=i>=w*4&&i+4*w<px.length?(px[i-4]+px[i+4]+px[i-w*4]+px[i+w*4])/4:luma;
          px[i+3]=Math.max(0,Math.min(255,(254.9-(luma*.43+adjacent*.57))*158))
        }
        g.putImageData(frame,0,0);return tile
      });
      tiles.push(...[0,1,1,1,2,3].map(i=>parts[i]));finish();resolve()
    };
    sheet.onerror=()=>resolve();
    sheet.src="./letters162.jpg"
  });
  function lettering(g,full,count=6,age=1){
    const layout=[[78,165,151],[201,159,114],[306,151,114],[411,143,114],[513,138,92],[621,128,140]];
    g.save();g.shadowColor="#000b";g.shadowBlur=9;g.shadowOffsetY=5;
    tiles.forEach((tile,i)=>{
      if(i>=count)return;
      const [x,y,w]=layout[i],h=w*tile.height/tile.width;
      const bump=i===count-1?Math.max(0,1-age/.15)**2:0;
      g.save();g.translate(x-(i===5?bump*18:0),y);g.scale(1+bump*.38,1+bump*.54);
      g.drawImage(tile,-w/2,-h/2,w,h);g.restore()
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
