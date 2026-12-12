// A bounded, chronological read of 24 CLOSED candles. A pivot is usable only
// after two candles on its right exist in the anchor window.
const last=a=>a.at(-1);
const near=(a,b,atr)=>Math.abs(a-b)<=.42*atr;
const points=(bars,field,sign)=>bars.flatMap((bar,index)=>{
  if(index<2||index>=bars.length-2)return [];
  const price=bar[field], delta=offset=>sign*(price-bars[index+offset][field]);
  return [1,2].every(d=>delta(-d)>0&&delta(d)>=0)?[{price,index}]:[];
});
const median=values=>values.slice().sort((a,b)=>a-b)[Math.floor(values.length/2)];

export const measuredPatterns=Object.freeze({
  'double-bottom':['Double bottom · neckline','Çift dip · boyun çizgisi'],
  'double-top':['Double top · neckline','Çift tepe · boyun çizgisi'],
  'staircase':['Trend staircase · repeated swings','Trend merdiveni · ardışık salınımlar'],
  'compression':['Consolidation · repeated ceiling/floor','Sıkışma · tekrarlanan tavan/taban'],
  'shelf-retest':['Broken level · pullback to former boundary','Kırılmış seviye · eski sınıra geri çekilme'],
  'established-range':['Sideways band · tested on both sides','Yatay bant · iki sınır da test edildi'],
});
export const measuredScenarioCopy=(kind,phrase)=>Object.hasOwn(measuredPatterns,kind)?phrase(...measuredPatterns[kind]):'';

function pairs(nodes,atr){
  return nodes.flatMap((b,i)=>nodes.slice(0,i).filter(a=>b.index-a.index>=5&&near(a.price,b.price,atr)).map(a=>[a,b]))
    .sort((a,b)=>last(b).index-last(a).index||a[0].index-b[0].index);
}

export function measuredScenarios(bars,mode,atr){
  if(bars.length!==24||!(atr>0))return {valid:[],issue:null};
  const closes=bars.map(b=>b[4]), close=last(closes);
  const highs=points(bars,2,1), lows=points(bars,3,-1);
  const valid=[];
  let issue=null;
  for(const dir of [1,-1]){
    if(mode.startsWith('range-')&&dir!==(mode==='range-up'?1:-1))continue;
    const edges=dir===1?highs:lows, bases=dir===1?lows:highs;
    const add=(pattern,entry,stop,room,touches,targetBasis='projection')=>{
      const risk=dir*(entry-stop), distance=dir*(entry-close)*(mode==='pullback'?-1:1);
      // A known opposing swing ahead caps even a measured move.
      const barriers=edges.map(p=>p.price).filter(p=>dir*(p-entry)>.08*atr)
        .sort((a,b)=>dir*(a-b));
      const clear=barriers.length?dir*(barriers[0]-entry)-.08*atr:Infinity;
      const reward=Math.min(room,clear), ratio=reward/risk;
      const target=entry+dir*reward;
      if(![entry,stop,target,risk,ratio,distance].every(Number.isFinite)||risk<.55*atr||risk>2.25*atr){issue??='wide-stop';return;}
      if(!(reward>0)||ratio<1.5){issue??='room';return;}
      if(distance<=0){issue??='trigger-side';return;}
      if(distance>atr*(mode.startsWith('range-')?3.5:mode==='pullback'?2.8:1.55)){issue??='distance';return;}
      valid.push({pattern,quality:touches,entry,stop,target,ratio,direction:dir,distance,
        minBody:.18*atr,minClearance:.06*atr,stopBasis:'swing',targetBasis:clear<=room?'swing':targetBasis});
    };
    if(mode==='breakout'){
      for(const [a,b] of pairs(bases,atr)){
        const neck=edges.filter(p=>p.index>a.index&&p.index<b.index).sort((a,b)=>dir*(b.price-a.price))[0];
        if(!neck||b.index<13||b.index>20)continue;
        const conservativeBase=dir*(a.price-b.price)>0?a.price:b.price;
        const depth=dir*(neck.price-conservativeBase);
        const before=median(closes.slice(Math.max(0,a.index-6),a.index));
        // Without a prior move into the two pivots this is just a range.
        if(!Number.isFinite(before)||dir*(before-conservativeBase)<depth*.65||depth<1.15*atr)continue;
        if(bars.slice(b.index+1).some(x=>dir*(x[dir===1?3:2]-b.price)<-.12*atr||
            dir*(x[4]-neck.price)>.1*atr))continue;
        const shoulder=bars.slice(b.index+1,-1).flatMap((bar,i)=>i>=1?[bar[dir===1?3:2]]:[]);
        const recent=shoulder.length?shoulder.sort((x,y)=>dir*(x-y))[0]:b.price;
        // The nearby shelf must stand above the second bottom (mirror for top).
        if(dir*(recent-b.price)<.35*atr)continue;
        const boundary=neck.price+dir*.08*atr;
        add(dir===1?'double-bottom':'double-top',boundary,recent-dir*.12*atr,depth-.08*atr,3);
      }
      const [a,b]=edges.slice(-2),[c,d]=bases.slice(-2);
      if(a&&b&&c&&d&&b.index>=15&&d.index>=14&&
          (a.index<c.index&&c.index<b.index&&b.index<d.index||c.index<a.index&&a.index<d.index&&d.index<b.index)&&
          dir*(b.price-a.price)>.25*atr&&dir*(d.price-c.price)>.25*atr){
        const entry=b.price+dir*.08*atr, stop=d.price-dir*.12*atr;
        if(closes.slice(b.index+1).every(x=>dir*(x-b.price)<=.10*atr))
          add('staircase',entry,stop,2*dir*(entry-stop),4);
      }
    }
    if(mode==='pullback'){
      for(const [a,b] of pairs(edges,atr)){
        const boundary=dir*(b.price-a.price)>0?b.price:a.price;
        const cross=bars.findIndex((bar,i)=>i>b.index&&dir*(bar[4]-boundary)>.25*atr&&dir*(bar[4]-bar[1])>.25*atr);
        if(cross<0||cross>21||cross<10||bars.slice(cross+1).some(x=>dir*(x[dir===1?3:2]-boundary)<-.1*atr))continue;
        const entry=boundary+dir*.06*atr;
        const invalidation=boundary-dir*.75*atr;
        const seen=bars.slice(cross).reduce((best,x)=>Math.max(best,dir*(x[dir===1?2:3]-entry)),0)-.08*atr;
        add('shelf-retest',entry,invalidation,seen,2,'swing');
      }
    }
    if(mode.startsWith('range-')||mode==='breakout'){
      for(const [a,b] of pairs(edges,atr)){
        if(b.index<15)continue;
        const support=pairs(bases,atr).find(([c,d])=>d.index>=12&&a.index<d.index&&c.index<b.index);
        if(!support)continue;
        const edge=dir*(a.price-b.price)>0?a.price:b.price;
        const base=dir*(support[0].price-support[1].price)<0?support[0].price:support[1].price;
        const span=dir*(edge-base);
        if(span<2*atr||span>6*atr||
           bars.slice(Math.min(a.index,support[0].index)).some(x=>dir*(x[4]-edge)>.12*atr||dir*(base-x[4])>.12*atr))continue;
        const recentOpposite=bases.filter(p=>p.index>a.index&&p.index<=b.index);
        const lifted=last(recentOpposite);
        const risingBase=lifted&&dir*(lifted.price-base)>.55*atr;
        if(mode==='breakout'&&!risingBase)continue;
        const entry=edge+dir*.10*atr;
        const stop=(risingBase?lifted.price:edge-dir*.8*atr)-dir*.12*atr;
        add(mode==='breakout'?'compression':'established-range',entry,stop,Math.min(span-.1*atr,2*dir*(entry-stop)),4);
      }
    }
  }
  // At a symmetrical inflection do not choose long merely because it was visited first.
  valid.sort((a,b)=>b.quality-a.quality||a.distance-b.distance||b.ratio-a.ratio);
  if(valid[0]&&valid.some(p=>p.direction!==valid[0].direction&&p.quality===valid[0].quality&&
      Math.abs(p.distance-valid[0].distance)<=.15*atr))return {valid:[],issue:'structural-tie'};
  return {valid,issue};
}
