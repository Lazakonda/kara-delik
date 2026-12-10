// Procedural face-on Milky Way illustration, not a survey image.
// Intensity combines a warm bar/bulge, a diffuse stellar disk and two main
// star-forming arms with secondary branches. Dust attenuates the light beneath it.
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const g=x=>Math.exp(-x*x);
const angleDistance=x=>Math.atan2(Math.sin(x),Math.cos(x));

function makeNoise(seed){
  const n=256, mask=n-1;
  const grid=new Float32Array(n*n);
  let rng=seed>>>0;
  for(let i=0;i<grid.length;i++){
    rng=(Math.imul(rng,1664525)+1013904223)>>>0;
    grid[i]=rng/4294967296;
  }
  const layer=(x,y)=>{
    const a=Math.floor(x), b=Math.floor(y), ix=a&mask, iy=b&mask;
    let u=x-a,v=y-b;
    u=u*u*(3-2*u);v=v*v*(3-2*v);
    const j=(ix+1)&mask, row=iy*n, row2=((iy+1)&mask)*n;
    const lo=grid[row+ix]+(grid[row+j]-grid[row+ix])*u;
    const hi=grid[row2+ix]+(grid[row2+j]-grid[row2+ix])*u;
    return lo+(hi-lo)*v;
  };
  return (x,y)=>.53*layer(x,y)+.26*layer(x*2.03+37,y*2.03+7)
    +.13*layer(x*4.13-12,y*4.13+21)+.06*layer(x*8.19+4,y*8.19-16)+.02*layer(x*17.3,y*17.3);
}

export function buildGalaxyDisk(size,seed=70211){
  const noise=makeNoise(seed), out=new Uint8ClampedArray(size*size*4);
  const c=Math.cos(.47),s=Math.sin(.47);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=2.36*((i+.5)/size-.5),y=2.36*((j+.5)/size-.5);
    const r=Math.hypot(x,y), edge=1-smooth(.80,1.16,r);
    if(edge<=0)continue;
    const phi=Math.atan2(y,x), warp=noise(x*8+19,y*8-32)-.5;
    const ix=x*c+y*s, iy=-x*s+y*c;
    const bar=g(Math.hypot(ix/.28,iy/.071));
    const bulge=g(Math.hypot(ix/.19,iy/.14));
    const angle=phi-1.95*Math.log(r+.085)+.48*warp+.07*Math.sin(r*29);
    const start=smooth(.085,.24,r), armWidth=.14+.053/(r+.22);
    let arms=0, lanes=0;
    for(let k=0;k<4;k++){
      const d=angleDistance(angle-k*Math.PI*.5-(k%2?.12:0));
      const strength=k%2?.29+.19*Math.sin(4.2*r+k):.89+.11*Math.cos(r*8+k);
      arms+=strength*g(d/armWidth);
      lanes+=strength*(g((d-.12-.095*warp)/(.036+.035*r))
        +.36*g((d+.11+.16*warp)/(.024+.032*r)));
    }
    const grain=noise(x*45-6,y*45+12), clumps=noise(x*17+8,y*17+3);
    const grit=noise(x*118+30,y*118-7);
    const dust=start*lanes*(.24+1.77*clumps)*(.25+.75*grain)
      +.22*g((iy-.027+.04*warp)/.031)*g(ix/.27);
    const transmission=Math.exp(-dust*2.15);
    const diffuse=.19*Math.exp(-r*3.5)*(.73+clumps*.57);
    const stars=start*arms*Math.exp(-r*1.10)*(.34+clumps*1.25)*(.30+1.75*grain);
    const knots=smooth(.65,.84,clumps)*smooth(.48,.70,grit)*start*arms;
    const warm=(.69*bulge+.29*bar+.055*g(r/.34))*(.84+.3*grain);
    const cool=(diffuse+.75*stars)*(.75+.45*grit);
    const hydrogen=.32*knots;
    const total=(warm+cool+hydrogen)*transmission*edge;
    if(total<.003)continue;
    const w=warm/(warm+cool+hydrogen), p=hydrogen/(warm+cool+hydrogen);
    const a=1-Math.exp(-total*2.15);
    const k=4*(j*size+i);
    out[k]=125+123*w+96*p+20*grit;
    out[k+1]=156+61*w-65*p+15*grit;
    out[k+2]=222-73*w-5*p+20*grit;
    out[k+3]=255*a;
  }
  return out;
}

export function makeGalaxyDisk(doc,seed,detail){
  const canvas=doc.createElement('canvas');
  const ctx=canvas.getContext('2d');
  if(!ctx?.createImageData||!ctx.putImageData)return null;
  canvas.width=canvas.height=detail;
  const image=ctx.createImageData(detail,detail);
  image.data.set(buildGalaxyDisk(detail,seed));
  ctx.putImageData(image,0,0);
  return canvas;
}
