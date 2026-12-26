// Descriptive OHLC evidence. Do not use these levels to qualify or rank a trade.
import {validBar} from './market.js?v=99895';
import {wilderAtr} from './scenario-levels.js?v=99125';

// Exclude the candle under inspection. A pivot is known only after two later
// bars. Require an excursion and separation before counting a second visit.
// Rebuild on the selected prefix only. No hidden candles, no future pivots.
function nearby(rows,atr,side){
  if(!(atr>0)||rows.length<16)return null;
  const field=side===1?2:3,last=rows.at(-1),prior=rows.slice(0,-1);
  const width=atr*.25,peaks=[];
  for(let i=2;i<prior.length-2;i++){
    const p=prior[i][field];
    if([-2,-1,1,2].every(k=>side*(p-prior[i+k][field])>0))peaks.push(i);
  }
  let best=null;
  for(let j=0;j<peaks.length-1;j++){
    const anchor=peaks[j],level=prior[anchor][field];
    const hits=[anchor];
    let away=false,broken=false,k=j+1;
    for(let i=anchor+1;i<prior.length;i++){
      const bar=prior[i];
      if(side*(bar[4]-level)>width){broken=true;break;}
      if(i===peaks[k]){
        k++;
        if(away&&i-hits.at(-1)>=4&&Math.abs(bar[field]-level)<=width){
          hits.push(i);away=false;continue;
        }
      }
      if(side*(level-bar[4])>=atr)away=true;
    }
    if(broken||hits.length<2)continue;
    const values=hits.map(i=>prior[i][field]);
    const lo=Math.min(...values),hi=Math.max(...values);
    // A close past the outermost actual touch retires this group. A more
    // recent group can still qualify from independent, subsequent pivots.
    const outside=v=>side===1?v>hi:v<lo;
    if(prior.slice(anchor+1).some(b=>outside(b[4])))continue;
    const event=outside(last[4])?'through':last[2]>=lo&&last[3]<=hi?
      outside(last[field])?'rejection':'touch':'near';
    const gap=Math.max(lo-last[4],last[4]-hi,0);
    const priority=event==='through'?0:event==='near'?2:1;
    const candidate={side,lo,hi,gap,priority,event,hits:hits.map(i=>[prior[i][0],prior[i][field]])};
    if(!best||priority<best.priority||priority===best.priority&&
       (gap<best.gap||gap===best.gap&&hits.length>best.hits.length))best=candidate;
  }
  return best;
}

export function chartDepth(input,step,now){
  if(!Array.isArray(input)||!input.length||input.length>720||!Number.isSafeInteger(step)||step<=0||!Number.isFinite(now))return null;
  // Totals span every supplied closed candle. Path-dependent measures start
  // again after a missing interval, even across a weekend/session change.
  let first=0,gaps=0,high=input[0],low=input[0],up=0,down=0;
  for(let i=0;i<input.length;i++){
    const b=input[i];
    if(!validBar(b)||!Number.isSafeInteger(b[0])||b[3]<=0||b[0]+step>now)return null;
    if(i){
      const delta=b[0]-input[i-1][0];
      if(delta<step)return null;
      if(delta!==step){first=i;gaps++;}
    }
    if(b[2]>=high[2])high=b;
    if(b[3]<=low[3])low=b;
    if(b[4]>b[1])up++;
    if(b[4]<b[1])down++;
  }
  const rows=input.slice(first),n=rows.length,close=rows.at(-1)[4],range=high[2]-low[3];
  const atr=wilderAtr(rows.slice(0,-1));
  const moves=[];
  for(const count of [5,20,60,120,240,480]){
    if(n<=count)break;
    const start=rows[n-count-1][4],delta=close-start;
    const change=delta/start*100;
    if(!Number.isFinite(change))return null;
    moves.push({count,change});
  }
  // Separate non-overlapping true-range samples instead of comparing a
  // short average to a longer one containing the same shock.
  let expansion=null;
  if(n>=26){
    const tr=rows.slice(-25).map((b,i)=>{
      const prev=rows[n-26+i][4];
      return Math.max(b[2],prev)-Math.min(b[3],prev);
    });
    const sum=a=>a.reduce((acc,v)=>acc+v,0);
    const base=sum(tr.slice(0,20))/20,ratio=(sum(tr.slice(-5))/5)/base;
    if(base>0&&Number.isFinite(ratio))expansion=ratio;
  }
  return {n:input.length,from:input[0][0],to:rows.at(-1)[0]+step,step,close,run:n,gaps,
    high:high[2],highAt:high[0],low:low[3],lowAt:low[0],up,down,flat:input.length-up-down,
    position:range>0?(close-low[3])/range:null,moves,expansion,
    zones:[nearby(rows,atr,-1),nearby(rows,atr,1)].filter(Boolean)};
}

export function depthCopy(d,{price,time,t}){
  const num=n=>n.toFixed(2).replace('.',t('.',','));
  const pct=n=>Math.abs(n)>0&&Math.abs(n)<.005?(n>0?'↑ <0.01%':'↓ <0.01%').replace('.',t('.',',')):
    (n>0?'+':'')+num(n)+'%';
  const counts=d.n+t(' closed bars',' kapanmış mum')+' · '+d.up+' ↑  '+d.down+' ↓  '+d.flat+' →';
  const span=time(d.from)+' – '+time(d.to);
  const spread=t('Range ','Aralık ')+price(d.low)+' – '+price(d.high)+(d.position===null?
    t(' · Flat',' · Sabit'):t(' · Close at ',' · Kapanış dipten %')+Math.round(d.position*100)+t('% from low',''));
  const change=m=>m.count+t(' bars ',' mum ')+pct(m.change);
  const movement=d.moves.slice(0,3).map(change).join(' · ');
  const volatility=d.expansion===null?'':(d.expansion>=1.25?t('Expanding','Genişleme'):
    d.expansion<=.75?t('Contracting','Daralma'):t('Similar volatility','Benzer oynaklık'))+
    t(' · Last 5 vs prior 20 · ',' · Son 5 / önceki 20 · ')+num(d.expansion)+'×';
  const near=d.moves[0],far=d.moves[2];
  const split=near&&far&&near.change*far.change<0?
    (near.change>0?t('5 bars up, 60 down','Son 5 mum yukarı, 60 mum aşağı'):
      t('5 bars down, 60 up','Son 5 mum aşağı, 60 mum yukarı')):'';
  const continuity=d.gaps?d.gaps+t(' gaps · trend uses the last ',' kesinti · eğilim için son ')+d.run+
    t(' consecutive bars',' kesintisiz mum'):'';
  const name=z=>z.side===1?t('Resistance','Direnç'):t('Support','Destek');
  const levels=d.zones.map(z=>{
    const val=price(z.lo)===price(z.hi)?price(z.hi):price(z.lo)+' – '+price(z.hi);
    const reaction=z.event==='through'?t('closed beyond','dışında kapandı'):z.event==='touch'?t('touched','temas'):
      z.event==='rejection'?t('crossed and returned','aşıp döndü'):t('distance ','uzaklık ')+price(z.gap);
    return name(z)+' '+val+' · '+z.hits.length+t(' pivots',' dönüş')+' · '+reaction;
  });
  const notes=[span,counts,spread,continuity,split,
    t('High candle closed ','Tepe mumunun kapanışı ')+time(d.highAt+d.step),
    t('Low candle closed ','Dip mumunun kapanışı ')+time(d.lowAt+d.step),
    d.moves.length?t('Close change · ','Kapanış değişimi · ')+d.moves.map(change).join(' · '):'',
    volatility?t('Mean true range · ','Ortalama gerçek aralık · ')+volatility:'',
    ...levels,...d.zones.map(z=>name(z)+t(' · Last pivot closes · ',' · Son dönüş mumlarının kapanışı · ')+
      z.hits.slice(-3).map(([at,p])=>price(p)+' ('+time(at+d.step)+')').join(' → ')),
    t('Pivots need two bars on each side. At least two pivots within 0.25 prior ATR14 of the first, four bars apart, with a 1 ATR retreat. The last bar tests the zone.',
      'Dönüşler iki yanda ikişer mumla teyit edilir. İlk seviyeye 0,25 ATR14 yakınlıkta en az iki dönüş, arada en az dört mum farkı ve 1 ATR uzaklaşma aranır. Son mum bölgeyi sınar.')];
  return {counts,span,spread,continuity,split,movement,volatility,levels,notes:notes.filter(Boolean)};
}
