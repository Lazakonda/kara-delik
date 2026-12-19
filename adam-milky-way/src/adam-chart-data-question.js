const key = value => String(value??'').toLocaleLowerCase('tr').normalize('NFD')
  .replace(/\p{M}/gu,'').replace(/ı/g,'i').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const questions = new Set([
  'grafik canli mi','bu grafik canli mi','grafik guncel mi','bu grafik guncel mi',
  'grafik verisi nereden geliyor','bu grafik verisi nereden geliyor','grafik veri kaynagi','grafik veri kaynagi nedir',
  'bu mum verisi ne kadar guncel','mum verisi ne kadar guncel','mum verisi guncel mi',
  'son kapanmis mum ne zaman','son mum ne zaman kapandi','son mum kapanisi ne zaman',
  'is this chart live','is the chart live','where does this chart data come from','chart data source',
  'how current is the candle data','when did the last candle close',
]);
export function isAdamChartDataQuestion(value) {return questions.has(key(value));}

export function adamChartDataRows({symbol,interval,readiness,streaming=false,checkedAt},phrase){
  if(!symbol||!interval||!readiness?.visible)return [phrase('Open a candle chart to check its data.','Verisini kontrol etmek için bir mum grafiği aç.')];
  const rows=[
    symbol+' · '+interval+phrase('m',' dk'),
    readiness.headline,
    readiness.detail,
    checkedAt?phrase('Checked: ','Kontrol: ')+checkedAt:'',
  ];
  if(readiness.lastClosed!==null)rows.push(
    streaming && readiness.kind==='latest'?phrase(
      'A live quote is available separately; the time above is a closed candle.',
      'Ayrı bir canlı kotasyon var; yukarıdaki saat kapanmış muma ait.'):
      phrase('This is closed-candle information, not a live price quote.',
      'Bu, kapanmış mum bilgisidir; canlı fiyat kotasyonu değildir.'));
  return rows.filter(Boolean);
}
export function adamPreviousUtcRanges(bars,interval){
		const step=Number(interval)*60,day=86400,week=7*day;
		if(!Array.isArray(bars)||!bars.length||!Number.isInteger(step)||step<=0||day%step) return {day:null,week:null};
		const at=bars.at(-1)?.[0];
		if(!Number.isSafeInteger(at)||at%step!==0) return {day:null,week:null};
		const find=(start,end)=>{
				const group=bars.filter(bar=>Array.isArray(bar)&&bar[0]>=start&&bar[0]<end);
				if(group.length!==(end-start)/step) return null;
				let high=-Infinity,low=Infinity;
				for(let i=0;i<group.length;i++){
						const bar=group[i],time=bar[0],h=bar[2],l=bar[3];
						if(time!==start+i*step||![bar[1],h,l,bar[4]].every(Number.isFinite)||
              !(l>0)||h<Math.max(bar[1],bar[4])||l>Math.min(bar[1],bar[4])) return null;
						high=Math.max(high,h);low=Math.min(low,l);
				}
				return {start,end,high,low};
		};
		const dayStart=Math.floor(at/day)*day;
		const weekStart=Math.floor((at+3*day)/week)*week-3*day;
		return {day:find(dayStart-day,dayStart),week:find(weekStart-week,weekStart)};
}
