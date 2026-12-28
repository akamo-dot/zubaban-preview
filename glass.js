"use strict";
// Separate the impact, plate resonance, fracture front and falling chips.
const GLASS_GAIN=.8;
function thickGlass(osc,nz,volume=1){
  if(typeof recording==='function'&&recording('shatter',.96,.68*volume))return;
  volume*=GLASS_GAIN;
  const rate=.94+Math.random()*.11;
  osc("sine",162*rate,49,.28,.56*volume);
  osc("sine",289*rate,134,.18,.26*volume,.005);
  nz("lowpass",1450,83,.78,.24,.91*volume,0,false,.001,true);
  nz("bandpass",840*rate,282,2,.32,.56*volume,.012,true,.002);
  for (const [f,t,v] of [[1890,.007,.53],[3700,.026,.38],[1260,.053,.41],[2670,.082,.28]]){
    nz("bandpass",f*rate,f*.62,2.4,.16,v*volume,t,true,.001);
  }
  for(let i=0;i<9;i++){
    const at=.105+i*.048+Math.random()*.029, f=1170+Math.random()*2750;
    nz("bandpass",f,f*.91,12,.125+Math.random()*.15,volume*(.31-.023*i),at,true,.001);
    if(i%3===0)nz("lowpass",840,175,1,.09,.21*volume,at,false,.001,true);
  }
}
