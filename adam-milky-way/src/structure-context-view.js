import {readBreakoutContext,breakoutContextText} from './breakout-context.js?v=99214';
import {scenarioRegime} from './scenario-regime.js?v=99135';
import {closedWindow} from './closed-window.js?v=99113';
import {readSlopedChannel} from './sloped-channel.js?v=99895';
import {readSpiderStructure} from './spider-structure.js?v=99895';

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
  const structure=doc.createElement('p'),channel=doc.createElement('p'),watch=doc.createElement('p'),scope=doc.createElement('small');
  panel.className='structure-context';panel.hidden=true;
  panel.append(title,structure,channel,scope,watch);anchor.after(panel);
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
    const diagnostic=verified?readBreakoutContext(bars,intervalMinutes,now):null;
    const distance=band?bandBreakDistance(bars,intervalMinutes,now):null;
    const higher=band?readHigherStructure(bars,intervalMinutes,now):null;
    const regime=verified?scenarioRegime(bars,intervalMinutes,now):null;
    const sloped=band?readSlopedChannel(bars,intervalMinutes,now):null;
    panel.hidden=!band&&!words&&!diagnostic;
    if(panel.hidden)return;
    title.textContent=phrase('Chart structure','Grafik yapısı')+' · '+(diagnostic?.bandState?.startsWith('returned-')?
      breakoutContextText(diagnostic.bandState,phrase):words?phrase(...words):band?phrase(...relations[band.relation]):
      phrase('Session range','Seans bandı'));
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
    const frame={3600:'1 '+phrase('hr','sa'),14400:'4 '+phrase('hr','sa'),86400:'1 '+phrase('day','gün')}[regime?.width];
    if(regime)title.textContent+=' · '+(regime.kind==='trend'?(regime.dir===1?phrase('Uptrend','Yükseliş trendi'):phrase('Downtrend','Düşüş trendi')):
      regime.kind==='range'?phrase('Sideways','Yatay piyasa'):phrase('Transition','Geçiş'));
    const copyRegime=regime?.kind==='trend'?(regime.dir===1?phrase(
      'Uptrend: compare breakouts and pullbacks in the direction of the trend.',
      'Yükseliş trendi: trend yönündeki kırılım ve geri çekilme senaryolarını karşılaştır.'):phrase(
      'Downtrend: compare breakouts and pullbacks in the direction of the trend.',
      'Düşüş trendi: trend yönündeki kırılım ve geri çekilme senaryolarını karşılaştır.')):
      regime?.kind==='range'?phrase('Sideways: focus the review on where the range fails on either side.',
        'Yatay piyasa: incelemeyi bandın iki yönde nerede bozulduğuna odakla.'):
      regime?.kind==='transition'?phrase('Transition: no single scenario family fits the higher timeframe.',
        'Geçiş: üst zaman diliminde belirgin bir senaryo türü yok.'):
      phrase('Insufficient contiguous higher-timeframe candles.','Ardışık kapanmış üst zaman dilimi mumu yetersiz.');
    if(band)channel.textContent+=' '+phrase('Market mode','Piyasa modu')+(frame?' ('+frame+')':'')+': '+copyRegime+
      ' '+phrase('Context only; TP/SL and confirmation rules do not change.','Yalnızca bağlam; TP/SL ve teyit kuralları değişmez.');
    watch.hidden=!diagnostic;
    if(diagnostic){
      const session=diagnostic.session,dist=diagnostic.distances;
      const neat=x=>Number.isFinite(x)?x.toFixed(2):'—';
      const simulation=Number(intervalMinutes)===240?'':session?
        '00:00–06:00 UTC · '+price(session.lower)+' – '+price(session.upper)+' · '+breakoutContextText(diagnostic.sessionState,phrase):
        phrase('Today’s UTC band unavailable: still forming or missing candles.','Bugünkü UTC bandı yok: oluşuyor veya mumları eksik.');
      watch.textContent=[diagnostic.bandState?breakoutContextText(diagnostic.bandState,phrase):'',
        dist?phrase('Distance to upper / lower reference: ','Üst / alt sınıra mesafe: ')+neat(dist.upper)+' / '+neat(dist.lower)+phrase(' ATR (14, simple)',' ATR (14, basit)'):'',
        simulation].filter(Boolean).join(' · ');
    }
    scope.textContent=[source,phrase('Closed candles only. Context, not a trade signal or win rate.',
      'Yalnız kapanmış mumlar. Bu bir işlem sinyali veya kazanma oranı değil.')].filter(Boolean).join(' · ');
    return diagnostic;
  };
}
