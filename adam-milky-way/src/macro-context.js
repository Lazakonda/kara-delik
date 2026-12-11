// Calendar bookmarks and an explicitly manual event window. No requests leave this module.
export const macroSources = Object.freeze({
  bls: Object.freeze({ url:'https://www.bls.gov/schedule/', en:'BLS · CPI, jobs and other releases', tr:'BLS · Enflasyon, istihdam ve diğer veriler' }),
  fed: Object.freeze({ url:'https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm', en:'Federal Reserve · FOMC dates', tr:'Federal Reserve · FOMC tarihleri' }),
  bea: Object.freeze({ url:'https://www.bea.gov/news/schedule/', en:'BEA · GDP, income and PCE', tr:'BEA · GSYH, gelir ve PCE' }),
});
// Primary-source bookmarks, not a scraped or linked live feed.
const links = (url,en,tr) => Object.freeze({url,en,tr});
const symbolSources = Object.freeze({
  ...macroSources,
  ecb:links('https://www.ecb.europa.eu/press/calendars/mgcgc/html/index.en.html','ECB · monetary policy meetings','ECB · para politikası toplantıları'),
  eurostat:links('https://ec.europa.eu/eurostat/news/euro-indicators/release-calendar','Eurostat · Euro area data releases','Eurostat · Avro Bölgesi veri takvimi'),
  boe:links('https://www.bankofengland.co.uk/monetary-policy/upcoming-mpc-dates','Bank of England · policy meetings','Bank of England · faiz toplantıları'),
  boj:links('https://www.boj.or.jp/en/mopo/mpmsche_minu/index.htm','Bank of Japan · policy meetings','Bank of Japan · faiz toplantıları'),
  boc:links('https://www.bankofcanada.ca/core-functions/monetary-policy/key-interest-rate/','Bank of Canada · policy rate','Bank of Canada · politika faizi'),
  rba:links('https://www.rba.gov.au/monetary-policy/int-rate-decisions/','RBA · policy decisions','RBA · faiz kararları'),
  rbnz:links('https://www.rbnz.govt.nz/en/monetary-policy/about-monetary-policy/the-official-cash-rate','RBNZ · policy rate','RBNZ · politika faizi'),
  snb:links('https://www.snb.ch/en/the-snb/mandates-goals/monetary-policy/decisions','SNB · policy decisions','SNB · faiz kararları'),
  tcmb:links('https://www.tcmb.gov.tr/wps/wcm/connect/tr/tcmb%20tr/main%20menu/duyurular/takvim','TCMB · calendar','TCMB · takvim'),
  sek:links('https://www.riksbank.se/en-gb/press-and-published/calendar/','Riksbank · calendar','Riksbank · takvim'),
  sec:links('https://www.sec.gov/featured-topics/crypto-task-force','US SEC · crypto regulation (not coin news)','ABD SEC · kripto düzenlemeleri (coin haberi değil)'),
  oil:links('https://www.eia.gov/petroleum/supply/weekly/schedule.php','US EIA · weekly petroleum inventory schedule','ABD EIA · haftalık petrol stok takvimi'),
  gold:links('https://www.usgs.gov/centers/national-minerals-information-center/gold-statistics-and-information','USGS · gold supply statistics','USGS · altın arz istatistikleri'),
  copper:links('https://www.usgs.gov/centers/national-minerals-information-center/copper-statistics-and-information','USGS · copper supply statistics (not chart pricing)','USGS · bakır arz istatistikleri (grafik fiyatı değil)'),
  silver:links('https://www.usgs.gov/centers/national-minerals-information-center/silver-statistics-and-information','USGS · silver supply statistics','USGS · gümüş arz istatistikleri'),
  pgm:links('https://www.usgs.gov/centers/national-minerals-information-center/platinum-group-metals-statistics-and-information','USGS · platinum-group supply statistics','USGS · platin grubu arz istatistikleri'),
  steo:links('https://www.eia.gov/outlooks/steo/','US EIA · energy outlook (WTI and Brent)','ABD EIA · enerji görünümü (WTI ve Brent)'),
  aapl:links('https://www.sec.gov/edgar/browse/?CIK=320193','SEC EDGAR · Apple filings','SEC EDGAR · Apple bildirimleri'),
  nvda:links('https://www.sec.gov/edgar/browse/?CIK=1045810','SEC EDGAR · NVIDIA filings','SEC EDGAR · NVIDIA bildirimleri'),
  msft:links('https://www.sec.gov/edgar/browse/?CIK=789019','SEC EDGAR · Microsoft filings','SEC EDGAR · Microsoft bildirimleri'),
});
const byCurrency = new Map([
  ['USD',['fed','bls','bea']], ['EUR',['ecb','eurostat']], ['GBP',['boe']], ['JPY',['boj']],
  ['CAD',['boc']], ['AUD',['rba']], ['NZD',['rbnz']], ['CHF',['snb']], ['TRY',['tcmb']], ['SEK',['sek']],
]);
const bySymbol = new Map([
  ['WTI',['oil','steo','fed']], ['Brent',['steo','oil','fed']], ['COPPERUSDT',['copper','fed']],
  ['AAPL',['aapl','fed']], ['NVDA',['nvda','fed']], ['MSFT',['msft','fed']],
  ['S&P 500 CFD',['fed','bls','bea']], ['NASDAQ 100 CFD',['fed','bls','bea']],
]);
const assetGroups = new Map([
  ['BTC',['sec']], ['ETH',['sec']], ['SOL',['sec']], ['XAU',['gold']], ['XCU',['copper']],
  ['XAG',['silver']], ['XPT',['pgm']], ['XPD',['pgm']],
]);
export function macroSourcesForSymbol(symbol){
  if(typeof symbol!=='string')return {ids:[],missing:[]};
  if(bySymbol.has(symbol))return {ids:[...bySymbol.get(symbol)],missing:[]};
  const pair=/^([A-Z]{3})\/([A-Z]{3})$/.exec(symbol);
  if(!pair)return {ids:[],missing:[]};
  const base=pair[1],quote=pair[2];
  const ids=[...(assetGroups.get(base)??byCurrency.get(base)??[]),...(byCurrency.get(quote)??[])];
  const missing=[...(assetGroups.has(base)||byCurrency.has(base)?[]:[base]),...(byCurrency.has(quote)?[]:[quote])];
  return {ids:[...new Set(ids)],missing};
}
export const macroContextKey='adam-macro-window-v1';
const defaultPhrase=en=>en;
const windows=[15,30,60,120];
const strictIso=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?(Z|[+-]\d{2}:\d{2})$/;
export function parseMacroTime(value){
  const m=typeof value==='string'&&value.trim().match(strictIso);
  if(!m)return null;
  const [,y,month,day,hour,min,sec='00',zone]=m;
  if(+y<2000||+y>2100||+month<1||+month>12||+hour>23||+min>59||+sec>59)return null;
  const days=new Date(Date.UTC(+y,+month,0)).getUTCDate();
  if(+day<1||+day>days||zone==='-00:00')return null;
  if(zone!=='Z'){
    const hh=+zone.slice(1,3), mm=+zone.slice(4);
    if(hh>14||mm>59||hh===14&&mm!==0)return null;
  }
  const t=Date.parse(`${y}-${month}-${day}T${hour}:${min}:${sec}${zone}`);
  return Number.isFinite(t)?t:null;
}
export function normalizeMacroEvent(value){
  if(!value||typeof value.title!=='string'||typeof value.when!=='string'||!Object.hasOwn(symbolSources,value.source)||!windows.includes(value.window))return null;
  const title=value.title.trim(), when=value.when.trim(), at=parseMacroTime(when);
  if(!title||title.length>80||/[\x00-\x1f\x7f]/.test(title)||at===null)return null;
  return {title,when,at,source:value.source,window:value.window};
}
export function describeMacroEvent(event,now=Date.now()){
  const safe=normalizeMacroEvent(event);
  if(!safe||!Number.isFinite(now))return {kind:'empty'};
  const width=safe.window*60000, start=safe.at-width, end=safe.at+width;
  return {kind:now<start?'upcoming':now<=end?'watch-window':'past',start,end,event:safe};
}
export function mountMacroContext(anchor,{phrase=defaultPhrase,storage,now=Date.now}={}){
  const doc=anchor.ownerDocument;
  const el=(tag,text)=>{const node=doc.createElement(tag);if(text)node.textContent=text;return node;};
  const panel=el('details'), heading=el('summary'), intro=el('p'), links=el('ul');
  panel.className='focus-disclosure macro-event-context';
  const linkItems=Object.entries(symbolSources).map(([id,source])=>{
    const li=el('li'), a=el('a');a.href=source.url;a.target='_blank';a.rel='noopener noreferrer';
    li.append(a);links.append(li);return [id,source,a,li];
  });
  const form=el('form'), title=el('input'), when=el('input'), source=el('select'), width=el('select');
  title.maxLength=80;title.required=true;when.required=true;when.maxLength=25;
  title.autocomplete=when.autocomplete='off';
  title.style.maxInlineSize=when.style.maxInlineSize='100%';
  when.placeholder='2026-12-16T16:30+03:00';
  const named=[title,when,source,width].map(input=>{
    const line=el('p'), label=el('label'), text=el('span');label.append(text,el('br'),input);line.append(label);form.append(line);return text;
  });
  const opts=Object.entries(symbolSources).map(([id,value])=>{
    const option=el('option');option.value=id;source.append(option);return [value,option];
  });
  const durations=windows.map(number=>{const option=el('option');option.value=number;width.append(option);return [number,option];});
  width.value=30;
  const save=el('button'), clear=el('button'), status=el('p'), feedback=el('p');
  clear.type='button';save.type='submit';status.setAttribute('aria-live','polite');
  form.append(save,clear);
  panel.append(heading,intro,links,form,feedback,status);
  anchor.append(panel);
  let event=null,lastAction='',activeSymbol='';
  try{ const value=storage?.getItem(macroContextKey); if(value&&value.length<1024)event=normalizeMacroEvent(JSON.parse(value)); }catch{}
  function input(entry){
    title.value=entry?.title??'';when.value=entry?.when??'';source.value=entry?.source??'bls';width.value=entry?.window??30;
  }
  function persist(){
    try{
      if(!storage)return false;
      if(event)storage.setItem(macroContextKey,JSON.stringify(event));else storage.removeItem(macroContextKey);
      return true;
    }catch{return false;}
  }
  function render(){
    heading.textContent=phrase('News and economic calendar','Haberler ve ekonomik takvim')+(activeSymbol?' · '+activeSymbol:'');
    const {ids,missing}=macroSourcesForSymbol(activeSymbol);
    intro.textContent=phrase('No live news feed. Open a source for publication times and values. Links do not change entry, stop or target.',
      'Canlı haber akışı yok. Yayın saatini ve açıklanan veriyi kaynak sayfasından kontrol et. Bu bağlantılar giriş, stop veya hedefi değiştirmez.');
    if(!ids.length)intro.textContent+=' '+phrase('No verified source is configured for this chart.','Bu grafik için doğrulanmış kaynak tanımlı değil.');
    else if(missing.length)intro.textContent+=' '+missing.join(', ')+' · '+phrase('No source configured for this side of the pair.','Bu taraf için kaynak tanımlı değil.');
    links.hidden=!ids.length;
    for(const [id,item,a,row] of linkItems){row.hidden=!ids.includes(id);a.textContent=phrase(item.en,item.tr);}
    for(const [item,option] of opts)option.textContent=phrase(item.en,item.tr);
    [
      phrase('Event name (as shown by the agency)','Olay adı (kurumun yayımladığı biçimde)'),
      phrase('Release time with explicit offset or Z','Açıklama saati ve saat farkı (veya Z)'),
      phrase('Official calendar','Resmî takvim'),
      phrase('Watch minutes before and after','Önce ve sonra takip süresi (dakika)'),
    ].forEach((label,i)=>named[i].textContent=label);
    for(const [number,option] of durations)option.textContent='±'+number+phrase(' min',' dk.');
    save.textContent=phrase('Set watch window','Takip aralığını ayarla');
    clear.textContent=phrase('Clear','Temizle');
    feedback.textContent=lastAction==='invalid'?phrase('Check the name and date. Include a numeric offset or Z, for example 2026-12-16T16:30+03:00.',
      'Adı ve tarihi kontrol et. Saat farkı ya da Z ekle. Örnek: 2026-12-16T16:30+03:00.'):
      lastAction==='session'?phrase('Device storage unavailable; this change lasts only in this tab.','Cihazda kayıt yapılamadı; değişiklik yalnızca bu sekmede geçerli.'):
      lastAction==='saved'?phrase('Saved on this device.','Bu cihazda kaydedildi.'):'';
    const reading=describeMacroEvent(event,now());
    if(reading.kind==='empty'){status.textContent='';return;}
    const utc=new Intl.DateTimeFormat(phrase('en-GB','tr-TR'),{timeZone:'UTC',dateStyle:'medium',timeStyle:'short'});
    const fmt=t=>utc.format(t)+' UTC';
    const label=reading.kind==='upcoming'?phrase('Watch window ahead','Takip aralığı henüz başlamadı'):
      reading.kind==='past'?phrase('Watch window passed','Takip aralığı geçti'):
      phrase('In the manually set window','Elle belirlenen takip aralığında');
    const agency=symbolSources[event.source];
    const text=[event.title,phrase(agency.en,agency.tr),phrase('Manual note · independent of the selected chart · verify schedule','Elle girildi · seçili grafikten bağımsız · takvimi doğrula'),label,
      fmt(event.at),fmt(reading.start)+' – '+fmt(reading.end)].join(' · ');
    if(status.textContent!==text)status.textContent=text;
  }
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const value=normalizeMacroEvent({title:title.value,when:when.value,source:source.value,window:Number(width.value)});
    if(!value){lastAction='invalid';render();return;}
    event=value;lastAction=persist()?'saved':'session';render();
  });
  clear.addEventListener('click',()=>{event=null;input(null);lastAction=persist()?'':'session';render();});
  const refresh=doc.defaultView?.setInterval(()=>{if(panel.open&&!doc.hidden)render();},30000);
  panel.addEventListener('toggle',()=>{if(panel.open)render();});
  input(event);render();
  return {render,setSymbol(symbol){const next=typeof symbol==='string'?symbol:'';if(next===activeSymbol)return;activeSymbol=next;render();},destroy(){if(refresh!=null)doc.defaultView?.clearInterval(refresh);panel.remove();}};
}
