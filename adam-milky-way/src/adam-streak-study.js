const key=value=>String(value??'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD')
  .replace(/\p{M}/gu,'').replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ');
export function readAdamStreakQuestion(value){
  const text=key(value);
  const tr=text.match(/^(\d{1,2}) kirmizi (gunden|mumdan) sonra (?:ne siklikla |ne kadar sik )?yesil kapaniyor(?: mu)?$/);
  const en=text.match(/^(?:how often does it close green after |green close after )(\d{1,2}) red (days|candles)$/);
  const m=tr??en;if(!m)return null;
  const length=Number(m[1]);if(length<2||length>10)return null;
  return {length,unit:['gunden','days'].includes(m[2])?'days':'candles'};
}
export function wilsonCountRange(hits,total){
  if(!Number.isInteger(hits)||!Number.isInteger(total)||total<1||hits<0||hits>total)return null;
  const p=hits/total,z=1.959963984540054,z2=z*z,den=1+z2/total;
  const centre=(p+z2/(2*total))/den,level=z*Math.sqrt((p*(1-p)+z2/(4*total))/total)/den;
  return [Math.max(0,centre-level),Math.min(1,centre+level)];
}
function saneOhlc(bar){
  const [at,o,h,l,c]=Array.isArray(bar)?bar:[];
  return Number.isSafeInteger(at)&&at>0&&[o,h,l,c].every(Number.isFinite)&&
    l<=Math.min(o,c)&&h>=Math.max(o,c);
}
function adjacentFormingCandle(forming,prior,cadence,now){
  return saneOhlc(forming)&&saneOhlc(prior)&&forming[0]-prior[0]===cadence&&
    forming[0]<=now&&now<forming[0]+cadence;
}
export function studyClosedStreak(bars,{cadence,length,now,forming}={}){
  if(!Array.isArray(bars)||!Number.isSafeInteger(cadence)||cadence<=0||!Number.isInteger(length)||length<2||length>10||
    !Number.isFinite(now))return null;
  const terminalOpen=adjacentFormingCandle(bars.at(-1),bars.at(-2),cadence,now);
  const sample=terminalOpen?bars.slice(-501,-1):bars.slice(-500);
  const waitingOnOpen=terminalOpen||adjacentFormingCandle(forming,sample.at(-1),cadence,now);
  let previous=null,lastValid=null,anchored=false,streak=0,pending=false,valid=0,firstOpen=null,lastClose=null;
  let resolved=0,green=0,unresolved=0,breaks=0;
  for(const bar of sample){
    const [at,o,,,c]=Array.isArray(bar)?bar:[];
    if(Number.isSafeInteger(at)&&at>0){
      if(previous!==null&&at<=previous)return null;
      previous=at;
    }
    const sane=saneOhlc(bar)&&at+cadence<=now;
    if(!sane||lastValid!==null&&at-lastValid!==cadence){
      if(pending)unresolved++;
      if(!sane||lastValid!==null)breaks++;
      pending=false;anchored=false;streak=0;lastValid=null;
    }
    if(!sane)continue;
    valid++;firstOpen??=at;lastClose=at+cadence;lastValid=at;
    if(pending){resolved++;if(c>o)green++;pending=false;}
    if(c>=o){streak=0;anchored=true;}
    else if(anchored&&++streak===length)pending=true;
  }
  const awaiting=Number(pending&&waitingOnOpen);
  if(pending)unresolved++;
  return {valid,firstOpen,lastClose,resolved,green,unresolved,awaiting,breaks,rate:resolved?green/resolved:null,
    interval:resolved>=10?wilsonCountRange(green,resolved):null};
}
export function formatClosedStreak(stats,request,{phrase=en=>en,time=String}={}){
  if(!stats?.valid)return null;
  const enUnit=request.unit==='days'?'days':'candles',trUnit=request.unit==='days'?'gün':'mum';
  const percent=x=>phrase((x*100).toFixed(1)+'%','%'+(x*100).toFixed(1).replace('.',','));
  const base=[phrase('Next close after '+request.length+' red '+enUnit+' in sequence','Art arda '+request.length+' kırmızı '+trUnit+' sonrasındaki kapanış'),
    phrase('Closed candles inspected: ','İncelenen kapanmış mum: ')+stats.valid+' · '+time(stats.firstOpen)+' – '+time(stats.lastClose),
    stats.resolved?phrase('Next close green: ','Sonraki kapanış yeşil: ')+stats.green+' / '+stats.resolved+' ('+percent(stats.rate)+')':
      phrase('No qualifying streak with an observed next close.','Sonraki kapanışı görülebilen uygun dizi yok.'),
    stats.awaiting?phrase('Next candle still forming (not counted): ','Sonraki mum henüz açık (orana katılmadı): ')+stats.awaiting:'',
    stats.unresolved>(stats.awaiting??0)?phrase('Next close not verifiable: ','Sonraki kapanışı doğrulanamayan dizi: ')+
      (stats.unresolved-(stats.awaiting??0)):'',
    stats.breaks?phrase('Gaps or unusable rows broke sequences: ','Diziyi kesen boşluk/geçersiz satır: ')+stats.breaks:'',
    stats.interval?phrase('Approximate 95% count interval: ','Yaklaşık %95 örneklem aralığı: ')+
      stats.interval.map(percent).join(' – ')+phrase(' (does not account for time dependence).',' (zamansal bağımlılığı hesaba katmaz).'):
      stats.resolved?phrase('Fewer than 10 resolved cases; sample is small.','Sonucu gözlenen örnek 10’dan az; örneklem küçük.'):'',
    phrase('Historical observation, not the probability of the next candle.','Geçmiş gözlemdir; bir sonraki mumun olasılığı değildir.'),
  ];
  return base.filter(Boolean);
}
