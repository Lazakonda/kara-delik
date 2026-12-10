import {readSpiderStructure} from './spider-structure.js?v=99110';

const finite=Number.isFinite;
const periods=[5,60,240];
const valid=row=>Array.isArray(row)&&row.length>=5&&row.slice(0,5).every(finite)&&
  Number.isSafeInteger(row[0])&&row[0]>0&&row[2]>=Math.max(row[1],row[3],row[4])&&row[3]<=Math.min(row[1],row[2],row[4]);

// Prior 20 high/low band, deliberately excluding the evaluated candle.
export function readPriorChannel(bars,intervalMinutes,asOf){
  const step=Number(intervalMinutes)*60;
  if(!periods.includes(Number(intervalMinutes))||!Array.isArray(bars)||!finite(asOf))return null;
  const used=bars.slice(-22).filter(row=>Array.isArray(row)&&finite(row[0])&&row[0]+step<=asOf).slice(-21);
  if(used.length!==21||!used.every((row,i)=>valid(row)&&(!i||row[0]-used[i-1][0]===step)))return null;
  const previous=used.slice(0,-1),close=used.at(-1)[4];
  const upper=Math.max(...previous.map(row=>row[2])),lower=Math.min(...previous.map(row=>row[3]));
  if(!(upper>lower))return null;
  return {upper,lower,close,relation:close>upper?'above':close<lower?'below':'inside'};
}

export function mountStructureContext(anchor,{phrase=en=>en,price=String,time=String}={}){
  const doc=anchor.ownerDocument;
  const panel=doc.createElement('details'),title=doc.createElement('summary');
  const structure=doc.createElement('p'),channel=doc.createElement('p'),scope=doc.createElement('small');
  panel.className='structure-context';panel.hidden=true;
  panel.append(title,structure,channel,scope);anchor.after(panel);
  const copy={
    'awaiting-retest':['Breakout closed · retest pending','Kırılım teyitli · geri test bekleniyor'],
    retested:['Retest observed · separate close pending','Geri test görüldü · ayrı kapanış bekleniyor'],
    held:['Retest held after a separate close','Geri test tuttu · ayrı mumla teyitli'],
    failed:['Breakout failed · price closed back through the level','Kırılım başarısız · mum seviyenin ters tarafında kapandı'],
    gap:['Missing candles · retest result unknown','Eksik mum · geri test sonucu bilinmiyor'],
    expired:['Retest window ended','Geri test süresi doldu'],
  };
  const relations={above:['above the band','bandın üstünde'],below:['below the band','bandın altında'],inside:['inside the band','bandın içinde']};
  return (bars,{intervalMinutes,source,verified=false,now=Date.now()/1000}={})=>{
    const view=verified?readSpiderStructure(bars,{intervalMinutes:Number(intervalMinutes),verified:true,now,cutoff:now}):null;
    const band=verified?readPriorChannel(bars,intervalMinutes,now):null;
    const words=view&&copy[view.state];
    panel.hidden=!band&&!words;
    if(panel.hidden)return;
    title.textContent=phrase('Chart structure','Grafik yapısı')+' · '+(words?phrase(...words):phrase(...relations[band.relation]));
    structure.hidden=!words;
    if(words)structure.textContent=[
      view.side==='up'?phrase('Upper level','Çatı'):view.side==='down'?phrase('Lower level','Zemin'):null,
      finite(view.level)?price(view.level):null,
      finite(view.breakAt)?phrase('Breakout close ','Kırılım kapanışı ')+time(view.breakAt):null,
      finite(view.retestAt)?phrase('Retest close ','Geri test mumu ')+time(view.retestAt):null,
      finite(view.outcomeAt)?phrase('Last decision ','Son durum ')+time(view.outcomeAt):null,
    ].filter(Boolean).join(' · ');
    channel.hidden=!band;
    if(band)channel.textContent=phrase('Previous 20 candles: ','Önceki 20 mumun bandı: ')+price(band.lower)+' – '+price(band.upper)+' · '+
      phrase('Last close ','Son kapanış ')+phrase(...relations[band.relation])+'.';
    scope.textContent=[source,phrase('Closed candles only. Context, not a trade signal or win rate.',
      'Yalnız kapanmış mumlar. Bu bir işlem sinyali veya kazanma oranı değil.')].filter(Boolean).join(' · ');
  };
}
