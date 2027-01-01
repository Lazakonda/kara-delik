// Technical studies run entirely on the selected market's candle snapshot.
import {rsiText,rsiZone} from './adam-rsi-display.js?v=99988';
import {sessionVwap} from './adam-volume-profile-derived.js?v=99978';
import {averageSeries} from './adam-conversation.js?v=99981';

const isPeriod=n=>Number.isInteger(n)&&n>=2&&n<=200;
const blank=n=>Array(n).fill(null);

export function closedTail(bars,cadence,now){
  if(!Array.isArray(bars)||!Number.isSafeInteger(cadence)||cadence<=0||!Number.isFinite(now))return [];
  let end=bars.length;
  const at=bars.at(-1)?.[0];
  if(!Number.isSafeInteger(at)||at>now)return [];
  if(at+cadence>now)end--;
  let first=end,next=at+cadence;
  if(end<bars.length)next=at;
  while(first>0){
    const b=bars[first-1];
    if(!Array.isArray(b)||!Number.isSafeInteger(b[0])||b[0]<=0||b[0]+cadence!==next||
      ![b[1],b[2],b[3],b[4]].every(Number.isFinite)||b[3]<=0||
      b[2]<Math.max(b[1],b[4])||b[3]>Math.min(b[1],b[4]))break;
    first--;next=b[0];
  }
  return bars.slice(first,end);
}

// Population standard deviation around the simple moving average.
// Return arrays aligned to the source bars. Never bridge a gap or paint an open candle.
export function bandSeries(bars,options){
  return bollinger(bars,options);
}
function bollinger(bars,{period,cadence,now},percent=null){
  if(!isPeriod(period))return [];
  const mid=averageSeries(bars,{period,cadence,now,type:'SMA'});
  const top=blank(mid.length),bottom=blank(mid.length);
  for(let i=period-1;i<mid.length;i++){
    if(!Number.isFinite(mid[i]))continue;
    // Use the SMA's continuity gate, but compute moments relative to the
    // latest close. A rolling sum can give identical closes a phantom width.
    const anchor=bars[i][4];
    let mean=0,m2=0;
    for(let j=i-period+1;j<=i;j++){
      const x=bars[j][4]-anchor,delta=x-mean;
      mean+=delta/(j-i+period);
      m2+=delta*(x-mean);
    }
    const width=2*Math.sqrt(m2/period);
    const center=anchor+mean,hi=center+width,lo=center-width;
    if(!Number.isFinite(hi)||!Number.isFinite(lo)){mid[i]=null;continue;}
    mid[i]=center;top[i]=hi;bottom[i]=lo;
    // Coincident bands still have a price but no relative position.
    // Use the unrounded offsets for (close - lower) / (upper - lower).
    if(percent&&hi>lo)percent[i]=50-50*(mean/width);
  }
  return [top,mid,bottom];
}

function ema(values,n){
  let sum=0,count=0,previous=null,seed=null,uniform=true;
  return values.map(x=>{
    if(!Number.isFinite(x)){sum=0;count=0;previous=null;return null;}
    if(count<n){
      if(count===0){seed=x;uniform=true;}
      else if(x!==seed)uniform=false;
      sum+=x;count++;
    }
    if(count<n)return null;
    // A flat seed has an exact mean even when summing decimals drifts.
    // Repeated later values still use the ordinary recursive EMA.
    previous=previous===null?(uniform?seed:sum/n):previous+(x-previous)*2/(n+1);
    return previous;
  });
}

export function studyValues(data,period=14){
  if(!isPeriod(period))return null;
  const prices=data.map(b=>b[4]),rsi=blank(data.length),atr=blank(data.length);
  let gain=0,loss=0;
  const tr=[null];
  for(let i=1;i<data.length;i++){
    const change=prices[i]-prices[i-1];
    const up=Math.max(0,change),down=Math.max(0,-change);
    tr.push(Math.max(data[i][2],prices[i-1])-Math.min(data[i][3],prices[i-1]));
    if(i<=period){
      gain+=up/period;loss+=down/period;
    }else{
      gain+=(up-gain)/period;loss+=(down-loss)/period;
    }
    if(i<period)continue;
    rsi[i]=gain+loss===0?50:100*gain/(gain+loss);
    atr[i]=tr.slice(i-period+1,i+1).reduce((sum,x)=>sum+x,0)/period;
  }
  const slow=ema(prices,26),fast=ema(prices,12);
  const macd=fast.map((x,i)=>slow[i]===null?null:x-slow[i]);
  const signal=ema(macd,9),hist=signal.map((v,i)=>v===null?null:macd[i]-v);
  return {rsi,atr,macd,signal,hist,prices,ema20:ema(prices,20),ema50:ema(prices,50)};
}

// Input is the consecutive, closed OHLC tail only. Work back from the last
// candle: 60 paired plot points require 64 raw values, regardless of history.
function stochasticPairs(data,period){
  const raw=[],k=[],d=[];
  for(let i=data.length-1;i>=period-1&&raw.length<64;i--){
    let high=-Infinity,low=Infinity;
    for(let j=i-period+1;j<=i;j++){
      high=Math.max(high,data[j][2]);low=Math.min(low,data[j][3]);
    }
    // Undefined range resets both smoothing windows. Never collapse time
    // by joining points across an invalid observation.
    if(!(high>low))break;
    raw.push((data[i][4]-low)/(high-low)*100);
  }
  raw.reverse();
  const mean3=(a,i)=>(a[i]+a[i-1]+a[i-2])/3;
  for(let i=2;i<raw.length;i++)k.push(mean3(raw,i));
  for(let i=2;i<k.length;i++)d.push(mean3(k,i));
  return {points:k.slice(2),companion:d};
}

// Wilder's DMI uses changes between consecutive highs/lows, not the
// colour of the current candle. The first DM/TR seed needs N differences,
// and the first ADX needs N defined DX values. Do not reuse the simple ATR.
function directionalSeries(data,period){
  let plus=0,minus=0,range=0,adx=0,valid=0;
  const points=[],plusDI=[],minusDI=[];
  for(let i=1;i<data.length;i++){
    const prev=data[i-1],bar=data[i];
    const up=bar[2]-prev[2],down=prev[3]-bar[3];
    const tr=Math.max(bar[2],prev[4])-Math.min(bar[3],prev[4]);
    const n=Math.min(i,period);
    plus+=((up>0&&up>down?up:0)-plus)/n;
    minus+=((down>0&&down>up?down:0)-minus)/n;
    range+=(tr-range)/n;
    if(i<period)continue;
    const p=100*(plus/range),m=100*(minus/range);
    if(!(range>0&&p+m>0&&Number.isFinite(p+m))){
      // No direction or no range: DX is undefined, not a zero reading.
      adx=0;valid=0;points.length=plusDI.length=minusDI.length=0;
      continue;
    }
    const dx=100*(Math.abs(p-m)/(p+m));
    adx+=(dx-adx)/Math.min(++valid,period);
    if(valid<period)continue;
    points.push(adx);plusDI.push(p);minusDI.push(m);
  }
  return {points:points.slice(-60),plusDI:plusDI.slice(-60),minusDI:minusDI.slice(-60)};
}

function stochasticCross(k,d,phrase){
  if(k.length<2)return phrase('One close only; cross unknown.','Tek kapanış var, kesişim belirlenemedi.');
  // A tie, including a difference not visible at display precision, is not
  // enough evidence for a switch from one side to the other.
  const side=i=>Math.sign(Number(k.at(i).toFixed(2))-Number(d.at(i).toFixed(2)));
  const before=side(-2),after=side(-1);
  if(before*after!==-1)return phrase('No clear cross at the last close.','Son kapanışta net kesişim yok.');
  return after>0?phrase('%K crossed above %D at the last close.','Son kapanışta %K, %D’nin üstüne geçti.'):
    phrase('%K crossed below %D at the last close.','Son kapanışta %K, %D’nin altına geçti.');
}

export function streakEvidence(data,{length,side,after}){
  if(!Number.isInteger(length)||length<1||length>10||![1,-1].includes(side)||![1,-1].includes(after))return null;
  let matches=0,hits=0,flat=0,run=0;
  for(const b of data){
    const color=Math.sign(b[4]-b[1]);
    if(run>=length){
      matches++;
      if(color===after)hits++;
      if(!color)flat++;
    }
    run=color===side?run+1:0;
  }
  return {matches,hits,flat};
}

function vwapReport(rows,{source,cadence,now,scope,priceText,phrase,timeLabel}){
  const result=sessionVwap(rows,{source,cadence,now});
  if(result.kind!=='ready')return {text:'VWAP · '+({
    source:phrase('Use a Kraken intraday chart with verified volume.','Doğrulanmış hacimli bir Kraken gün içi grafiği aç.'),
    period:phrase('Use an intraday interval, not a daily candle.','Günlük mum yerine gün içi bir süre seç.'),
    gap:phrase('I need every closed candle from 00:00 UTC.','00:00 UTC’den itibaren tüm kapanmış mumlar gerekli.'),
    missing:phrase('Candle volume or VWAP is missing or inconsistent.','Mum hacmi veya VWAP verisi eksik ya da tutarsız.'),
    empty:phrase('No traded volume yet in this UTC session.','Bu UTC seansında henüz işlem hacmi yok.')
  })[result.kind]};
  const {points,start,until,count,base}=result,label='VWAP · UTC';
  const fmt=new Intl.NumberFormat(phrase('en-US','tr-TR'),{maximumSignificantDigits:9}).format;
  const last=points.at(-1),close=rows.at(-1)[4];
  const row=label+'  '+fmt(last)+' · '+new Date(start*1000).toISOString().slice(0,10);
  const note=phrase('Base volume weights each Kraken candle VWAP. Values use rounded feed data, not individual trades.',
    'Her Kraken mumunun VWAP değeri kendi hacmiyle ağırlıklandırıldı. Hesap tek tek işlemlere değil, sağlayıcının yuvarlanmış verisine dayanır.');
  const details=[scope+' · '+count+phrase(' closed candles',' kapanmış mum'),
    timeLabel(start)+' – '+timeLabel(until),phrase('Source interval: ','Kaynak aralığı: ')+base/60+phrase('m',' dk'),note];
  const shown=points.slice(-60);
  if(shown.length===1)details.push(phrase('Another reading is needed for a line.','Çizgi için bir ölçüm daha gerekli.'));
  if(shown.length<points.length)details.push(phrase('Line: last 60 readings.','Çizgi: son 60 ölçüm.'));
  return {verified:true,text:row+'\n'+phrase('Close: ','Kapanış: ')+priceText(close)+' · '+timeLabel(until),
    details:details.join('\n'),studies:shown.length<2?[]:[{label,row,points:shown,cadence,until,priceLabels:shown.map(fmt)}]};
}

// An average range can be below the instrument's display increment.
// Only expand a false zero; never round the series used in calculations.
export function atrLabel(value,formatted,phrase){
  if(!Number.isFinite(value))return '—';
  if(value===0||!/^[-+−]?0(?:[.,]0+)?$/.test(formatted))return formatted;
  return value.toLocaleString(phrase('en-US','tr-TR'),{
    maximumSignificantDigits:5,notation:Math.abs(value)<1e-10?'scientific':'standard'
  });
}

export function technicalReport(bars,request,{source,now,cadence,scope,phrase,priceText,timeLabel}){
  const data=closedTail(bars,cadence,now),last=data.at(-1);
  const unavailable={text:phrase('Not enough consecutive closed candles.','Yeterli sayıda ardışık kapanmış mum yok.')};
  if(request.keys?.includes('vwap')){
    if(request.kind!=='technical'||request.keys.length!==1)return unavailable;
    return vwapReport(data,{source,now,cadence,scope,priceText,phrase,timeLabel});
  }
  if(!last||data.length<2)return unavailable;
  const concise=v=>Number(v.toPrecision(5)).toString();
  const count=data.length;
  const span=scope+' · '+count+phrase(' closed candles',' kapanmış mum')+'\n'+timeLabel(data[0][0])+' – '+timeLabel(last[0]+cadence);
  if(request.kind==='streak'){
    const result=streakEvidence(data,request);
    if(!result||count<=request.length)return unavailable;
    const {matches,hits,flat}=result;
    const color=side=>side===1?phrase('green','yeşil'):phrase('red','kırmızı');
    const title=request.length+' '+color(request.side)+phrase(' candles → next ',' mum → sonraki mum ')+color(request.after);
    const row=matches?hits+' / '+matches+'  ·  '+(100*hits/matches).toFixed(1)+'%':
      phrase('No matching sequence with a closed next candle.','Sonraki mumu da kapanmış bir örnek yok.');
    return {verified:true,text:[title,row,matches>0&&matches<20?phrase('Small sample.','Örnek sayısı az.'):null].filter(Boolean).join('\n'),
      details:[span,phrase('Rolling windows can overlap. Flat outcomes included.','Kayan örnekler örtüşebilir. Değişimsiz sonuçlar sayıya dahil.')+' ('+flat+')',
        phrase('Historical frequency only.','Bu oran yalnızca incelenen geçmişi gösterir.')].join('\n')};
  }
  const periods=request.periods??{},values=studyValues(data,periods.rsi??14);
  if(!values)return unavailable;
  if(periods.atr!==periods.rsi)values.atr=studyValues(data,periods.atr??14)?.atr??[];
  const studies=[],missing=[],notices=[],notes=[span],rows=[];
  const add=(label,line,description,note,series,base=null)=>{
    if(!Number.isFinite(line.at(-1))){missing.push(label);return;}
    const value=line.at(-1);
    const row=label+'  '+description(value);
    rows.push(row);
    // The slider works backwards from the latest close in fixed time steps.
    // Filtering out holes would put older readings on the wrong candles.
    let first=series.length;
    while(first>0&&series.length-first<60&&Number.isFinite(series[first-1]))first--;
    const points=series.slice(first);
    if(points.length>=2)studies.push({label,points,base,row,cadence,until:last[0]+cadence});
    notes.push(note(value));
  };
  const {rsi,atr,macd,signal,hist,ema20,ema50}=values;
  // A single indicator question should not require opening Details. Preserve
  // narrow differences if the normal market tick formatting merges levels.
  const single=request.keys.length===1;
  const closeStamp=()=>phrase('Candle closed: ','Mum kapanışı: ')+timeLabel(last[0]+cadence);
  const distinctValues=(xs,format)=>{
    const labels=xs.map(v=>format(v));
    if(new Set(labels).size===new Set(xs).size)return labels;
    const precise=new Intl.NumberFormat(phrase('en-US','tr-TR'),{maximumSignificantDigits:17});
    return xs.map(v=>precise.format(v));
  };
  const bandsText=(lower,mid,upper)=>{
    const levels=[lower.at(-1),mid.at(-1),upper.at(-1)];
    if(!levels.every(Number.isFinite))return '';
    const [lo,avg,hi]=distinctValues(levels,priceText);
    return '\n'+phrase('Lower: ','Alt: ')+lo+phrase(' · Middle: ',' · Orta: ')+avg+
      phrase(' · Upper: ',' · Üst: ')+hi+'\n'+closeStamp();
  };
  const macdRelation=v=>v>0?phrase('line above signal','çizgi sinyalin üstünde'):
    v<0?phrase('line below signal','çizgi sinyalin altında'):phrase('line equals signal','çizgi sinyale eşit');
  for(const key of request.keys){
    if(key==='dmi'){
      const period=periods.dmi??14;
      if(!isPeriod(period))return unavailable;
      const label='ADX / DMI '+period;
      const {points,plusDI,minusDI}=directionalSeries(data,period);
      if(!points.length){
        const reason=count<2*period?
          phrase('Consecutive closes needed: ','Gereken ardışık kapanış: ')+(2*period)+' · '+phrase('available: ','mevcut: ')+count:
          phrase('Not enough directional movement for a valid ADX.','ADX için yeterli yönlü hareket yok.');
        if(request.keys.length===1)return {text:label+' · '+reason};
        missing.push(label+' · '+reason);continue;
      }
      const show=line=>line.at(-1).toFixed(2);
      const strength=show(points),p=show(plusDI),m=show(minusDI);
      const delta=points.length<2?null:Number(strength)-Number(points.at(-2).toFixed(2));
      const change=delta===null?phrase('First reading','İlk ölçüm'):
        delta>0?phrase('Trend strength increased','Trend gücü arttı'):
        delta<0?phrase('Trend weakened','Trend gücü azaldı'):phrase('Trend strength unchanged','Trend gücü değişmedi');
      const balance=p===m?phrase('No clear directional lead','Yönler dengede'):
        Number(p)>Number(m)?phrase('Upward movement dominates','Yukarı hareket baskın'):
        phrase('Downward movement dominates','Aşağı hareket baskın');
      const row='ADX '+period+': '+strength+'\n+DI '+p+'  ·  -DI '+m;
      const until=last[0]+cadence;
      rows.push(row+'\n'+change+'. '+balance+'.\n'+phrase('Close: ','Kapanış: ')+timeLabel(until));
      if(points.length>=2)studies.push({label,points,plusDI,minusDI,row,cadence,until});
      notes.push(phrase('Wilder smoothing. ADX (solid) measures strength, not direction. Compare +DI (dashed) and -DI (dotted). This is not a forecast.',
        'Wilder yöntemi. ADX (düz çizgi) yönü değil gücü ölçer. Yönü karşılaştırmak için +DI (kesikli) ve -DI (noktalı) çizgilerine bak. Bu bir tahmin değil.'));
      if(points.length===1)notes.push(phrase('The plot needs a second reading.','Çizim için ikinci ölçüm gerekiyor.'));
    }
    if(key==='stoch'){
      const period=periods.stoch??14;
      if(!isPeriod(period))return unavailable;
      const label='Stoch '+period+' / 3 / 3';
      const {points,companion}=stochasticPairs(data,period);
      if(!points.length){
        const reason=count<period+4?
          phrase('Consecutive closes needed: ','Gereken ardışık kapanış: ')+(period+4)+' · '+phrase('available: ','mevcut: ')+count:
          phrase('No high-low range in a required window.','Gerekli pencerelerden birinde fiyat aralığı sıfır.');
        if(request.keys.length===1)return {text:label+' · '+reason};
        missing.push(label+' · '+reason);continue;
      }
      const k=points.at(-1),d=companion.at(-1);
      const row=label+'\n%K '+k.toFixed(2)+'  ·  %D '+d.toFixed(2);
      rows.push(row+'\n'+stochasticCross(points,companion,phrase));
      if(points.length>=2)studies.push({label,points,companion,row,cadence,until:last[0]+cadence});
      notes.push(phrase('Close within the '+period+'-candle high-low range. %K averages 3 readings, %D averages 3 %K values. %K solid, %D dashed. 20 and 80 are guides, not signals.',
        'Kapanışın son '+period+' mumun fiyat aralığındaki yeri. %K son 3 ölçümün, %D son 3 %K değerinin ortalaması. %K düz, %D kesikli. 20 ve 80 referans çizgileridir, sinyal değildir.'));
      if(points.length===1)notes.push(phrase('One pair only. The plot needs two.','Tek değer çifti var. Çizim için ikinci çift gerekiyor.'));
    }
    if(key==='rsi'){
      add('RSI '+(periods.rsi??14),rsi,x=>{
        const zone=rsiZone(x);
        return rsiText(x,phrase)+' · '+(zone==='upper'?phrase('upper zone','üst bölge'):
          zone==='lower'?phrase('lower zone','alt bölge'):phrase('middle zone','orta bölge'));
      },
        ()=>phrase('Wilder RSI · thresholds 30 and 70. Flat series = 50.','Wilder RSI · eşikler 30 ve 70. Tamamen yatay seride değer 50.'),rsi,50);
    }
    if(key==='atr'){
      add('ATR '+(periods.atr??14),atr,x=>{
        // Keep existing rounding at half steps; scale last only on overflow.
        const scaled=x*100;
        const percent=Number.isFinite(scaled)?scaled/last[4]:100*(x/last[4]);
        return concise(x)+(Number.isFinite(percent)?' · '+atrLabel(percent,percent.toFixed(2),phrase)+'%':'');
      },
        ()=>phrase('Simple mean of true range, also shown relative to the close.','Gerçek aralığın basit ortalaması ve kapanış fiyatına oranı.'),atr);
    }
    if(key==='macd'){
      add('MACD',hist,x=>concise(x)+' · '+macdRelation(x),
        ()=>phrase('Histogram (12, 26, 9). Line / signal ','Histogram (12, 26, 9). Çizgi / sinyal ')+concise(macd.at(-1))+' / '+concise(signal.at(-1)),hist,0);
      if(single){
        if(![macd.at(-1),signal.at(-1),hist.at(-1)].every(Number.isFinite)){
          const reason=count<34?phrase('Consecutive closes needed: 34 · available: ','Gereken ardışık kapanış: 34 · mevcut: ')+count:
            phrase('I could not verify all three values.','Üç değeri de doğrulayamadım.');
          return {text:'MACD · '+reason,details:span};
        }
        const [line,sig]=distinctValues([macd.at(-1),signal.at(-1)],concise);
        rows[rows.length-1]='MACD (12, 26, 9)\n'+phrase('Line: ','Çizgi: ')+line+phrase(' · Signal: ',' · Sinyal: ')+sig+
          '\nHistogram: '+concise(hist.at(-1))+' · '+macdRelation(hist.at(-1))+'\n'+closeStamp();
      }
    }
    if(key==='trend'){
      const diff=ema50.map((y,i)=>y===null?null:ema20[i]-y);
      add('EMA 20 / 50',diff,x=>x===0?phrase('flat','yatay'):x>0?phrase('↑ 20 above 50','↑ 20, 50’nin üstünde'):phrase('↓ 20 below 50','↓ 20, 50’nin altında'),
        ()=>phrase('Exponential averages ','Üstel ortalamalar ')+priceText(ema20.at(-1))+' / '+priceText(ema50.at(-1))+
         phrase('. Chart shows their difference.','. Grafik iki ortalamanın farkını gösterir.'),diff,0);
    }
    if(key==='bb'){
      const period=periods.bb??20;
      if(!isPeriod(period))return unavailable;
      const label='Bollinger '+period,sample=data.slice(-(period+59)),percent=blank(sample.length);
      const [upper,mid,lower]=bollinger(sample,{period,cadence,now},percent);
      if(!Number.isFinite(percent.at(-1))){
        const reason=count<period?
          phrase('Consecutive closes needed: ','Gereken ardışık kapanış: ')+period+phrase(' · available: ',' · mevcut: ')+count:
          Number.isFinite(upper.at(-1))&&upper.at(-1)===lower.at(-1)?
            phrase('The bands coincide. %B is undefined.','Bantlar çakışıyor. %B tanımsız.'):
            phrase('The band width could not be verified.','Bant genişliği doğrulanamadı.');
        if(single)return {text:label+' · '+reason+bandsText(lower,mid,upper),details:span};
        (count<period?missing:notices).push(label+' · '+reason);continue;
      }
      const paired=Number.isFinite(percent.at(-2));
      add(label,percent,x=>'%B × 100: '+concise(x)+' · '+(x>100?phrase('above band','üst bandın üzerinde'):
        x<0?phrase('below band','alt bandın altında'):phrase('in band','bant içinde')),
        ()=>phrase('Lower / middle / upper, ±2σ ','Alt / orta / üst, ±2σ ')+[lower,mid,upper].map(s=>priceText(s.at(-1))).join(' / ')+
          (paired?phrase('. The plot uses consecutive %B × 100 readings.','. Grafik ardışık %B × 100 değerlerini gösterir.'):
            phrase('. A line needs two consecutive readings.','. Çizgi için iki ardışık ölçüm gerekir.')),percent,50);
      if(single)rows[rows.length-1]+=bandsText(lower,mid,upper);
    }
  }
  if(!rows.length)return notices.length?{text:notices.join('\n'),details:span}:unavailable;
  rows.push(...notices);
  if(missing.length)rows.push(phrase('Insufficient data · ','Eksik veri · ')+missing.join(', '));
  return {text:rows.join('\n'),details:notes.join('\n'),studies,verified:true};
}
