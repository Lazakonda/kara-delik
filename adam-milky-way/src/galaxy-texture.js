// Seeded texture stamps for the Canvas 2D galaxy. No runtime network, WebGL or photo assets.
const cache = new WeakMap();
const smooth = t => t*t*(3-2*t);
const mix = (a,b,t) => a+(b-a)*t;
const clamp = x => Math.max(0,Math.min(1,x));
function hash(x,y,s) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
function noise(x,y,s) {
  const ix=Math.floor(x), iy=Math.floor(y), u=smooth(x-ix), v=smooth(y-iy);
  return mix(mix(hash(ix,iy,s),hash(ix+1,iy,s),u),mix(hash(ix,iy+1,s),hash(ix+1,iy+1,s),u),v);
}
function fbm(x,y,s) {
  let value=0, amplitude=.54;
  for(let i=0;i<4;i++){
    value+=amplitude*noise(x,y,s+i*137);
    [x,y]=[x*1.68-y*.95,x*.91+y*1.78];
    amplitude*=.50;
  }
  return value;
}
function normalize(options={}) {
  return {kind:options.kind==='dust'?'dust':'cloud',
    color:typeof options.color==='string'&&/^#[\da-f]{6}$/i.test(options.color)?options.color.toLowerCase():'#9daccf',
    seed:Number(options.seed??1647)>>>0,
    size:Number.isFinite(options.size)?Math.max(24,Math.min(96,Math.round(options.size))):64};
}
// Pixel helper intentionally independent of browser/canvas for deterministic regression checks.
export function galaxyTexturePixels(options) {
  const {kind,color,seed,size}=normalize(options), dust=kind==='dust', data=new Uint8ClampedArray(size*size*4);
  const rgb=[1,3,5].map(start=>parseInt(color.slice(start,start+2),16));
  const rotation=(hash(17,-5,seed)-.5)*1.25, co=Math.cos(rotation), si=Math.sin(rotation);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const u=(i+.5)*2/size-1,v=(j+.5)*2/size-1;
    const radius=Math.hypot(u,v);
    if(radius>=.98)continue;
    const falloff=smooth(clamp((1-radius)*1.32));
    const x=u*co-v*si,y=u*si+v*co;
    const shiftA=fbm(x*2.1+3,y*2.4-3,seed+14)-.5;
    const shiftB=fbm(x*2.7-6,y*2.0+3,seed+284)-.5;
    const a=x+shiftA*.69,b=y+shiftB*.83;
    const broad=fbm(a*3.3,b*4.2,seed+7);
    const striae=fbm(a*1.7+b*.8,(b+shiftA*.24)*(dust?15:10),seed+33);
    const ridge=Math.pow(clamp(1-Math.abs(striae-.51)*4),3);
    const fine=fbm(a*21,b*26,seed+625);
    const fleck=hash(i,j,seed+123);
    const erosion=clamp((broad*.67+striae*.22+fine*.11-.24)*2.18);
    const grain=.90+.15*fleck;
    const opticalDepth=dust?
      falloff*grain*clamp(erosion*.88+ridge*.3)*.88:
      falloff*grain*clamp(Math.pow(erosion,1.27)*.91+ridge*.22*(.35+broad))*1.03;
    const offset=(j*size+i)*4;
    const lit=dust?.71+broad*.33:.79+broad*.42+ridge*.05;
    const heated=dust?0:clamp(ridge*erosion-.20)*.14;
    data[offset]=rgb[0]*lit+(255-rgb[0])*heated;
    data[offset+1]=rgb[1]*lit+(226-rgb[1])*heated;
    data[offset+2]=rgb[2]*lit+(187-rgb[2])*heated;
    data[offset+3]=255*opticalDepth;
  }
  return {size,data};
}
export function makeGalaxyTexture(doc, options) {
  const resolved=normalize(options), key=Object.values(resolved).join('|');
  let textures=cache.get(doc);
  if(!textures){textures=new Map();cache.set(doc,textures);}
  if(textures.has(key))return textures.get(key);
  const stamp=doc.createElement('canvas');
  stamp.width=stamp.height=resolved.size;
  const ctx=stamp.getContext('2d');
  if(ctx){
    const {data,size}=galaxyTexturePixels(resolved);
    const frame=ctx.createImageData(size,size);
    frame.data.set(data);
    ctx.putImageData(frame,0,0);
  }
  if(textures.size>=24)textures.delete(textures.keys().next().value);
  textures.set(key,stamp);
  return stamp;
}

