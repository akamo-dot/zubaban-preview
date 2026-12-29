"use strict";
// World units are metres. All vertices including the road markings have
// absolute station coordinates. Only the camera moves between frames.
// Old station numbers anchor the hand-authored encounters and art sets.
const dashRoute=[
  ["city",0,500,"住宅街"],["office",2300,600,"オフィス"],
  ["lantern",500,500,"妖怪街"],["school",1700,600,"学校"],
  ["kitchen",1000,700,"台所"],["space",2900,600,"宇宙"],
  ["market",3500,600,"スーパー"],["rainbow",4100,600,"虹の国"],
  ["arcade",4700,300,"ゲームセンター"]
].map(([key,source,length,name],i,list)=>{
  const start=list.slice(0,i).reduce((sum,row)=>sum+row[2],0);
  return {key,source,length,name,start,end:start+length,bay:Math.floor(start/8)}
});
function streetScene(canvas) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: true,
    preserveDrawingBuffer: false,
    powerPreference: "high-performance",
  });
  if (!gl) throw Error("WebGL 2 unavailable");
  const shader = (type, source) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(s));
    return s;
  };
  const program = gl.createProgram();
  gl.attachShader(
    program,
    shader(
      gl.VERTEX_SHADER,
      `#version 300 es
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 atlas;
 layout(location=2) in float brightness;
 uniform vec3 eye; uniform float pull;
 uniform vec4 frame;
 out vec3 uv;
 out float light;
 out vec3 pos;
 out float depth;
 void main(){
   pos=position;
   vec3 rel=position-eye;
   depth=rel.z; if((atlas.z>=44. && atlas.z!=54.) || (atlas.z<0.&&abs(brightness-.065)<.001)|| (atlas.z<0.&&brightness>.09&&brightness!=.117))rel.x-=position.x*pull*(1.-smoothstep(6.,20.,depth));
   uv=atlas;
   light=brightness;
   if(atlas.z>199.5){gl_Position=vec4(position.xy,.99999,1.);return;}
 gl_Position=vec4(rel.xy*frame.xy+frame.zw*rel.z,1.002*rel.z-.16,rel.z);
 }`,
    ),
  );
  gl.attachShader(
    program,
    shader(
      gl.FRAGMENT_SHADER,
      `#version 300 es
 precision highp float;
 precision highp sampler2DArray;
 uniform sampler2DArray photos;
 uniform vec3 fog;
 uniform vec3 grade;
 uniform vec4 times;
 uniform float blur; uniform vec2 curse;
 in vec3 pos;
 in float depth;
 in vec3 uv;
 in float light;
 out vec4 color;
 void main(){
   // Texture array layers are discrete even under perspective interpolation.
   float id=floor(uv.z+.5);
   vec4 tex;
   if(id>199.5){
     vec2 sky=vec2(.5+(uv.x-.5)*.86,min(1.,uv.y/.45));
     vec3 c=vec3(0.);
     if(times.x>0.)c+=texture(photos,vec3(sky,40.)).rgb*times.x;
     if(times.y>0.)c+=texture(photos,vec3(sky,41.)).rgb*times.y;
     if(times.z>0.)c+=texture(photos,vec3(sky,42.)).rgb*times.z;
     if(times.w>0.)c+=texture(photos,vec3(sky,43.)).rgb*times.w;
     color=vec4(mix(c,fog,smoothstep(.72,.97,sky.y)),1.);
     return;
   }
   if(id<-.5){
     tex=vec4(vec3(1.),1.);
   }else{
     tex=texture(photos,uv);
     if(id<36. && depth<12. && blur>.0){
       vec2 d=vec2(.005*blur*(1.-smoothstep(1.,12.,depth)),0.);
       tex=tex*.44+.28*(texture(photos,uv+vec3(d,0.))+texture(photos,uv-vec3(d,0.)));
     }
   }
   if(tex.a<.42)discard;
   vec3 rgb=tex.rgb;
   // Continuous star field behind the station windows, fixed in viewing direction.
   if(id>=88. && id<=90.){
     vec2 d=abs(uv.xy-vec2(.5,.450));
     float mask=max(max(d.y-.260,d.x-.447),d.x+d.y-.633);
     vec2 dir=normalize(vec3(pos.x,pos.y-1.5,depth)).xy;
     vec2 cell=dir*145.;
     vec2 tile=floor(cell);
     float seed=fract(sin(dot(tile,vec2(31.87,18.63)))*3311.3);
     float sparkle=(1.-smoothstep(.02,.16,length(fract(cell)-vec2(seed,.25+.5*fract(seed*15.))))) * smoothstep(.68,.99,seed);
     float haze=exp(-16.*abs(dir.y+.24*dir.x-.07));
     vec3 outside=vec3(.016,.035,.083)+vec3(.05,.1,.19)*haze+vec3(.77,.86,1.)*sparkle;
     outside+=vec3(.05,.14,.24)*exp(-95.*abs(mask));
     rgb=mix(rgb,outside,1.-smoothstep(-.005,.003,mask));
   }
   if(id==-2.){
     id=37.;rgb=texture(photos,vec3(.5+pos.x/6.48,1.-fract(pos.z/8.),37.)).rgb;
   }else if(id<0. && light>.09){
     float radius=length(uv.xy-.5);
     if(radius>.49)discard;
     rgb=texture(photos,vec3(fract(pos.xz*.5),37.)).rgb*(.36+smoothstep(.16,.53,radius)*.57)/light;
   }
   if(abs(id-36.)<.3){
     float x=abs(pos.x),z=pos.z;
     vec2 micro=1.-abs(1.-mod(pos.xz*vec2(.69,.77)+vec2(.31,.18),2.));
     vec3 small=texture(photos,vec3(micro,36.)).rgb;
     vec3 wet=texture(photos,vec3(micro,38.)).rgb;
     rgb=mix(small,rgb,.13)*.86;
     float track=abs(x-1.16);
     rgb*=1.-.105*(1.-smoothstep(.08,.39,track));
     if(times.z>.0)wet=wet*.7+texture(photos,vec3(uv.xy,38.)).rgb*.3;
     rgb=mix(rgb,wet,times.z);
     float wear=smoothstep(.18,.47,tex.r);
     float line=1.-smoothstep(.043,.058,abs(x-2.38));
     float center=(1.-smoothstep(.049,.058,x))*(1.-smoothstep(1.48,1.51,abs(mod(z,8.)-4.)));
     rgb=mix(rgb,vec3(.94,.93,.86),max(line,center)*(.42+.55*wear));
     float crosswalk=(1.-smoothstep(1.64,1.7,min(abs(mod(z+4.,125.)-121.),min(abs(z-285.),abs(z-350.)))))*(1.-smoothstep(.166,.18,abs(mod(pos.x+.28,.56)-.28)))*(1.-smoothstep(2.12,2.18,x));
     rgb=mix(rgb,vec3(.89,.885,.81),crosswalk*(.31+.51*wear));
     if(curse.x>1.5){
       vec2 stone=pos.xz*vec2(1.55,2.46);
       stone.x+=.48*mod(floor(stone.y),2.);
       vec2 joint=abs(fract(stone)-.5);
       float tile=fract(sin(dot(floor(stone),vec2(36.1,19.7)))*321.17);
       float gap=smoothstep(.46,.495,max(joint.x,joint.y))*(1.-smoothstep(6.,17.,depth));
       vec3 granite=mix(wet,small,.24)*(.75+.31*tile)*(1.-.46*gap);
       rgb=granite;
     }
     float trees=smoothstep(.03,.085,abs(mod(z+pos.x*.46,16.)-1.));
     float wire=smoothstep(.002,.035,abs(mod(z+pos.x*.46,16.)-1.64));
     float edge=smoothstep(1.4,2.55,x);
     float facet=abs(mod(z+pos.x*.43,8.)-4.);
     float eave=smoothstep(.96,1.08,pos.x+.36*cos(z*.785)+.69*smoothstep(2.48,2.61,facet));
     rgb*=1.-edge*.2-(.34*eave+.28*(1.-trees)+.14*(1.-wire))*(1.-times.z);
     rgb+=times.z*vec3(.42,.21,.048)*pow(max(0.,cos(z*.393)),6.)*pow(x/2.75,3.);
   }
   if(id>=0.&&id<32.){
     rgb*=.7+.3*smoothstep(0.,1.45,pos.y);
   }
   if(times.z>.0 && id>=0. && id<36.){
     float sodium=pow(max(0.,cos((pos.z+pos.x*.68)*.393)),4.);
     rgb+=times.z*vec3(.33,.158,.055)*sodium*exp(-.42*abs(pos.y-2.));
   }
   if(curse.x>.5){
     if(id==54. && uv.y<.19 && uv.x<.40){
        vec2 p=(uv.xy-vec2(.204,.129))*vec2(.575,1.);
        float lens=length(vec2(mod(p.x+.036,.072)-.036,p.y));
        rgb=mix(rgb,vec3(.78,.24,1.),1.-smoothstep(.021,.029,lens));
        rgb+=vec3(.45,.16,.65)*(1.-smoothstep(.01,.038,lens));
     }
     if(id==51.||id==45.)rgb*=.69+.39*sin(3.7*curse.y+pos.z)+.17*sin(10.*curse.y+pos.z*.7);
     if(id==49.&&uv.x>.13&&uv.x<.82&&uv.y>.15&&uv.y<.72){
       vec2 glyph=fract(uv.xy*vec2(4.,6.));
       float rune=min(abs(glyph.x-.5),abs(glyph.y-fract(glyph.x+floor(uv.y*6.)*.23)));
       rgb=mix(vec3(.09,.06,.13),vec3(.79,.5,1.),1.-smoothstep(.024,.085,rune));
     }
     rgb=mix(rgb,rgb*vec3(1.,.77,1.07),.68);
   }
   if(id>=59.&&id<69.)rgb*=1.22;
   if(curse.x>1.5 && id==36.) {
     float edge=pow(clamp(abs(pos.x)/2.5,0.,1.),3.);
     rgb+=edge*vec3(.33,.104,.02)*pow(max(0.,cos(pos.z*.785-2.7)),3.);
   }
   if(curse.x<.5 && id==37.){
     float x=abs(pos.x);
     if(pos.y<.01){
       vec2 grid=pos.xz*vec2(1.65,1.42);
       bool wood=curse.x==0.;
       if(wood){grid*=vec2(3.4,.54);grid.y+=fract(sin(floor(grid.x)*1.67)*46.);}
       vec2 joint=abs(fract(grid)-.5);
       float gap=smoothstep(.465,.5,max(joint.x,joint.y))*(1.-smoothstep(5.,17.,depth));
       rgb=mix(rgb,wood?vec3(.55,.32,.185):(curse.x< -1.5?vec3(.25,.34,.42):vec3(.58,.54,.5)),.69)*(1.-gap*.47);
       rgb+=vec3(.14,.135,.12)*pow(max(0.,cos(pos.z*.785-2.3)),5.)*(1.-smoothstep(.4,1.4,abs(x-.7)));
       rgb*=1.-.49*smoothstep(1.8,3.2,x);
     }else if(pos.y>3.68)rgb=pos.y<3.74?vec3(1.):mix(rgb,vec3(.78),.82);
   }
   if(curse.x < -2.5 && id==37.){
     float x=abs(pos.x);
     float strip=1.-smoothstep(.025,.073,abs(x-2.54));
     float lamp=pow(max(0.,cos(pos.z*.785)),6.);
     if(curse.x < -4.5){
       vec3 neon=mix(vec3(.16,.68,1.),vec3(1.,.09,.46),smoothstep(-2.,2.,pos.x));
       rgb=rgb*.22+neon*(strip*.83+lamp*.18+.17*smoothstep(1.1,3.1,x));
       if(pos.y>3.65 && pos.y<3.74)rgb=neon;
     }else if(curse.x < -3.5){
       vec3 opal=.5+.5*cos(pos.x*1.86+sin(pos.z*.37)*.71+vec3(0.,2.1,4.2));
       rgb=mix(rgb,vec3(.66,.59,.79)+opal*.28,.64)+strip*.21;
     }else{
       rgb=mix(rgb,vec3(.94,.85,.66),.28)+lamp*.105;
     }
   }
   float mist=.85*smoothstep(9.,67.,depth)+.15*smoothstep(0.,42.,depth);
   float lighting=uv.z< -1.5?mix(light,.96,smoothstep(.06,.5,length(uv.xy-.5))):light;
   color=vec4(mix(rgb*grade*lighting,fog,clamp(mist,0.,1.)),1.);
 }`,
    ),
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniform = (name) => gl.getUniformLocation(program, name);
  const [eye, frame, fog, grade, times, blur] = [
    "eye",
    "frame",
    "fog",
    "grade",
    "times",
    "blur",
  ].map(uniform);
  const tex = gl.createTexture(),
    T = gl.TEXTURE_2D_ARRAY;
  gl.bindTexture(T, tex);
  const size = 512;
  gl.texStorage3D(T, 10, gl.RGBA8, size, size, 110);
  gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  const af = gl.getExtension("EXT_texture_filter_anisotropic");
  if (af)
    gl.texParameterf(
      T,
      af.TEXTURE_MAX_ANISOTROPY_EXT,
      Math.min(4, gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
    );
  const pull = uniform("pull"),
    curse = uniform("curse");
  const buf = gl.createBuffer(),
    data = [],
    ranges = [];
  const vertex = (p, u, v, id, light) => data.push(...p, u, v, id, light);
  function quad(a, b, c, d, id, l = 1, uv = [0, 0, 1, 1]) {
    const [x, y, r, s] = uv;
    vertex(a, x, y, id, l);
    vertex(b, r, y, id, l);
    vertex(c, r, s, id, l);
    vertex(a, x, y, id, l);
    vertex(c, r, s, id, l);
    vertex(d, x, s, id, l);
  }
  const front = (x, z, y, w, h, id, l = 1, uv) =>
    quad(
      [x - w / 2, y + h, z],
      [x + w / 2, y + h, z],
      [x + w / 2, y, z],
      [x - w / 2, y, z],
      id,
      l,
      uv,
    );
  const wall = (x, a, b, y, h, id, l = 1, uv) =>
    quad([x, y + h, a], [x, y + h, b], [x, y, b], [x, y, a], id, l, uv);
  const ground = (x, X, z, Z, y, id, l = 1, uv) =>
    quad([x, y, Z], [X, y, Z], [X, y, z], [x, y, z], id, l, uv);
  const shade = (x, z, w, h) =>
    ground(x - w * 0.5, x + w * 0.5, z, z + h, 0.12, -1, 0.115);
  const mix = (arr, w) =>
    arr[0].map((_, i) => arr.reduce((a, c, j) => a + w[j] * c[i], 0));
  const rand = (n) => {
    const x = Math.sin(n * 13.7621 + 911) * 3689.18;
    return x - Math.floor(x);
  };
  const range = (z) => {
    ranges.push([z, data.length / 7]);
  };

  // Each cuttable prop owns its geometry and contact shadow. The same
  // position and alpha mask are used for drawing and for blade testing.
  const props = [],
    pictures = [],
    poles = new Map();
  let vertices;
  // Faces in world coordinates. Retain the UVs for picking and cut fragments.
  function classroom(s,z,id){
    const start=data.length, faces=[],speaker=id===83,x=s*(speaker?3.105:2.39);
    const y=speaker?2.88:0,h=speaker?.56:.86,w=speaker?.62:1.22;
    function face(a,b,c,d,uv,light){
      quad(a,b,c,d,id,light,uv);
      faces.push({corners:[a,b,c,d],uv,light})
    }
    if(speaker){
      // Shallow cone enclosure fixed to the wall, opening toward the corridor.
      const a=z-.31,b=z+.31,m=s*3.19,n=s*3.035;
      face([m,y+h,a],[n,y+h,a],[n,y,a],[m,y,a],[.90,.13,.994,.90],.64);
      face([m,y,a],[n,y,a],[n,y,b],[m,y,b],[.87,.45,.99,.86],.45);
      face([n,y+h,a],[n,y+h,b],[n,y,b],[n,y,a],[.015,.088,.86,.985],.95);
    }else{
      // Turn the desk toward the aisle. The outermost corner clears the skirting.
      const point=(u,v,t)=>[x+s*(.82*u-.572*v),t,z+.572*u+.82*v];
      function panel(u,v,U,V,lo,hi,uv,l){
        face(point(u,v,hi),point(U,V,hi),point(U,V,lo),point(u,v,lo),uv,l)
      }
      // Keep the parquet UV and joints continuous under contact shadows.
      function contact(X,Z,a,b,Y,k){
        ground(X-a,X+a,Z-b,Z+b,Y,-2,k)
      }
      contact(x,z,.59,.46,.004,.51);
      for(const u of [-.41,.41])for(const v of [-.26,.26]){
        const [X,,Z]=point(u,v,0);contact(X,Z,.087,.08,.008,.22);
        panel(u-.026,v,u+.026,v,0,.78,[.058,.392,.104,.988],.87);
        panel(u,v-.026,u,v+.026,0,.78,[.058,.392,.104,.988],.73);
      }
      for(const u of [-.41,.41])panel(u,-.26,u,.26,.145,.171,[.23,.657,.76,.69],.67);
      panel(-.41,.26,.41,.26,.145,.171,[.23,.657,.76,.69],.76);
      for(const v of [.27,-.27])panel(-.43,v,.43,v,.615,.81,[.06,.211,.947,.397],.89);
      panel(-.43,-.27,-.43,.27,.615,.81,[.15,.217,.71,.394],.64);
      panel(-.475,-.315,.475,-.315,.806,h,[.02,.17,.98,.22],.96);
      panel(-.475,-.315,-.475,.315,.806,h,[.05,.17,.75,.22],.72);
      face(point(-.475,.315,h),point(.475,.315,h),point(.475,-.315,h),point(-.475,-.315,h),[.105,.013,.892,.154],1.08);
    }
    props.push({x,z,y,w,h,id,start,end:data.length,faces});
  }
  function prop(x, z, y, w, h, id, light) {
    const start = data.length;
    if (id === 53) {
      const s = Math.sign(x);
      // Cabinet footprint in metres, from door edge to corner to back.
      const edges = [
        [s * 3.04, z + 0.9],
        [s * 3.42, z],
        [s * 3.95, z + 0.224],
      ];
      shade(s * 3.51, z - 0.02, 0.93, 1.12);
      for (let j = 0; j < 2; j++) {
        const [u, v] = edges[j],
          [a, b] = edges[j + 1];
        quad(
          [u, y + h, v],
          [a, y + h, b],
          [a, y, b],
          [u, y, v],
          j ? 58 : 53,
          light * (j ? 0.69 : 1.1),
          s < 0 ? [1, 0, 0, 1] : [0, 0, 1, 1],
        );
      }
      props.push({ x, z, y, w, h, id, start, end: data.length, edges });
      return;
    }
    if (id === 54) {
      x = 3.14 - w * 0.461;
      ground(3.01, 3.27, z - 0.14, z + 0.14, 0.12, -1, 0.117);
    } else shade(x, z - 0.19, w * 0.78, 0.41);
    front(x, z, y, w, h, id, light);
    props.push({ x, z, y, w, h, id, start, end: data.length });
  }
  function cut(p) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    function erase(from, to) {
      gl.bufferSubData(gl.ARRAY_BUFFER, from * 4, new Float32Array(to - from));
    }
    erase(p.start, p.end);
    if (p.previous) erase(p.previous.wire, p.previous.end);
  }
  function snip(p) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferSubData(
      gl.ARRAY_BUFFER,
      p.wire * 4,
      new Float32Array(p.end - p.wire),
    );
  }
  function reset() {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertices);
  }
  function block(z, j, s, lantern) {
    const i = j + (s > 0 ? 7 : 0),
      v = rand(i + 51),
      v2 = rand(i - 5);
    const scene = Math.min(3, Math.max(0, Math.floor((z + 4) / 125)));
    const id = (lantern?59:8 * scene) + ((j * 5 + (s > 0 ? 3 : 0) + 48) % 8);
    const x = s * (4.08 + v * 0.68),
      h = (lantern?5.4:[5.45, 6.8, 10.4, 9.5][scene]) + v2 * 1.6;
    const d = 0.26 + v2 * 0.72,
      B = z + 8 - d;
    const light = (s > 0 ? 0.88 : 1.04) * (0.94 + v * 0.09);
    // Recessed lot, return walls, projecting eaves, fascia and coping.
    wall(x, z, B, 0.09, h, id, light);
    const inset = [0.05, 0, 0.77, 1];
    front(x + s * 2.5, z, 0.09, 5, h, id, 0.57, inset);
    front(x + s * 2.5, B, 0.09, 5, h, id, 0.63, [0.51, 0, 0.99, 1]);
    wall(8 * s, z, z + 8, 0.02, h * 0.9, id, 0.34);
    if (scene !== 2) {
      // Narrow rainwater pipe, lit rim and contact shadow on the facade.
      const pipe = x - 0.1 * s,
        p = z + 0.16;
      wall(x - 0.01 * s, p, p + 0.19, 0.11, h - 0.08, -1, 0.083);
      wall(
        pipe,
        p,
        p + 0.105,
        0.11,
        h - 0.08,
        37,
        light * 0.66,
        [0.15, 0.21, 0.155, 0.28],
      );
      front(
        (x + pipe) / 2,
        p,
        0.11,
        0.1,
        h - 0.08,
        37,
        light * 0.98,
        [0.13, 0.21, 0.14, 0.28],
      );
      for (let i = 0; i < h - 1; i += 1.7)
        wall(pipe - 0.018 * s, p, p + 0.11, 0.71 + i, 0.042, -1, 0.057);
      // Hip roof with a darker return and layered gutter.
      if (scene === 0) {
        const ridge = x + 2.6 * s;
        quad(
          [ridge, h + 1.82, z],
          [ridge, h + 1.82, B],
          [x - 0.39 * s, h + 0.115, B],
          [x - 0.39 * s, h + 0.115, z],
          35,
          light * 0.41,
          [0.04, 0.04, 0.92, 0.18],
        );
        quad(
          [ridge, h + 1.82, z],
          [ridge, h + 0.08, z],
          [x - 0.39 * s, h + 0.08, z],
          [x - 0.39 * s, h + 0.115, z],
          id,
          0.63,
          [0.02, 0.02, 0.1, 0.15],
        );
      }
    }
    for (const [Y, lip] of [
      [h, 0.38],
      [2.83, 0.21 + v * 0.38],
    ]) {
      if (scene === 2 && Y < h) continue;
      const e = x - s * lip,
        u = Y === h ? 0 : 1 - (Y - 0.09) / h;
      ground(e, x, z, B, Y, id, light * 0.39, [0, u, 1, u + 0.04]);
      front((x + e) / 2, z, Y, lip, 0.134, id, 0.59, [0.3, u, 0.44, u + 0.04]);
      wall(e, z, B, Y, 0.134, id, light * 0.81, [0, u, 1, u + 0.023]);
    }
    // Gates leave gaps in the nearer wall so shop thresholds remain visible.
    const b = s * 3.77;
    if (scene === 0 || scene === 2 || (scene === 3 && v > 0.64)) {
      const m =
        scene === 2 ? (j % 3 ? 35 : 34) : scene === 3 ? 32 : v > 0.6 ? 33 : 32;
      const H = m === 35 ? 1.8 : m === 34 ? 0.96 : 0.62 + v * 0.43;
      const end = z + (scene === 2 ? 7.92 : 5.23 + v * 1.4);
      for (let a = z; a < end; a += 2.7) {
        const r = Math.min(a + 2.7, end);
        wall(b, a, r, 0.11, H, m, light, [0, 0, (r - a) / 2.7, 1]);
        ground(
          b,
          b + s * 0.17,
          a,
          r,
          H + 0.11,
          m,
          light * 1.1,
          [0, 0, 1, 0.07],
        );
      }
      front(b + s * 0.085, z, 0.11, 0.17, H, m, 0.56, [0, 0, 0.07, 1]);
    }

    if (lantern) {
      const row = (j+(s>0?1:0))%3;
      const dp=z+2.8+v*1.6;
      const lamp=row!==0, key=lamp?67:68, H=lamp?1.18:1.12;
      if(lamp) {
        wall(s*3.43,dp-.04,dp+.04,2.72,1.58,-1,.075);
        front(s*4,dp,4.19,1.34,.12,32,.48);
      }
      prop(s*3.43,dp,lamp?1.54:.12,H*pictures[key].width/pictures[key].height,H,key,lamp?1.36:.92);
      return;
    }
    let deco = 44 + scene + ((j + (s > 0 ? 1 : 0)) % 2 ? 4 : 0);
    let dp = z + 1.13 + v2 * 3.45;
    const crossing = Math.round((z + 4 + 8) / 125) * 125 - 8;
    // The light faces approaching traffic across the zebra crossing.
    const station =
      s > 0 && z <= 353.6 && z + 8 > 353.6
        ? 353.6
        : crossing + (s > 0 ? 3.6 : -7.2);
    if (station >= z && station < z + 8) {
      dp = station;
      deco = s > 0 ? 54 : 55;
    } else if (
      (s > 0 && [9, 21, 28, 49, 58].includes(j)) ||
      (s < 0 && [5, 17, 26, 52, 60].includes(j))
    )
      deco = 53;
    else if (j % 13 === 3 && s < 0 && scene !== 2) deco = 56;
    else if (j % 11 === 7 && s > 0 && scene === 0) deco = 57;
    else if (scene === 1 && v > 0.65) deco = 49;
    else if (scene === 3 && j % 3 === (s > 0 ? 1 : 0)) deco = 49;
    else if (scene === 0 && v > 0.76) deco = 51;
    const high = [
      1.05, 1.72, 1.02, 0.83, 1.08, 1.1, 1.1, 4.2, 8, 1.9, 5.75, 2.4, 1.4, 2.6,
    ][deco - 44];
    const wide = (high * pictures[deco].width) / pictures[deco].height;
    const nearest =
      Math.round((dp - (s > 0 ? 11 : 4)) / 16) * 16 + (s > 0 ? 11 : 4);
    if (Math.abs(dp - nearest) < 1.32)
      dp = nearest + (dp < nearest ? -1.34 : 1.34);
    prop(
      s * (deco === 54 ? 2.86 : deco === 55 ? 2.88 : deco === 53 ? 3.4 : 3.22),
      dp,
      0.12,
      wide,
      high,
      deco,
      light,
    );
    if (
      scene === 1 &&
      v2 > 0.44 &&
      deco !== 53 &&
      Math.abs(z + 6.11 - dp) > 1.4
    )
      prop(s * 3.45, z + 6.11, 0.12, 0.72, 0.74, 48, 0.96);
    if (j % 2 === 0) {
      const a = z + 4 + (s > 0 ? 7 : 0);
      const X = s * 2.83;
      // Reference plane z+4 also passes through the centre of the facade bay.
      const start = data.length;
      front(X, a, 0, 2.06, 8, 52, light * 0.79);
      shade(X, a - 0.09, 0.28, 0.21);
      const wire = data.length;
      for (const [offset, Y] of [
        [-0.83, 7.76],
        [0.83, 7.76],
        [0.27, 7.13],
      ]) {
        const x = X + offset;
        for (let k = 0; k < 8; k++) {
          const t = k / 8,
            u = (k + 1) / 8,
            y = Y - 0.39 * Math.sin(t * Math.PI),
            b = Y - 0.39 * Math.sin(u * Math.PI);
          quad(
            [x, y, a + k * 2],
            [x, b, a + k * 2 + 2],
            [x, b - 0.032, a + k * 2 + 2],
            [x, y - 0.032, a + k * 2],
            -1,
            0.065,
          );
        }
      }
      const pole = {
        x: X,
        z: a,
        y: 0,
        w: 2.06,
        h: 8,
        id: 52,
        start,
        wire,
        end: data.length,
        previous: poles.get(s),
      };
      if (pole.previous) pole.previous.nextPole = pole;
      poles.set(s, pole);
      props.push(pole);
    }
  }
  const extensions=[];
  function build() {
    quad([-1, 1, 0], [1, 1, 0], [1, -1, 0], [-1, -1, 0], 200);
    function bay(j,section=dashRoute.findLast(r=>j>=r.bay)||dashRoute[0]){
      const z=j*8,key=section.key;
      if(key!=="city"&&key!=="lantern"){
        const region=["market","rainbow","arcade"].indexOf(key);
        const school=key==="school",space=key==="space",office=key==="office"||space;
        // Side bays, recessed light strips, skirting, ceiling and floor all share camera depth.
        ground(-3.24,3.24,z,z+8,0,37,.96);
        ground(-3.24,3.24,z,z+8,3.75,37,1.16);
        for(const s of [-1,1]){
          const tex=region>=0?95+region*3+(j+(s>0?1:0))%3:office?85+(space?3:0)+(j+(s>0?1:0))%3:69+(school?6:0)+((j*5+(s>0?3:0))%6);
          wall(s*3.2,z,z+8,0,3.75,tex,s>0?.94:.87);
          wall(s*3.17,z,z+8,0,.12,32,.42);
          wall(s*3.15,z,z+8,3.56,.19,37,.72);
          front(s*3.16,z+.04,0,.14,3.74,37,.7);
          ground(s*.55,s*.86,z+1,z+5.7,3.71,37,1.7);
          const id=(region>=0?104+region*2:space?93:office?91:school?83:81)+(j+(s>0?1:0))%2;
          if(school){classroom(s,z+(s>0?1.8:5.8),id);continue}
          const H=id===108?1.84:id===104?.72:.95;
          if(id<83){
            wall(s*2.73,z,z+8,.01,.83,32,.66);
            ground(s*2.72,s*3.2,z,z+8,.84,37,1.1);
          }
          prop(s*2.8,z+(s>0?1.8:5.8),id===94?1.3:id===106||id===107||id===109?1.1:id>=84?0:.86,H*pictures[id].width/pictures[id].height,H,id,1);
        }
        return;
      }
      // Match both ends of the wet and dry road textures across each join.
      ground(
        -2.57,
        2.57,
        z,
        z + 8,
        0,
        36,
        1,
        j % 2 ? [0, 1, 1, 0] : [0, 0, 1, 1],
      );
      for (const s of [-1, 1]) {
        for (let d = 0; d < 8; d += 2) {
          ground(
            s * 2.56,
            s * 2.81,
            z + d,
            z + d + 2,
            0.006,
            37,
            0.85,
            [0.68, 0, 1, 1],
          );
          ground(s * 2.81, s * 8, z + d, z + d + 2, 0.11, 37, 0.9);
          ground(
            s * 2.81,
            s * 4.15,
            z + d,
            z + d + 2,
            0.116,
            z >= 375 ? 39 : 37,
            1,
          );
          wall(
            s * 2.81,
            z + d,
            z + d + 2,
            0.006,
            0.106,
            32,
            0.7,
            [0, 0.16, 1, 0.23],
          );
        }
        block(z, j, s, key==='lantern');
      }
    }
    for(let j=-3;j<640;j++){range(j*8);bay(j)}
    range(5120);
    // The old street continues beyond the gate, but contains no live targets.
    for(let i=1;i<dashRoute.length;i++){
      const first=dashRoute[i].bay,kind=dashRoute[i-1];
      const save=props.length,from=data.length/7;
      for(let j=first;j<first+13;j++)bay(j,kind);
      extensions.push({at:first*8,cut:ranges[first+3][1],from,count:data.length/7-from});
      props.length=save;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    vertices = new Float32Array(data);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW);
    props.sort((a, b) => a.z - b.z);
    for (const [i, n, off] of [
      [0, 3, 0],
      [1, 3, 12],
      [2, 1, 24],
    ]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, off);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    data.length = 0;
  }
  const fogColors = [
    [0.79, 0.87, 0.94],
    [1, 0.74, 0.51],
    [0.116, 0.163, 0.27],
    [0.89, 0.78, 0.79],
  ];
  const grades = [
    [1, 0.993, 0.974],
    [1.06, 0.902, 0.775],
    [0.72, 0.81, 0.98],
    [0.956, 0.91, 1.008],
  ];
  function draw(
    D,
    W,
    H,
    F,
    CX,
    HY,
    cam,
    sx,
    sy,
    speed,
    calm,
    magnet = 0,
    haunted = false,
    time = 0,
    era = 0,
  ) {
    gl.uniform1f(pull, magnet);
    const key=dashRoute[era].key;
    gl.uniform2f(curse, haunted?1:({lantern:2,kitchen:-1,office:-2,space:-2,market:-3,rainbow:-4,arcade:-5}[key]||0),time);
    const a = Math.max(0, Math.min(3, (D + 21) / 125)),
      i = Math.floor(a);
    let u = Math.min(1, ((a - i) * 125) / 42);
    u = u * u * (3 - 2 * u);
    const w = [0, 0, 0, 0];
    w[Math.max(0, i - 1)] = 1 - u;
    w[i] += u;
    if (D >= 354) {
      const t = Math.min(1, (D - 354) / 42),
        v = t * t * (3 - 2 * t);
      w[2] = 1 - v;
      w[3] = v;
    }
    if(D>473){
      let night=Math.min(1,(D-473)/35);
      w[2]=night; w[3]=1-night;
    }
    if(era>=1){w.fill(0);w[key==="lantern"?2:0]=1}
    const tint = mix(grades, w),
      haze = mix(fogColors, w);
    if(key==="arcade")haze.splice(0,3,.12,.045,.19);
    if(key==="rainbow")haze.splice(0,3,.91,.76,.97);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(...haze, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(eye, cam.x, 1.5 + cam.y, D);
    gl.uniform4f(
      frame,
      (2 * F) / W,
      (2 * F) / H,
      (2 * (CX + sx)) / W - 1,
      1 - (2 * (HY + sy)) / H,
    );
    gl.uniform4fv(times, w);
    gl.uniform3fv(fog, haze);
    gl.uniform3fv(grade, tint);
    gl.uniform1f(blur, calm ? 0 : Math.min(2, speed / 10));
    const start = Math.max(0, Math.floor(D / 8) + 2),
      end = Math.min(ranges.length - 1, start + 12);

    const extension=extensions[era],lo=ranges[Math.max(start,dashRoute[era].bay+3)][1],hi=ranges[end][1];
    const clipped=extension&&hi>extension.cut;
    gl.drawArrays(gl.TRIANGLES,lo,Math.max(0,(clipped?extension.cut:hi)-lo));
    if(clipped)gl.drawArrays(gl.TRIANGLES,extension.from,extension.count);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    return { tint, haze };
  }
  const posted=new Set();
  async function load(image,ids,init=false) {
    const files = [
      ...Array.from({ length: 44 }, (_, i) => "view" + i),
      ...Array.from({ length: 4 }, (_, i) => "side" + i),
      ...Array.from({ length: 4 }, (_, i) => "view" + (44 + i)),
      "r001_out",
      "drinks_mid",
      "overhead_mid",
      "r005_mid",
      "r002_mid",
      "r006_mid",
      "drinks_side", ...Array.from({length:8},(_,i)=>"inn"+i), "paperLamp","cask", ...Array.from({length:12},(_,i)=>"hall"+i),"kettle","ricepot","speaker","schooldesk",...Array.from({length:6},(_,i)=>"hall"+(12+i)),"swivel","brief","meteor","solar",
      ...Array.from({length:9},(_,i)=>"hall"+(18+i)),"basket","milkBox","sugarStar","cocoa","cabinet","prize",
    ];
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d");
    if(!vertices){
      // Geometry only needs the original aspect ratios, not decoded pixels.
      [[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[621,621],[500,487],[208,500],[500,479],[500,476],[528,547],[415,582],[535,570],[173,588],[589,2048],[300,600],[345,600],[193,480],[457,480],[168,480],[198,720],[443,442],[443,442],[443,442],[443,442],[443,442],[443,442],[443,442],[443,442],[195,405],[298,398],[724,181],[724,181],[724,181],[724,181],[724,181],[724,181],[724,181],[724,181],[724,181],[724,181],[724,181],[724,181],[360,388],[349,346],[317,395],[403,382],[508,508],[508,508],[508,508],[508,508],[508,508],[508,508],[350,414],[402,357],[402,359],[412,354],[406,406],[406,406],[406,406],[406,406],[406,406],[406,406],[406,406],[406,406],[406,406],[396,318],[179,383],[371,326],[348,332],[282,446],[346,357]].forEach(([width,height],i)=>pictures[i]={width,height});
      build()
    }
    let n=0;
    async function worker(){
      while(n<ids.length){
        const j=ids[n++];
        if(posted.has(j))continue;
        const im=await image(files[j]);
        if(j>=44)pictures[j]=im;
        if(!init)await new Promise(r=>setTimeout(r,12));
        gl.bindTexture(T,tex);
        // Upload only this layer. Regenerating the entire array at each gate stalls the GPU.
        for(let m=0;m<10;m++){
          const w=size>>m;
          g.clearRect(0,0,w,w);g.drawImage(im,0,0,w,w);
          gl.texSubImage3D(T,m,0,0,j,w,w,1,gl.RGBA,gl.UNSIGNED_BYTE,c)
        }
        posted.add(j);
      }
    }
    await Promise.all(Array.from({length:init?4:1},worker));
  }
  return { load, draw, forget(ids){for(const j of ids)if(j>=44){const {width,height}=pictures[j];pictures[j]={width,height};posted.delete(j)}}, props, pictures, cut, snip, reset };
}
