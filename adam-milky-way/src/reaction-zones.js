// Independent, price-only reaction areas. No equal-high/low condition and
// no position, execution or order data. Indices refer to the original bars.
export function reactionZones(rows,end,seconds,now=Math.floor(Date.now()/1000)){
  const out={zones:[],count:0,issue:''};
  if(!Array.isArray(rows)||!Number.isSafeInteger(end)||end<0||end>rows.length||
     !Number.isSafeInteger(seconds)||seconds<=0||!Number.isFinite(now))return {...out,issue:'invalid'};
  // Work exclusively on a consecutive, closed prefix through the chart edge.
  let base=end;
  while(base>0&&end-base<720){
    const b=rows[base-1];
    if(!Array.isArray(b)){out.issue='invalid';break;}
    const [t,o,h,l,c]=b;
    if(!Number.isSafeInteger(t)||t<=0||t+seconds>now||t+seconds>253402300799||
       ![o,h,l,c].every(Number.isFinite)||l<=0||h<Math.max(o,c)||l>Math.min(o,c)||l===h){
      out.issue='invalid';break;
    }
    if(base<end&&rows[base][0]-t!==seconds){out.issue='gap';break;}
    base--;
  }
  out.count=end-base;
  if(out.count<12)return out;
  // A single swing, then two bars leaving the base. Width is frozen from the
  // wick and median of the previous nine ranges, never the later retest.
  function candidate(i,lower){
    const k=i-2, [,o,h,l,c]=rows[k],edge=lower?l:h;
    for(const j of [k-2,k-1,k+1,k+2]){
      if(lower?rows[j][3]<=edge:rows[j][2]>=edge)return null;
    }
    const ranges=[];
    for(let j=k-9;j<k;j++)ranges.push(rows[j][2]-rows[j][3]);
    const unit=ranges.sort((a,b)=>a-b)[4];
    const wick=lower?Math.min(o,c)-l:h-Math.max(o,c);
    const width=Math.min(.85*unit,Math.max(.35*unit,wick));
    const top=lower?edge+width:edge,bottom=lower?edge:edge-width;
    const mid=bottom+width/2;
    if(!Number.isFinite(top)||bottom<=0||!(bottom<mid&&mid<top))return null;
    const close=rows[i][4];
    if(lower?close-top<unit||rows[i-1][4]<=top:bottom-close<unit||rows[i-1][4]>=bottom)return null;
    return {lower,top,bottom,mid,formed:i,origin:k,tests:0,touch:null,arrow:null};
  }
  // Keep at most one area on each side. An untouched, closer base can take
  // priority only when confirmed, never on the bar that tested the old area.
  const sides=[null,null];
  const expired=(z,i)=>i-z.formed>144||z.arrow!==null&&i-z.arrow>48;
  for(let i=base+11;i<end;i++){
    const [,o,h,l,c]=rows[i];
    // Age is known before this bar. A break at its close, however, cannot
    // resolve which of two still-active areas the candle touched first.
    const hit=z=>z&&!expired(z,i)&&l<=z.top&&h>=z.bottom;
    const both=hit(sides[0])&&hit(sides[1]);
    for(let s=0;s<2;s++){
      const lower=s===0,z=sides[s];
      if(z){
        const broken=lower?c<z.bottom:c>z.top;
        if(broken||expired(z,i)){
          sides[s]=null;
        }else if(hit(z)){
          if(!z.inside){z.tests++;z.inside=true;}
          if(z.touch===null)z.touch=i;
          if(both)z.ambiguous=true;
          // A touch alone cannot print an arrow. Only a close back across the
          // midpoint with a rejection wick, on this actual bar, qualifies.
          const rejection=lower?l<=z.mid&&c>z.mid&&Math.min(o,c)-l>=(h-l)*.2:
            h>=z.mid&&c<z.mid&&h-Math.max(o,c)>=(h-l)*.2;
          if(z.arrow===null&&!z.ambiguous&&i-z.touch<=2&&rejection){
            z.arrow=i;z.tip=lower?l:h;
          }
        }else z.inside=false;
      }
    }
    // Both replacements see the same survivors at this close. A broken
    // opposite area must not veto a new base just because it ran second.
    const [below,above]=sides;
    for(let s=0;s<2;s++){
      const lower=s===0,z=lower?below:above;
      if(!z||z.touch===null||z.arrow===null&&i-z.touch>3){
        const area=candidate(i,lower),other=lower?above:below;
        if(area&&(!z||z.touch!==null||(lower?area.bottom>z.top:area.top<z.bottom))&&
           (!other||(lower?area.top<other.bottom:area.bottom>other.top)))sides[s]=area;
      }
    }
  }
  out.zones=sides.filter(Boolean).sort((a,b)=>b.formed-a.formed);
  return out;
}

// Split the background and foreground passes to keep the candle body crisp.
// Never pin a reaction to the edge when the corresponding wick is offscreen.
export function paintReactionZones(ctx,zones,{first,position,y,left,right,top,bottom,step},arrows=false){
  if(!zones.length||!(right>left&&bottom>top&&step>0))return 0;
  let count=0;
  ctx.save();
  try{
    ctx.beginPath();ctx.rect(left,top,right-left,bottom-top);ctx.clip();
    ctx.setLineDash([]);ctx.lineCap='round';ctx.lineJoin='round';
    for(const z of zones){
      if(arrows){
        if(z.arrow===null||z.arrow<first)continue;
        const x=position(z.arrow-first),tip=y(z.tip),dir=z.lower?1:-1;
        if(![x,tip].every(Number.isFinite))continue;
        const room=Math.min(x-left,right-x,tip-top,bottom-tip);
        if(room<3)continue;
        // A vertical zoom may leave room for the wick point but not
        // the arrow. Never move the marker off its actual candle/price.
        const color=z.lower?'#569aff':'#ff6071';
        const radius=Math.min(room,Math.max(2.8,Math.min(3.6,step*.36)));
        ctx.beginPath();ctx.arc(x,tip,radius+2.2,0,2*Math.PI);
        ctx.fillStyle=color+'38';ctx.fill();
        ctx.beginPath();ctx.arc(x,tip,radius,0,2*Math.PI);
        ctx.fillStyle=color;ctx.fill();
        ctx.lineWidth=1;ctx.strokeStyle='#11161dc9';ctx.stroke();
        if(x>=left+7&&x<=right-7&&tip+dir*21>=top&&tip+dir*21<=bottom){
          const head=tip+dir*6;
          ctx.beginPath();ctx.moveTo(x,head+dir*13);ctx.lineTo(x,head);
          ctx.moveTo(x-5,head+dir*5);ctx.lineTo(x,head);ctx.lineTo(x+5,head+dir*5);
          ctx.lineWidth=4;ctx.strokeStyle='#14171ac0';ctx.stroke();
          ctx.lineWidth=2.3;ctx.strokeStyle=color;ctx.stroke();
        }
      }else{
        const x=Math.max(left,position(z.formed-first));
        const a=y(z.top),b=y(z.bottom),m=y(z.mid);
        if(![x,a,b,m].every(Number.isFinite)||x>=right||b<=top||a>=bottom||a>=b)continue;
        // Fade only inside the original price range. Clipping its edge
        // must not recenter the gradient on the visible portion.
        const band=ctx.createLinearGradient(0,a,0,b);
        band.addColorStop(0,'#acb3bf0a');
        band.addColorStop(.5,'#acb3bf54');
        band.addColorStop(1,'#acb3bf0a');
        ctx.fillStyle=band;ctx.fillRect(x,a,right-x,b-a);
        ctx.strokeStyle='#bbc0ca99';ctx.lineWidth=1;
        ctx.beginPath();ctx.moveTo(x,m);ctx.lineTo(right,m);ctx.stroke();
      }
      count++;
    }
  }finally{ctx.restore();}
  return count;
}
