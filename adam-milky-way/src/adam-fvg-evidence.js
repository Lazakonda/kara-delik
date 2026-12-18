// OHLC tuples: [time in seconds, open, high, low, close]. Only caller-revealed closed candles.
const saneBar=bar=>Array.isArray(bar)&&bar.length>=5&&bar.slice(0,5).every(Number.isFinite)&&
  bar[2]>=Math.max(bar[1],bar[3],bar[4])&&bar[3]<=Math.min(bar[1],bar[2],bar[4]);
function inspectFvg(mark,bars,cadence,timeline){
 if(!Array.isArray(mark)||mark[0]!=='fvg'||!Array.isArray(bars)||!Number.isInteger(cadence)||cadence<=0)return null;
 const [,upper,,start,lower]=mark;
 if(!Number.isInteger(start)||start<0||!Number.isFinite(lower)||!Number.isFinite(upper)||upper<=lower)return null;
 const first=bars[start],middle=bars[start+1],third=bars[start+2];
 if(![first,middle,third].every(saneBar)||middle[0]-first[0]!==cadence||third[0]-middle[0]!==cadence)return null;
 const side=first[2]===lower&&third[3]===upper?'up':first[3]===upper&&third[2]===lower?'down':null;
 if(!side)return null;
 let deepest=-1,last=third[0],complete=true,skipped=false,firstTouch=null;
 const closedAfter=bars.length-start-3;
 const result=touch=>({side,touch,complete,skipped,...(timeline?{firstTouch,closedAfter}:{})});
 for(let i=start+3;i<bars.length;i++){
   const bar=bars[i];
   if(!saneBar(bar)||bar[0]<=last){complete=false;return result('unknown');}
   if(bar[0]-last!==cadence)complete=false;
   last=bar[0];
   if(bar[3]>upper||bar[2]<lower){
     if(side==='up'?bar[2]<lower:bar[3]>upper)skipped=true;
     continue;
   }
   if(timeline&&!firstTouch)firstTouch={closedAt:bar[0]+cadence,barsAfter:complete?i-start-2:null};
   const depth=side==='up'?upper-Math.max(lower,bar[3]):Math.min(upper,bar[2])-lower;
   deepest=Math.max(deepest,depth);
 }
 return result(deepest>=upper-lower?'far-edge':deepest>0?'partial':deepest===0?'near-edge':complete&&!skipped?'no-touch':'unknown');
}

export const describeFvgEvidence=(mark,bars,cadence)=>inspectFvg(mark,bars,cadence,false);
export const describeFvgTimeline=(mark,bars,cadence)=>inspectFvg(mark,bars,cadence,true);

export function fvgEvidenceLabels(evidence,phrase){
 if(!evidence)return [];
 const direction=evidence.side==='up'?phrase('Bullish FVG','Yükseliş FVG'):phrase('Bearish FVG','Düşüş FVG');
 const details={
   'far-edge':phrase('Far edge reached (wick)','Uzak sınıra ulaştı (fitil)'),
   partial:phrase('Partial contact (wick)','Kısmi temas (fitil)'),
   'near-edge':phrase('Near edge touched (wick)','Yakın sınıra temas (fitil)'),
   'no-touch':phrase('No touch in the loaded candles','Yüklenen mumlarda temas yok'),
   unknown:phrase('Contact history could not be verified','Temas geçmişi doğrulanamadı'),
 };
 const out=[direction,details[evidence.touch]];
 if(!evidence.complete)out.push(phrase('Candle history has a gap','Mum geçmişinde boşluk var'));
 if(evidence.skipped)out.push(phrase('Price jumped past the zone','Fiyat bölgeyi atladı'));
 return out.filter(Boolean);
}
