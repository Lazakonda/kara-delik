// Artistic ray remapping, not a general-relativistic ray tracer.
// Precompute the geometry into weights, then animate emission in short passes.
const exp=Math.exp, abs=Math.abs;
const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
const gauss=(n)=>exp(-n*n);
export function lensGeometry(x,y) {
  const r=Math.hypot(x,y);
  const shadow=1-smooth(.754,.791,r);
  const ellipse=Math.hypot(x,y*.97);
  const phi=Math.atan2(y,x);
  // Back-map the primary image towards the projected disk; close to the
  // shadow the upper and lower images bend away from the original disk.
  const bend=1-.49/Math.max(.79,r)**2;
  const u=x*bend, v=(y-.060)*bend- .067*Math.cos(x*1.2);
  const diskR=Math.hypot(u,v/.19);
  const slope=Math.max(.07,.104+.034*abs(x));
  const taper=smooth(.45,.78,r)*(1-smooth(1.16,3.14,diskR))*(1-smooth(2.35,3.2,abs(x)));
  const front=y>-.094?smooth(-.094,.025,y):0;
  const plane=gauss(v/slope)*taper*(.54+.20*front)*((1-shadow)+front*shadow);
  const close=gauss(v/(slope*.40))*(1-smooth(1.25,2.90,diskR));
  const above=y<0?.83:.27;
  const tangent=smooth(.02,.63,abs(y))*above+.105;
  const approaching=.84+.25*Math.tanh(-x*1.7);
  const farSide=gauss((y+.63)/.58);
  const caustic=(1.04*tangent*gauss((ellipse-.918)/.030)+.58*tangent*gauss((ellipse-.985)/.066)
       +(.052+.13*farSide)*gauss((ellipse-.823)/.014))*smooth(.77,.895,r)*approaching;
  const flare=(1-smooth(.85,2.68,r))*.20*gauss((y+.045)/(.36+.055*abs(x)));
  const softHalo=flare*(1-shadow);
  const handed=.73+.29*Math.tanh(-x*.85);
  return {r,shadow,phi,diskR,caustic,softHalo,plane:plane*(.56+.50*close)*handed};
}
export function createGalaxyLens(doc,{width=256,height=150}={}) {
  const canvas=doc.createElement('canvas');
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d');
  if(!ctx||typeof ctx.createImageData!=='function')return null;
  const image=ctx.createImageData(width,height);
  if(!image?.data)return null;
  const pixels=image.data;
  const spanX=6.5,spanY=3.81, stride=7;
  const field=new Float32Array(width*height*stride);
  for(let i=0;i<width*height;i++){
    const x=((i%width+.5)/width-.5)*spanX, y=((Math.floor(i/width)+.5)/height-.5)*spanY;
    const p=lensGeometry(x,y), k=i*stride;
    field[k]=p.shadow;field[k+1]=p.plane;field[k+2]=p.caustic;field[k+3]=p.softHalo;
    field[k+4]=p.phi;field[k+5]=p.diskR;
    field[k+6]=Math.sin(x*37+y*53+Math.sin(x*19-y*8)*2.1);
  }
  let last=-Infinity;
  return (context,x,y,radius,time)=>{
    if(time<last || time-last>=.097){
      for(let i=0, k=0,col=0;i<width*height;i++,k+=stride,col+=4){
        const shadow=field[k], disk=field[k+1], ridge=field[k+2], bloom=field[k+3];
        if(disk+ridge+bloom+shadow<.003){pixels[col+3]=0;continue;}
        const a=field[k+4], r=field[k+5], grain=field[k+6];
        const twist=a*4+time*(1.04+.43/Math.max(.9,r))-r*12.5;
        const vortices=Math.sin(twist+Math.cos(a*7+r*4)*1.36);
        const strands=Math.sin(r*142+vortices*2.85+grain*.6);
        const ribbon=.70+.22*vortices+.14*strands+.075*grain;
        const diskLight=disk*Math.max(.20,ribbon)*1.83;
        const ringLight=ridge*(.96+.105*Math.sin(a*13-time*.79+grain));
        const radiation=Math.max(0,diskLight+ringLight+bloom);
        const temperature=smooth(.28,1.65,radiation);
        const opaque=Math.max(shadow*.987,1-exp(-radiation*2.2));
        const emitted=(diskLight+ringLight+bloom*.88)/(opaque+.0001);
        const blend=Math.min(1,emitted*1.22);
        pixels[col]=Math.round(3+251*blend);
        pixels[col+1]=Math.round(4+(77+151*temperature)*blend);
        pixels[col+2]=Math.round(12+(16+201*temperature)*blend);
        pixels[col+3]=Math.round(255*opaque);
      }
      ctx.putImageData(image,0,0);last=time;
    }
    context.drawImage(canvas,x-spanX*radius*.5,y-spanY*radius*.5,spanX*radius,spanY*radius);
  };
}
