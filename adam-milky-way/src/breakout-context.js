import {closedWindow} from './closed-window.js?v=99113';

const day=86400, rangeDuration=21600, frames=new Set([5,60,240]);
const valid=b=>Array.isArray(b)&&b.slice(0,5).length===5&&Number.isSafeInteger(b[0])&&b[0]>0&&
  b.slice(1,5).every(x=>Number.isFinite(x)&&x>0)&&b[2]>=Math.max(b[1],b[3],b[4])&&b[3]<=Math.min(b[1],b[2],b[4]);
const contiguous=(bars,step)=>bars.every((b,i)=>valid(b)&&(!i||b[0]-bars[i-1][0]===step));
function rangeOf(bars){
  const lower=Math.min(...bars.map(b=>b[3])),upper=Math.max(...bars.map(b=>b[2]));
  return lower<upper?{lower,upper}:null;
}
// The fixed window is an explicit research convention, not an exchange's session.
function sessionBefore(bars,last,step){
  if(!valid(last)||rangeDuration%step||last[0]%step)return null;
  const start=Math.floor(last[0]/day)*day, end=start+rangeDuration;
  if(last[0]<end)return null; // never borrow yesterday's window
  const input=closedWindow(bars,step,end,rangeDuration/step);
  if(input.length!==rangeDuration/step||input[0]?.[0]!==start||!contiguous(input,step))return null;
  const range=rangeOf(input);
  return range?{...range,start,end}:null;
}
function event(previous,last,range,step){
  if(!range||!contiguous([previous,last],step))return null;
  const {upper,lower}=range, prev=previous[4], close=last[4];
  const inside=close>=lower&&close<=upper, up=last[2]>upper,down=last[3]<lower;
  if(inside){
    if(prev>upper)return 'returned-up';
    if(prev<lower)return 'returned-down';
    if(up&&down)return 'two-sided';
    if(up)return 'wick-up';
    if(down)return 'wick-down';
  }
  return close>upper&&prev<=upper?'break-up':close<lower&&prev>=lower?'break-down':'quiet';
}
export function readBreakoutContext(series,minutes,cutoff){
  minutes=Number(minutes);
  if(!Array.isArray(series)||!frames.has(minutes)||!Number.isFinite(cutoff))return null;
  const step=minutes*60, candles=closedWindow(series,step,cutoff,Math.max(22,day/step+1));
  const last=candles.at(-1),previous=candles.at(-2),rolling=candles.slice(-22,-2);
  if(!valid(last)||last[0]+step>cutoff)return null;
  const band=rolling.length===20&&contiguous([...rolling,previous,last],step)?rangeOf(rolling):null;
  const session=sessionBefore(candles,last,step);
  if(!band&&!session)return null;
  const tr=band?rolling.slice(-14).map((b,i)=>{
    const prior=rolling.at(-15+i)[4];
    return Math.max(b[2]-b[3],Math.abs(b[2]-prior),Math.abs(b[3]-prior));
  }):[];
  const average=tr.reduce((x,y)=>x+y,0)/14;
  const distances=band&&average>0?{lower:Math.abs(last[4]-band.lower)/average,upper:Math.abs(last[4]-band.upper)/average}:null;
  return {at:last[0]+step,band,session,distances,bandState:event(previous,last,band,step),sessionState:event(previous,last,session,step)};
}
// Both references must exist on each counted closed bar, so the denominator matches.
// Counts describe price behavior, never trades or outcomes. Work is bounded.
export function compareBreakoutContext(candles,minutes){
  if(![5,60].includes(Number(minutes))||!Array.isArray(candles))return null;
  const step=Number(minutes)*60, input=candles.slice(-1200);
  const summarize=()=>({breaks:0,returns:0,wicks:0,twoSided:0});
  const band=summarize(),session=summarize();
  let count=0;
  const add=(row,k)=>{
    if(k.startsWith('break-'))row.breaks++;
    else if(k.startsWith('returned-'))row.returns++;
    else if(k.startsWith('wick-'))row.wicks++;
    else if(k==='two-sided')row.twoSided++;
  };
  // Pass only timestamps through the binary search for later candles. No
  // candle values after the current cutoff enter either reference.
  for(let i=21;i<input.length;i++){
    const t=input[i]?.[0];
    if(!Number.isSafeInteger(t))continue;
    const model=readBreakoutContext(input,minutes,t+step);
    if(!model?.bandState||!model.sessionState)continue;
    count++;add(band,model.bandState);add(session,model.sessionState);
  }
  return {count,band,session};
}
const labels={
  'wick-up':['Upper wick rejection: closed back inside','Üst sınır fitille aşıldı, mum bandın içine kapandı'],
  'wick-down':['Lower wick rejection: closed back inside','Alt sınır fitille aşıldı, mum bandın içine kapandı'],
  'two-sided':['Both sides touched; order unknown','İki sınır da aşıldı; önce hangisi bilinmiyor'],
  'returned-up':['Failed upside breakout: closed back inside','Sahte yukarı kırılım: mum bandın içine geri kapandı'],
  'returned-down':['Failed downside breakout: closed back inside','Sahte aşağı kırılım: mum bandın içine geri kapandı'],
  'break-up':['New close above the band','Mum bandın üstünde kapandı'],
  'break-down':['New close below the band','Mum bandın altında kapandı'],
  quiet:['No new crossing','Yeni sınır geçişi yok'],
};
export function breakoutContextText(state,phrase=en=>en){
  return labels[state]?phrase(...labels[state]):phrase('Not enough continuous data to classify','Sınıflandırmak için kesintisiz veri yetersiz');
}
export function appendBreakoutComparison(target,compare,{phrase=en=>en}={}){
  if(!compare)return;
  const doc=target.ownerDocument, section=doc.createElement('details'),title=doc.createElement('summary');
  section.className='panel review-period breakout-comparison';
  title.textContent=phrase('Session band vs rolling band · observations','Seans bandı ve hareketli bant · gözlemler');section.append(title);
  const line=t=>{const p=doc.createElement('p');p.textContent=t;section.append(p);};
  if(!compare.count){
    line(phrase('No shared samples. Both bands require closed, continuous data.','Ortak örnek yok. İki bant da kapanmış ve kesintisiz mum verisi gerektirir.'));
  }else{
    line(compare.count+phrase(' shared closed candles in the frozen report’s last 1,200 candles at most.',
      ' ortak kapalı mum. Raporun sabitlenen en son 1.200 mumuna kadar incelenir.'));
    for(const [name,row] of [[phrase('Rolling reference','Hareketli referans'),compare.band],[phrase('00:00–06:00 UTC band','00:00–06:00 UTC bandı'),compare.session]]){
      line(name+': '+row.breaks+phrase(' outside closes · ',' dışarı kapanış · ')+row.returns+
        phrase(' returns inside · ',' içeri dönüş · ')+row.wicks+phrase(' wick rejections · ',' fitil reddi · ')+
        row.twoSided+phrase(' two-sided touches',' çift yönlü aşım'));
    }
  }
  line(phrase('These are candle observations, not simulated orders, win rates or returns.',
    'Bunlar mum gözlemi; deneme emri, kazanma oranı veya getiri değil.'));
  target.append(section);
}
