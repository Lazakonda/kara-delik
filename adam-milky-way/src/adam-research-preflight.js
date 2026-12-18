const normalize=value=>String(value??'').toLocaleLowerCase('tr').replace(/ı/g,'i')
 .normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
export function isAdamResearchPreflight(value){
 if(typeof value!=='string'||value.length>140)return false;
 return /^(?:gecmis test on izle(?:mesi)?|gecmis testi on izle|gecmis test hazir mi|backtest on izle(?:mesi)?|preview (?:the )?(?:backtest|historical test)|backtest preflight)$/.test(normalize(value));
}
export function readAdamResearchPreflight(input,{busy=false,otherMode=null}={}){
 if(busy)return {kind:'busy'};
 if(input?.archiveMissing)return {kind:'archive-missing'};
 if(!input?.valid||!input?.settings||!Number.isSafeInteger(input.size?.candles)||input.size.candles<=0)return {kind:'not-ready'};
 const {settings:{symbol,source,interval,mode,horizon,cost,cutoff},size:{candles}}=input;
 if(![symbol,source,mode].every(x=>typeof x==='string'&&x.trim())||
  !Number.isInteger(Number(interval))||Number(interval)<=0||!Number.isSafeInteger(horizon)||horizon<=0||
  !Number.isFinite(cost?.total)||cost.total<0||!(cutoff==null||Number.isSafeInteger(cutoff)&&cutoff>0))return {kind:'not-ready'};
 return {kind:'ready',symbol,source,interval:String(interval),mode,otherMode:otherMode||null,horizon,candles,
   costBps:cost.specified?cost.total:null,cutoff:cutoff??null};
}
export function formatAdamResearchPreflight(value,{phrase=en=>en,name=String,number=String,time=String}={}){
 const noRun=phrase('Preview only. No test was started.','Yalnızca ön izleme. Test başlatılmadı.');
 if(value?.kind==='busy')return [phrase('A historical test is already running.','Zaten bir geçmiş test çalışıyor.'),noRun];
 if(value?.kind==='archive-missing')return [phrase('The selected CSV archive is unavailable; the live chart was not substituted.','Seçili CSV arşivi yok; yerine canlı grafik kullanılmadı.'),noRun];
 if(value?.kind!=='ready')return [phrase('No usable sample for this historical test yet.','Bu geçmiş test için yeterli örneklem yok.'),noRun];
 const source=value.source==='CSV archive'?phrase('Local CSV archive','Yerel CSV arşivi'):value.source;
 const lines=[value.symbol+' · '+value.interval+phrase('m',' dk')+' · '+source,
  phrase('Method: ','Yöntem: ')+[value.mode,value.otherMode].filter(Boolean).map(name).join(' / '),
  phrase('Closed candles in sample: ','Örneklemdeki kapanmış mum: ')+number(value.candles),
  phrase('Outcome window: ','Sonuç penceresi: ')+number(value.horizon)+phrase(' candles',' mum'),
  value.costBps===null?phrase('Cost not specified.','Maliyet girilmemiş.'):phrase('Configured total cost: ','Ayarlanan toplam maliyet: ')+number(value.costBps)+' bp'];
 if(value.cutoff!==null)lines.push(phrase('Historical data cutoff (candle open): ','Geçmiş veri sınırı (mum açılışı): ')+time(value.cutoff));
 return [...lines,noRun];
}
