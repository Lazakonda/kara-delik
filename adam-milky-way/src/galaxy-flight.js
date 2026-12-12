// Perspective camera for an illustrative, time-compressed galactic flight.
// Coordinates are artistic normalized units, not astronomical measurements.
const TAU=Math.PI*2;
export const easeFlight=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function flightPose(seconds) {
  const t=(Math.max(0,Number.isFinite(seconds)?seconds:0)%27);
  const approach=easeFlight((t-2)/8)*easeFlight((25-t)/12);
  const bank=Math.sin(t*TAU/27);
  return {pitch:.51+approach*.77,lean:-.48+bank*.17+approach*.34,
    perspective:.17+approach*.35,zoom:1.12+approach*2.54,approach,
    x:bank*.064-approach*.055,y:Math.sin(t*TAU/27+.4)*.04+approach*.045};
}

// Each textured row is a constant depth slice of a tilted plane. Perspective
// scales the near side more than the far side instead of stretching an ellipse.
export function diskSlice(v0,v1,pitch,strength){
  const scale=v=>1/(1-v*Math.sin(pitch)*strength);
  const a=scale(v0), b=scale(v1);
  return {top:v0*Math.cos(pitch)*a,bottom:v1*Math.cos(pitch)*b,scale:(a+b)*.5};
}
export function createFlightStars(random,count=620) {
  return Array.from({length:count},(_,i)=>{
    const a=random()*TAU, r=.10+1.85*Math.sqrt(random());
    return {x:Math.cos(a)*r,y:Math.sin(a)*r*.69,z:.38+random()*3.65,
      intensity:.18+random()*.82,size:.42+Math.pow(random(),5)*1.72,tint:i%12===0?2:i%3===0?1:0};
  }).sort((a,b)=>b.z-a.z);
}
export function projectFlightStar(star,pose) {
  const depth=star.z-pose.approach*1.66;
  if(depth<=.23)return null;
  const x=(star.x-pose.x*2.3)/depth, y=(star.y-pose.y*2.1)/depth;
  const a=easeFlight((depth-.23)/.42)*easeFlight((1.22-Math.max(Math.abs(x),Math.abs(y)))/.24);
  return {x,y,depth,alpha:a*star.intensity};
}
// The idle scene uses real animation, but caps its work on touch and data-saving devices.
export function idleFlightBudget({width,coarse=false,saveData=false,effectiveType=''}={}) {
  if(saveData||/^(slow-2g|2g)$/.test(effectiveType))return {maxDpr:1,maxPixels:720000,maxFps:30,lowPower:true};
  if(coarse||width<550)return {maxDpr:1.5,maxPixels:1100000,maxFps:60,lowPower:true};
  return null;
}
export function renderScale(width,height,dpr,quality=1,budget=null) {
  const mobile=width<550;
  const native=Math.min(budget?.maxDpr??(mobile?2:2.25),Number.isFinite(dpr)&&dpr>0?dpr:1);
  const limit=Math.min(budget?.maxPixels??Infinity,mobile?1500000:3840*2160);
  return Math.min(native,Math.sqrt(limit/(width*height)),3840/width,2160/height)*quality;
}
export function renderInterval(cap) {
  return 1000/Math.max(24,Math.min(250,cap));
}
