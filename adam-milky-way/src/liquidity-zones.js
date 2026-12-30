// Price-only, closed-candle equal-pivot zones. Not traded volume or order flow.
// The caller supplies closed candles; use only their latest contiguous segment.
// All formation, visit and terminal decisions occur in chronological order.
const valid=row=>Array.isArray(row)&&row.length>=5&&row.slice(0,5).every(Number.isFinite)&&
  Number.isSafeInteger(row[0])&&row[3]<=Math.min(row[1],row[4])&&
  row[2]>=Math.max(row[1],row[4])&&row[2]>row[3]&&row[3]>0;
export function liquidityZones(rows,cadence){
  if(!Array.isArray(rows)||!Number.isSafeInteger(cadence)||cadence<=0)return [];
  // Replay the same confirmed history as the chart reader. The 180-bar
  // horizon expires old candidates as time passes; it is not a new seed
  // for recalculating events that already occurred.
  const floor=Math.max(0,rows.length-720);
  let start=rows.length;
  while(start>floor&&valid(rows[start-1])&&
    (start===rows.length||rows[start][0]-rows[start-1][0]===cadence))start--;
  const zones=[],pending={high:[],low:[]};
  const price=(row,side)=>row[side==='high'?2:3];
  for(let i=start;i<rows.length;i++){
    const row=rows[i];
    // At index i the first eligible pivot still needs two bars on its left.
    if(i-start>=180){
      const oldest=i-179+2;
      for(const list of [pending.high,pending.low]){
        while(list.length&&list[0].index<oldest)list.shift();
      }
      for(let j=zones.length-1;j>=0;j--){
        if(zones[j].first<oldest)zones.splice(j,1);
      }
    }
    const sweptNow=[];
    for(const z of zones){
      if(z.end!==null)continue;
      const high=z.side==='high';
      const beyond=high?row[4]>z.top:row[4]<z.bottom;
      const sweep=high?row[2]>z.top&&row[4]<z.bottom:row[3]<z.bottom&&row[4]>z.top;
      const overlaps=row[2]>=z.bottom&&row[3]<=z.top;
      if(beyond||sweep){
        z.end=i;z.state=beyond?'broken':'swept';
        if(sweep)sweptNow.push(z);
        // A new zone must use pivots after this terminal observation.
        pending[z.side]=pending[z.side].filter(p=>p.index>i);
      }else if(overlaps&&!z.inside){
        z.visits.push(i);z.state='retested';
      }
      z.inside=overlaps;
    }
    // Freeze ambiguity at the sweep, not when the user reopens the
    // chart. The opposing zone may leave the display window first.
    if(sweptNow.some(z=>z.side!==sweptNow[0].side)){
      for(const z of sweptNow)z.twoSided=true;
    }
    if(i-start<4)continue;
    const at=i-2;
    const left=rows[at-2],left2=rows[at-1],right=rows[at+1],right2=rows[i];
    let total=0,n=0;
    for(let j=Math.max(start+1,i-13);j<=i;j++){
      total+=Math.max(rows[j][2]-rows[j][3],Math.abs(rows[j][2]-rows[j-1][4]),Math.abs(rows[j][3]-rows[j-1][4]));n++;
    }
    const tolerance=total/n*.15;
    if(!Number.isFinite(tolerance)||tolerance<=0)continue;
    for(const side of ['high','low']){
      const p=price(rows[at],side),high=side==='high';
      if(![left,left2,right,right2].every(b=>high?price(b,side)<p:price(b,side)>p))continue;
      if(zones.some(z=>z.side===side&&z.end!==null&&at<=z.end))continue;
      if(zones.some(z=>z.side===side&&z.end===null&&p>=z.bottom&&p<=z.top))continue;
      // Build the same padded boundary used for a formed zone. A close
      // through it between pivots breaks continuity, even if the second
      // pivot later matches. A wick or a close exactly at the edge does not.
      const prior=pending[side].findLast(q=>{
        if(at-q.index<3||Math.abs(q.price-p)>tolerance)return false;
        const near=Math.min(q.price,p),far=Math.max(q.price,p);
        const outer=high?far+tolerance*.25:near-tolerance*.25;
        let separated=false;
        for(let j=q.index+1;j<at;j++){
          const b=rows[j];
          if(high?b[4]>outer:b[4]<outer)return false;
          if(high?b[3]<near-2*tolerance:b[2]>far+2*tolerance)separated=true;
        }
        return separated;
      });
      if(!prior){pending[side].push({index:at,price:p});continue;}
      const bottom=Math.min(prior.price,p)-tolerance*.25,top=Math.max(prior.price,p)+tolerance*.25;
      if(bottom<=0||!Number.isFinite(top)||top<=bottom)continue;
      // Confirming candles cannot already have breached the new boundaries.
      if(rows.slice(at+1,i+1).some(b=>high?b[4]>top:b[4]<bottom))continue;
      zones.push({side,bottom,top,first:prior.index,second:at,formed:i,end:null,
        state:'formed',visits:[],inside:row[2]>=bottom&&row[3]<=top});
      pending[side]=pending[side].filter(q=>q.index>at);
    }
  }
  return zones.map(({inside,...zone})=>zone);
}
// Keep the latest two zones per side, without showing terminal events as active.
export function liquidityZoneMarks(rows,cadence){
  const zones=liquidityZones(rows,cadence);
  return ['high','low'].flatMap(side=>zones.filter(z=>z.side===side).slice(-2)).sort((a,b)=>a.formed-b.formed)
    .map(z=>['liquidity',z.top,(z.side==='high'?'EQH':'EQL')+
      ({formed:'',retested:' · Retest',swept:' · Sweep',broken:' · Breakout'}[z.state]),
      z.formed,z.bottom,z.end??undefined,z.state==='broken'?'#767c86':'#a8afb9']);
}
