import {calendarLocalDay} from './economic-calendar.js?v=99959';
import {calendarDayRange,shiftCalendarDate} from './calendar-istanbul-range.js?v=99959';
import {mountCalendarRequest,fetchCalendarDay} from './calendar-data-client.js?v=99959';

export function mountEconomicCalendar(doc,{phrase,load=fetchCalendarDay,now=Date.now}={}){
 const root=doc.createElement('section');root.className='mw-economic-calendar';
 const make=(type,css)=>{const node=doc.createElement(type);if(css)node.className=css;return node;};
 const button=()=>{const node=make('button');node.type='button';return node;};
 const controls=make('div','mw-calendar-date'),prev=button(),next=button(),today=button(),refreshButton=button();
 const day=make('input');day.type='date';
 const selectors=make('div','mw-calendar-controls'),importance=make('select');
 const status=make('p','mw-calendar-status'),list=make('div','mw-calendar-events'),source=make('small','mw-calendar-source');
 status.setAttribute('role','status');
 controls.append(prev,day,next,today);selectors.append(importance,refreshButton);
 root.append(controls,selectors,status,list,source);
 let picked=calendarLocalDay(now()),followToday=true,rendered=null,visible=false,previousSig=null;
 const translation={all:['All importance','Tüm önem düzeyleri'],high:['High','Yüksek'],medium:['Medium','Orta'],low:['Low','Düşük']};
 for(const id of Object.keys(translation)){
  const option=make('option');option.value=id;importance.append(option);
 }
 const text=(en,tr)=>phrase(en,tr);
 function paint(nextState){rendered=nextState;draw();}
 const request=mountCalendarRequest({load:(key,signal)=>load(key,{signal,now}),paint,now});
 // Only the default and Today follow the Istanbul date. Manual selections stay pinned.
 function show(key,follow=false){
  if(!visible||!calendarDayRange(key)){day.value=picked;return;}
  followToday=follow; picked=key;day.value=key;
  void request.show(key);
 }
 function reload(){show(followToday?calendarLocalDay(now()):picked,followToday);}
 function labels(){
  prev.textContent='‹';prev.setAttribute('aria-label',text('Previous day','Önceki gün'));
  next.textContent='›';next.setAttribute('aria-label',text('Next day','Sonraki gün'));
  today.textContent=text('Today','Bugün');refreshButton.textContent=text('Refresh','Yenile');
  day.setAttribute('aria-label',text('Istanbul calendar date','İstanbul takvim tarihi'));
  importance.setAttribute('aria-label',text('Importance','Önem düzeyi'));
  for(const option of importance.options)option.textContent=text(...translation[option.value]);
  source.textContent=text('Economic events · Biquote · Istanbul time','Ekonomik olaylar · Biquote · İstanbul saati');
 }
 function draw(){
  labels();
  const state=rendered?.day===picked?rendered:null;
  const evidence=state?.status==='ready'?state:state?.previous?.day===picked?state.previous:null;
  const sig=JSON.stringify([picked,importance.value,state,text('Calendar','Takvim')]);
  if(sig===previousSig)return;previousSig=sig;
  const rows=(evidence?.rows??[]).filter(row=>importance.value==='all'||row.importance===importance.value);
  const locale=text('en-GB','tr-TR');
  const standard=new Intl.NumberFormat(locale,{maximumFractionDigits:6});
  const tiny=new Intl.NumberFormat(locale,{maximumSignificantDigits:4});
  const scientific=new Intl.NumberFormat(locale,{notation:'scientific',maximumSignificantDigits:4});
  const precise=new Intl.NumberFormat(locale,{maximumSignificantDigits:17});
  const preciseScientific=new Intl.NumberFormat(locale,{notation:'scientific',maximumSignificantDigits:17});
  function rowReadings({actual,forecast,previous}){
   // Compare only distinct numbers in this event. An equal forecast and actual
   // should not expand, and unrelated cells should keep their compact format.
   const labels=new Map(),seen=new Set(),ties=new Set();
   for(const value of [actual,forecast,previous]){
    if(!Number.isFinite(value)||labels.has(value))continue;
    const magnitude=Math.abs(value);
    const format=magnitude>=1e-6?standard:magnitude>=1e-8?tiny:scientific;
    const label=value===0?'0':format.format(value);
    if(seen.has(label))ties.add(label);
    seen.add(label);labels.set(value,label);
   }
   for(const [value,label] of labels){
    if(ties.has(label))labels.set(value,(Math.abs(value)<1e-8?preciseScientific:precise).format(value));
   }
   return labels;
  }
  const fmt=(n,unit)=>{
   if(n===undefined)return '—';
   if(unit==='%')return text(n+'%',n.startsWith('-')?'-%'+n.slice(1):'%'+n);
   return [n,unit].filter(Boolean).join(' ');
  };
  list.replaceChildren(...rows.map(row=>{
   const article=make('article','mw-calendar-event'),header=make('div','mw-calendar-label'),time=make('span','mw-calendar-time'),
         country=make('span','mw-calendar-country'),name=make('strong'),data=make('dl','mw-calendar-values');
   time.textContent=row.clock??text('Time TBD','Saat belirsiz');
   country.textContent=row.country;name.textContent=row.name;
   header.append(time,country,name);
   if(row.importance==='high'){
    const high=make('span','mw-calendar-high');high.textContent=text('High','Yüksek');header.append(high);
   }
   const readings=rowReadings(row);
   for(const [key,en,tr] of [['actual','Actual','Gerçekleşen'],['forecast','Forecast','Beklenti'],['previous','Previous','Önceki']]){
    const box=make('div'),term=make('dt'),value=make('dd');
    term.textContent=text(en,tr);value.textContent=key==='actual'&&row.actual===null&&row.phase==='awaiting'?
      text('Awaiting','Bekleniyor'):fmt(readings.get(row[key]),row.unit);box.append(term,value);data.append(box);
   }
   article.append(header,data);return article;
  }));
  refreshButton.disabled=state?.status==='loading';
  if(!state)status.textContent='';
  else if(state.status==='loading')status.textContent=evidence?text('Refreshing. Previous results shown.','Yenileniyor. Önceki veriler gösteriliyor.'):text('Loading economic events…','Ekonomik olaylar yükleniyor…');
  else if(state.status==='failed')status.textContent=evidence?text('Refresh failed. Previous results shown.','Yenileme başarısız. Önceki veriler gösteriliyor.'):text('Calendar unavailable. Try Refresh.','Takvime ulaşılamadı. Yenile’yi dene.');
  else if(!rows.length)status.textContent=text('No events returned for this filter.','Bu filtrede olay bulunamadı.')+(evidence?.capped?text(' Provider results are partial.',' Kaynak sonuçları sınırlı.'):'');
  else status.textContent=rows.length+text(rows.length===1?' event':' events',' olay')+(evidence?.capped?text(' · Partial provider results',' · Kaynak sonuçları sınırlı'):'');
  // Use the time of the response on display, not the event or refresh attempt.
  if(Number.isFinite(evidence?.observedAt)){
   const checked=new Intl.DateTimeFormat(locale,{timeZone:'Europe/Istanbul',year:'numeric',month:'short',
    day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(evidence.observedAt);
   status.textContent+=text(' · Last checked: ',' · Son kontrol: ')+checked+text(' (Istanbul)',' (İstanbul)');
  }
 }
 day.addEventListener('change',()=>show(day.value));
 prev.addEventListener('click',()=>show(shiftCalendarDate(picked,-1)));
 next.addEventListener('click',()=>show(shiftCalendarDate(picked,1)));
 today.addEventListener('click',()=>show(calendarLocalDay(now()),true));
 refreshButton.addEventListener('click',reload);
 importance.addEventListener('change',draw);
 day.value=picked;draw();
 return {element:root,open(){if(!visible){visible=true;reload();}},close(){visible=false;request.cancel();},refresh:draw};
}
