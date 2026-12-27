export const H4_SECONDS=4*60*60;
export const DEFAULT_GANN_OFFSETS=Object.freeze([9,18,27,36,45,72]);
export const H4_BREAKOUT_BARS=100;
export const H4_BASE_SETTINGS=Object.freeze({lookback:100,targetPct:3.25,exitBars:24,
  useStop:true,capital:1000000,quantity:1,commissionPct:0.1,slippageTicks:1});

const finitePositive=value=>Number.isFinite(value)&&value>0;

export function normalizeGannSettings(input={}){
  const offsets=input.offsets??DEFAULT_GANN_OFFSETS;
  const left=input.left??3,right=input.right??3,radius=input.radius??1;
  if(!Array.isArray(offsets)||offsets.length<1||offsets.length>24||
     !offsets.every(n=>Number.isSafeInteger(n)&&n>=1&&n<=500)||
     ![left,right].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=24)||
     !Number.isSafeInteger(radius)||radius<0||radius>8)return null;
  return Object.freeze({offsets:Object.freeze([...new Set(offsets)].sort((a,b)=>a-b)),left,right,radius});
}

// Source rows are standard H4 OHLC observations, not display candles.
// The provider (or caller) must establish interval and symbol identity.
export function closedH4Rows(input,now){
  if(!Array.isArray(input)||!Number.isFinite(now)||now<=0||input.length>20000)return null;
  const rows=[];
  let previous=0,forming=false,gaps=0,lastGap=null;
  for(const row of input){
    if(!Array.isArray(row)||row.length!==5)return null;
    const [at,open,high,low,close]=row;
    if(!Number.isSafeInteger(at)||at<=previous||at>now||
        ![open,high,low,close].every(finitePositive)||high<Math.max(open,close)||low>Math.min(open,close))return null;
    if(at+H4_SECONDS>now){
      if(forming)return null;
      forming=true;previous=at;continue;
    }
    if(previous&&at-previous>H4_SECONDS){gaps++;lastGap={from:previous+H4_SECONDS,to:at};}
    rows.push(row.slice(0,5));previous=at;
  }
  return {rows,gaps,lastGap,forming};
}

function isSwing(rows,at,left,right,field,sign){
  const price=rows[at][field];
  for(let i=at-left;i<=at+right;i++){
    if(i!==at&&sign*(price-rows[i][field])<=0)return false;
  }
  return true;
}

// State only moves forward. A confirmed pivot is never backdated into the entry mask.
export function gannH4Windows(rows,settings){
  const maxAhead=settings.offsets.at(-1)+settings.radius;
  const changes=new Int32Array(rows.length+maxAhead+2);
  const windows=[];
  const active=new Uint8Array(rows.length);
  let count=0;
  for(let i=0;i<rows.length;i++){
    const at=i-settings.right;
    if(at>=settings.left){
      for(const [kind,field,sign] of [['high',2,1],['low',3,-1]]){
        if(!isSwing(rows,at,settings.left,settings.right,field,sign))continue;
        for(const offset of settings.offsets){
          const center=at+offset,end=center+settings.radius,start=Math.max(i,center-settings.radius);
          if(end<start)continue;
          changes[start]++;changes[end+1]--;
          if(end>=rows.length-1)windows.push({kind,pivot:at,confirmed:i,start,center,end,offset});
        }
      }
    }
    count+=changes[i];
    active[i]=Number(count>0);
  }
  return {active,windows};
}

// The signal candle's high is never part of its own 100-bar threshold.
export function h4BreakoutThresholds(rows,length=H4_BREAKOUT_BARS){
  const thresholds=new Array(rows.length).fill(null),stack=new Int32Array(rows.length);
  let head=0,tail=0;
  for(let i=0;i<rows.length;i++){
    while(head<tail&&stack[head]<i-length)head++;
    if(i>=length)thresholds[i]=rows[stack[head]][2];
    while(head<tail&&rows[stack[tail-1]][2]<=rows[i][2])tail--;
    stack[tail++]=i;
  }
  return thresholds;
}

export function readH4BreakoutGann(input,{now,settings={}}={}){
  const config=normalizeGannSettings(settings),sample=closedH4Rows(input,now);
  if(!config||!sample)return {kind:'unverified'};
  const {rows,gaps,lastGap,forming}=sample;
  if(rows.length<H4_BREAKOUT_BARS+2)return {kind:'short',count:rows.length,minimum:H4_BREAKOUT_BARS+2};
  const i=rows.length-1,candle=rows[i],thresholds=h4BreakoutThresholds(rows),gann=gannH4Windows(rows,config);
  const ordered=gann.windows.sort((a,b)=>a.start-b.start||b.confirmed-a.confirmed||a.offset-b.offset);
  return {kind:'ready',count:rows.length,latestClose:candle[0]+H4_SECONDS,close:candle[4],
    threshold:thresholds[i],crossed:h4Crossed(rows,thresholds,i),breakout:h4CanEnter(rows,thresholds,i,H4_BASE_SETTINGS.targetPct),
    target:thresholds[i]*(1+H4_BASE_SETTINGS.targetPct/100),inWindow:gann.active[i]===1,
    next:ordered.find(window=>window.start>i)??null,
    windowBars:rows.flatMap((bar,index)=>gann.active[index]?[bar[0]]:[]),gaps,lastGap,forming};
}

function h4Crossed(rows,resistance,i){
  return i>0&&Number.isFinite(resistance[i])&&Number.isFinite(resistance[i-1])&&
    rows[i-1][4]<=resistance[i-1]&&rows[i][4]>resistance[i];
}
function h4CanEnter(rows,resistance,i,targetPct){
  return h4Crossed(rows,resistance,i)&&rows[i][4]<resistance[i]*(1+targetPct/100);
}
function checkRules(overrides){
  const p={...H4_BASE_SETTINGS,...overrides};
  return Number.isSafeInteger(p.lookback)&&p.lookback>=20&&p.lookback<=500&&
    Number.isFinite(p.targetPct)&&p.targetPct>=0.1&&p.targetPct<=50&&
    Number.isSafeInteger(p.exitBars)&&p.exitBars>=1&&p.exitBars<=500&&
    typeof p.useStop==='boolean'&&finitePositive(p.capital)&&finitePositive(p.quantity)&&
    Number.isFinite(p.commissionPct)&&p.commissionPct>=0&&p.commissionPct<=10&&
    Number.isSafeInteger(p.slippageTicks)&&p.slippageTicks>=0&&p.slippageTicks<=1000&&
    (!p.slippageTicks||finitePositive(p.tickSize))&&finitePositive(p.pointValue)&&
    typeof p.currency==='string'&&/^[A-Z0-9]{2,8}$/.test(p.currency)?p:null;
}

// Same observations and assumptions for both legs. This is a bar-only model,
// not an external broker-emulator result. When both intrabar levels are hit
// and ordering cannot be observed, the stop wins and the case is counted.
export function compareH4BreakoutGann(input,{now,settings={},rules={},from=null,to=null}={}){
  const config=normalizeGannSettings(settings),sample=closedH4Rows(input,now);
  if(!config||!sample)return {kind:'unverified'};
  const p=checkRules(rules);
  if(!p)return {kind:'assumptions'};
  if((from!==null&&(!Number.isSafeInteger(from)||from<=0))||
     (to!==null&&(!Number.isSafeInteger(to)||to<=0))||(from!==null&&to!==null&&from>=to))return {kind:'period'};
  const {rows}=sample;
  if(rows.length<p.lookback+2)return {kind:'short',count:rows.length,minimum:p.lookback+2};
  const resistance=h4BreakoutThresholds(rows,p.lookback),gann=gannH4Windows(rows,config);
  const first=rows.findIndex((bar,i)=>i>=p.lookback+1&&(from===null||bar[0]+H4_SECONDS>=from));
  let last=rows.length-1;
  while(last>=0&&to!==null&&rows[last][0]+H4_SECONDS>to)last--;
  if(first<0||last<=first)return {kind:'period'};
  const slip=p.slippageTicks*(p.tickSize??0),comm=p.commissionPct/100,factor=p.quantity*p.pointValue;
  if(!Number.isFinite(slip)||!Number.isFinite(factor)||rows.slice(Math.max(0,first-p.lookback),last+1).some(bar=>bar[3]<=slip))return {kind:'assumptions'};
  let candidateBars=0,withinWindows=0;
  for(let i=first;i<=last;i++){
    if(!h4CanEnter(rows,resistance,i,p.targetPct))continue;
    candidateBars++;if(gann.active[i])withinWindows++;
  }
  const legs=[false,true].map(filter=>{
    let position=null,pending=null,timeExit=false,net=0,peak=0,drawdown=0,gain=0,loss=0,win=0,ambiguous=0,capitalRejected=0;
    const trades=[],curve=[{at:rows[first][0]+H4_SECONDS,value:0}];
    function settle(i,exitPrice,why,at){
      const {entry,created,entered}=position;
      const profit=(exitPrice-entry-(entry+exitPrice)*comm)*factor;
      net+=profit;if(profit>0){gain+=profit;win++;}else if(profit<0)loss-=profit;
      peak=Math.max(peak,net);drawdown=Math.max(drawdown,peak-net);
      trades.push({created,entered,closed:i,at,why,profit});
      curve.push({at,value:net});position=null;timeExit=false;
    }
    for(let i=first;i<=last;i++){
      const [at,open,high,low]=rows[i];
      if(pending){
        const entry=open+slip,need=entry*factor*(1+comm);
        if(need>p.capital+net)capitalRejected++;
        else position={...pending,entry,entered:i};
        pending=null;
      }
      if(position){
        const {stop,target,created}=position;
        if(timeExit){
          settle(i,open-slip,'time',at);
        }else if(stop!==null&&open<=stop){
          settle(i,open-slip,'stop-gap',at);
        }else if(open>=target){
          settle(i,open,'target-gap',at);
        }else if(stop!==null&&low<=stop){
          if(high>=target)ambiguous++;
          settle(i,stop-slip,'stop',at+H4_SECONDS);
        }else if(high>=target){
          settle(i,target,'target',at+H4_SECONDS);
        }else if(i-created>=p.exitBars)timeExit=true;
      }
      if(!position&&h4CanEnter(rows,resistance,i,p.targetPct)&&(!filter||gann.active[i])){
        pending={created:i,stop:p.useStop?resistance[i]:null,target:resistance[i]*(1+p.targetPct/100)};
      }
    }
    curve.push({at:rows[last][0]+H4_SECONDS,value:net});
    return {trades,net,winRate:trades.length?100*win/trades.length:null,profitFactor:loss>0?gain/loss:gain>0?Infinity:null,
      drawdown,drawdownPct:100*drawdown/p.capital,ambiguous,capitalRejected,open:Boolean(position),pending:Boolean(pending),curve};
  });
  if(legs.some(x=>!Number.isFinite(x.net)||!Number.isFinite(x.drawdown)))return {kind:'unverified'};
  return {kind:'ready',first:rows[first][0]+H4_SECONDS,last:rows[last][0]+H4_SECONDS,observations:last-first+1,
    sameTrades:JSON.stringify(legs[0].trades)===JSON.stringify(legs[1].trades),
    rules:p,settings:config,base:legs[0],filtered:legs[1],candidateBars,withinWindows,gaps:sample.gaps};
}

const fold=text=>String(text??'').normalize('NFD').toLocaleLowerCase('tr').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i').trim();
export function isAdamH4Auto(text){
  return /^(?:(?:adam|lutfen) )*(?:analiz et|anliz et|anlaiz et|analiz etsene|grafige (?:bak|bk|bakar misin|baksana)|sunu incele|burada ne goruyorsun|analiz et ve animasyonlu ciz|analy[sz]e(?: this)?)\s*[.!?]?$/.test(fold(text));
}

// Exact commands only: observing/configuring the simulation never permits live orders.
export function readAdamH4Command(raw){
  if(typeof raw!=='string'||raw.length>230)return null;
  const text=fold(raw).replace(/^(?:adam )/,'');
  if(/^(?:gann kontrol|4s kirilim kontrol|check h4 gann)[.!?]?$/.test(text))return {kind:'read'};
  if(/^(?:gann zaman pencerelerini ciz|gann takvimini ciz|draw h4 gann windows)[.!]?$/.test(text))return {kind:'draw'};
  const gate=/^(?:gann filtresi (ac|kapat)|gann filter (on|off))$/.exec(text);
  if(gate)return {kind:'filter',enabled:['ac','on'].includes(gate[1]??gate[2])};
  const pivot=/^(?:gann pivot) (\d{1,2}) (\d{1,2})$/.exec(text);
  if(pivot){
    const left=Number(pivot[1]),right=Number(pivot[2]);
    return normalizeGannSettings({left,right})?{kind:'settings',settings:{left,right}}:null;
  }
  if(/^(?:gann testi|4s kirilim testi|h4 gann backtest)[.!?]?$/.test(text))return {kind:'report'};
  const test=/^(?:gann testi|4s kirilim testi|h4 gann backtest) tick ([0-9]+(?:[.,][0-9]+)?) (?:carpan|multiplier) ([0-9]+(?:[.,][0-9]+)?) (?:para|currency) ([a-z0-9]{2,8})$/.exec(text);
  if(test){
    const tickSize=Number(test[1].replace(',','.')),pointValue=Number(test[2].replace(',','.'));
    if(finitePositive(tickSize)&&finitePositive(pointValue)&&tickSize<=1e6&&pointValue<=1e9)
      return {kind:'report',rules:{tickSize,pointValue,currency:test[3].toUpperCase()}};
    return null;
  }
  const config=/^(?:gann araliklari|gann intervals) (\d+(?:[ ,]+\d+){0,23})$/.exec(text);
  if(config){
    const settings=normalizeGannSettings({offsets:config[1].split(/[ ,]+/).map(Number)});
    return settings?{kind:'settings',settings:{offsets:settings.offsets}}:null;
  }
  return null;
}

export function formatH4BreakoutReading(context,{t,price,time}){
  if(!context)return '';
  if(context.kind!=='ready'){
    if(context.kind==='short')return t('4h breakout/Gann: '+context.count+' closed candles; '+context.minimum+' needed.',
      '4s kırılım/Gann: '+context.count+' kapanmış mum var; '+context.minimum+' gerekiyor.');
    return t('4h breakout/Gann: same-source closed 4h candles could not be verified.',
      '4s kırılım/Gann: aynı kaynağın kapanmış 4 saatlik mumları doğrulanamadı.');
  }
  const {evidence:e,symbol,source,settings}=context;
  const at=e.count-1;
  const priceRead=t('Prior 100 highs: ','Önceki 100 mumun zirvesi: ')+price(e.threshold,symbol)+
    ' · '+t('Close: ','Kapanış: ')+price(e.close,symbol);
  const direction=e.breakout?t('Close crossed above the level within the target range.','Kapanış direncin üstüne geçti ve hedefin altında kaldı.'):
    e.crossed?t('The close crossed resistance but reached the target already.','Kapanış direnci geçti ama hedef seviyesine zaten ulaştı.'):
    t('No fresh close crossover.','Yeni bir kapanış kırılımı yok.');
  const cycle=e.inWindow?t('Within a confirmed-pivot time window.','Teyitli pivota bağlı zaman penceresinde.'):
    t('Outside confirmed-pivot time windows.','Teyitli pivot zaman pencerelerinin dışında.');
  const next=e.next?t('Next scheduled window: ','Sıradaki pencere: ')+(e.next.start-at)+
    t(' closed 4h bar(s) ahead.',' kapanmış 4 saatlik mum sonra.'):'';
  const filter=context.filter?t('Study filter: on. ','Çalışma filtresi: açık. ')+(e.breakout&&!e.inWindow?
    t('This breakout is outside a Gann window.','Bu kırılım Gann penceresine denk gelmedi.'):''):
    t('Study filter: off.','Çalışma filtresi: kapalı.');
  return [symbol+' · '+t('4h breakout/Gann','4s kırılım/Gann')+' · '+source+' · '+time(e.latestClose),
    priceRead,direction,cycle,next,filter,settings.offsets.join(' / ')+' · ±'+settings.radius+
    t(' bars. Timing only; not a direction or trade signal.',' mum. Yalnız zamanlama; yön veya işlem sinyali değil.'),
    e.gaps?t('Observed time gaps were not filled: ','Gözlenen zaman boşlukları doldurulmadı: ')+e.gaps+'.':''].filter(Boolean).join('\n');
}

export function paintH4GannBands(ctx,{times,confirmed,position,step,box}){
  if(!confirmed?.size||!Array.isArray(times)||!Number.isFinite(step)||step<=0)return 0;
  const [left,top,right,bottom]=box;
  ctx.save();
  ctx.beginPath();ctx.rect(left,top,right-left,bottom-top);ctx.clip();
  ctx.fillStyle='#c6a5f41a';
  let shown=0;
  for(let i=0;i<times.length;i++){
    if(!confirmed.has(times[i]))continue;
    const x=position(i)-step/2;
    if(x+step<=left||x>=right)continue;
    ctx.fillRect(x,top,step,bottom-top);
    shown++;
  }
  ctx.restore();
  return shown;
}
