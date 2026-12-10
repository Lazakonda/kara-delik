// An illustrated gas giant (not a particular real planet). Stable spherical
// normals and a moving longitudinal texture are drawn into a small local tile.
const PI=Math.PI, TAU=2*PI;
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
export function planetFlyby(seconds,width,height) {
  const t=((Math.max(0,seconds)%27)+27)%27;
  if(t>=8.4||width<1||height<1)return null;
  const portrait=width<height, travel=smooth(t/8.4);
  return {
    x:width*(portrait?1.02:1.0)+width*.60*travel,
    y:height*(portrait?.77:.78)+height*.37*travel,
    radius:Math.min(width,height)*(portrait?.56:.48)*(1+.22*travel),
    reveal:1-smooth((t-6.6)/1.8),
  };
}
export function planetLight(x,y,z) {
  // Direction of the cool star above and left of the camera.
  return -.782*x-.489*y+.386*z;
}
function atmosphere(x,y,r) {
  return Math.pow(Math.max(0,-.81*x-.49*y+.085)/Math.max(1,r),1.85);
}
export function createPlanetFlyby(doc,{size=252}={}) {
  const tile=doc.createElement('canvas');tile.width=tile.height=size;
  const ctx=tile.getContext('2d'), frame=ctx?.createImageData?.(size,size);
  if(!frame?.data)return null;
  const pixels=frame.data, stride=7, basis=new Float32Array(size*size*stride);
  const span=2.28, step=span/size;
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=(i+.5-size*.5)*step,y=(j+.5-size*.5)*step,r=Math.hypot(x,y);
    const k=(j*size+i)*stride;
    basis[k]=r;
    if(r>1.14)continue;
    const z=Math.sqrt(Math.max(0,1-r*r));
    // Tilt the spin axis in projection, leaving the illumination direction fixed.
    const lat=Math.asin(Math.max(-1,Math.min(1,y*.951+x*.309)));
    const lon=Math.atan2(x*.951-y*.309,z);
    basis[k+1]=lat;basis[k+2]=lon;basis[k+3]=planetLight(x,y,z);
    basis[k+4]=atmosphere(x,y,r);basis[k+5]=z;
    basis[k+6]=Math.sin(i*19.742+j*13.843)*.5+Math.cos(i*3.332-j*17.64)*.5;
  }
  let last=-Infinity;
  function paint(time){
    for(let i=0,k=0,o=0;i<size*size;i++,k+=stride,o+=4) {
      const r=basis[k];
      if(r>=1.14){pixels[o+3]=0;continue;}
      const rim=basis[k+4];
      const surface=1-smooth((r-(1-step))/(2*step));
      const halo=Math.exp(-Math.max(0,r-1)*34)*rim*(1-smooth((r-1.07)/.07))*.50;
      const air=halo*(1-surface),alpha=surface+air;
      if(alpha<.001){pixels[o+3]=0;continue;}
      if(surface===0){pixels[o]=93;pixels[o+1]=180;pixels[o+2]=255;pixels[o+3]=Math.round(255*alpha);continue;}
      const lat=basis[k+1], lon=basis[k+2]+time*.17, light=basis[k+3], z=basis[k+5], grit=basis[k+6];
      const jet=Math.sin(lon*5.8+lat*18.7)+.63*Math.sin(lon*11.0-lat*13.9);
      const bands=Math.sin(lat*23.5+.45*jet)+.32*Math.sin(lat*61+jet*.95);
      const eddy=Math.sin(lon*13+lat*36+jet*1.8)*Math.cos(lat*55+Math.sin(lon*18+lat*7)*.9);
      const cloud=clamp(.46+bands*.26+eddy*.14+grit*.035);
      const heat=clamp(.38+Math.sin(lat*6.5-lon*2.1)*.32+.24*cloud);
      const lit=.044+.92*Math.pow(Math.max(0,light),.72);
      const edge=Math.pow(1-z,3.4)*rim*1.33;
      const blue=27+177*cloud, gold=15+226*cloud;
      const red=mix(18+blue*.61,gold,heat)*lit+45*edge;
      const green=mix(36+blue*.87,27+gold*.86,heat)*lit+122*edge;
      const blueChannel=mix(61+blue,38+gold*.70,heat)*lit+228*edge;
      pixels[o]=(red*surface+93*air)/alpha;
      pixels[o+1]=(green*surface+180*air)/alpha;
      pixels[o+2]=(blueChannel*surface+255*air)/alpha;
      pixels[o+3]=Math.round(255*alpha);
    }
    ctx.putImageData(frame,0,0);last=time;
  }
  return (context,width,height,time)=>{
    const pose=planetFlyby(time,width,height);
    if(!pose||pose.reveal<.01||pose.x-pose.radius>width+12||pose.y-pose.radius>height+12)return;
    if(time<last||time-last>.167)paint(time);
    const d=pose.radius*span;
    const incoming=context.globalAlpha;
    context.globalAlpha=incoming*pose.reveal;
    try{context.drawImage(tile,pose.x-d*.5,pose.y-d*.5,d,d);}
    finally{context.globalAlpha=incoming;}
  };
}
