import {closedWindow} from './closed-window.js?v=99113';
import {readSlopedChannel} from './sloped-channel.js?v=99113';
import {readSpiderStructure} from './spider-structure.js?v=99110';

const finite=Number.isFinite;
const periods=[5,60,240];
const valid=row=>Array.isArray(row)&&row.length>=5&&row.slice(0,5).every(finite)&&
  Number.isSafeInteger(row[0])&&row[0]>0&&row[2]>=Math.max(row[1],row[3],row[4])&&row[3]<=Math.min(row[1],row[2],row[4]);

// Prior 20 high/low band, deliberately excluding the evaluated candle.
export function readPriorChannel(bars,intervalMinutes,asOf){
  const step=Number(intervalMinutes)*60;
  if(!periods.includes(Number(intervalMinutes))||!Array.isArray(bars)||!finite(asOf))return null;
  const used=closedWindow(bars,step,asOf,21);
  if(used.length!==21||!used.every((row,i)=>valid(row)&&(!i||row[0]-used[i-1][0]===step)))return null;
  const previous=used.slice(0,-1),close=used.at(-1)[4];
  const upper=Math.max(...previous.map(row=>row[2])),lower=Math.min(...previous.map(row=>row[3]));
  if(!(upper>lower))return null;
  return {upper,lower,close,relation:close>upper?'above':close<lower?'below':'inside'};
}

const nextPeriod={5:60,60:240,240:1440};

// Use the 14 prior true ranges, not the breakout candle itself.
export function bandBreakDistance(bars,minutes,cutoff){
  const band=readPriorChannel(bars,minutes,cutoff);
  const step=Number(minutes)*60;
  if(!band||!['above','below'].includes(band.relation)||!periods.includes(Number(minutes)))return null;
  const run=closedWindow(bars,step,cutoff,16);
  if(run.length!==16||!run.every((row,i)=>valid(row)&&(!i||row[0]-run[i-1][0]===step)))return null;
  const ranges=run.slice(1,-1).map((b,i)=>Math.max(b[2]-b[3],Math.abs(b[2]-run[i][4]),Math.abs(b[3]-run[i][4])));
  const average=ranges.reduce((a,b)=>a+b,0)/14;
  const distance=band.relation==='above'?band.close-band.upper:band.lower-band.close;
  return finite(average)&&average>0&&finite(distance)&&distance>0&&finite(distance/average)?distance/average:null;
}

// Derive the higher frame only from complete, contiguous buckets in this same feed.
export function readHigherStructure(bars,minutes,cutoff){
  const period=nextPeriod[minutes],step=Number(minutes)*60,width=period*60;
  if(!period||!Array.isArray(bars)||!finite(cutoff))return null;
  const end=Math.floor(cutoff/width)*width, size=21*width/step;
  const run=closedWindow(bars,step,end,size);
  if(run.length!==size||!run.every((b,i)=>valid(b)&&b[0]===end-21*width+i*step))return null;
  const closes=run.filter(b=>(b[0]+step)%width===0).map(b=>b[4]);
  const prior=closes.slice(0,20).reduce((a,b)=>a+b,0)/20;
  const sma=closes.slice(1).reduce((a,b)=>a+b,0)/20;
  if(!finite(sma)||!finite(prior))return null;
  const c=closes.at(-1);
  const side=c>sma&&sma>prior?'up':c<sma&&sma<prior?'down':'mixed';
  return {period,side};
}

function higherStructureText(higher,relation,minutes,phrase){
  const frame={60:'H1',240:'H4',1440:'D1'}[nextPeriod[minutes]];
  if(!frame)return '';
  if(!higher)return ' · '+frame+phrase(': insufficient complete candles',': yeterli ardışık kapalı mum yok');
  const bias=higher.side==='up'?phrase('up','yukarı'):higher.side==='down'?phrase('down','aşağı'):phrase('mixed','karışık');
  const side=relation==='above'?'up':relation==='below'?'down':null;
  const comparison=side&&higher.side!=='mixed'?
    higher.side===side?phrase(', agrees with the break',', kırılımı destekliyor'):phrase(', opposes the break',', kırılımla çelişiyor'):'';
  return ' · '+frame+' SMA20: '+bias+comparison;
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
    const distance=band?bandBreakDistance(bars,intervalMinutes,now):null;
    const higher=band?readHigherStructure(bars,intervalMinutes,now):null;
    const sloped=band?readSlopedChannel(bars,intervalMinutes,now):null;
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
      phrase('Last close ','Son kapanış ')+phrase(...relations[band.relation])+
      (distance===null?'':' · '+price(distance)+'× '+phrase('prior 14-bar average true range','önceki 14 mumun ortalama gerçek aralığı'))+
      higherStructureText(higher,band.relation,intervalMinutes,phrase)+'.'+(sloped?
      ' '+(sloped.slope==='up'?phrase('Rising channel: ','Yükselen kanal: '):phrase('Falling channel: ','Düşen kanal: '))+
      (sloped.state==='returned'?phrase('closed back inside after a break','kırılım sonrası tekrar içinde kapandı'):
        sloped.state==='opposite'?phrase('closed beyond the opposite edge','karşı sınırın ötesinde kapandı'):
        sloped.side==='up'?phrase('closed above it','üstünde kapandı'):phrase('closed below it','altında kapandı'))+'.':'');
    scope.textContent=[source,phrase('Closed candles only. Context, not a trade signal or win rate.',
      'Yalnız kapanmış mumlar. Bu bir işlem sinyali veya kazanma oranı değil.')].filter(Boolean).join(' · ');
  };
}
