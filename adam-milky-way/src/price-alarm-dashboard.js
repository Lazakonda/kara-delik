export function mountPriceAlarmDashboard(form,{phrase,format,formatTime,onNew}){
 const doc=form.ownerDocument;
 const make=(tag,cls)=>{const e=doc.createElement(tag);if(cls)e.className=cls;return e;};
 const section=make('section','mw-alarm-dashboard'),top=make('div','mw-alarm-heading'),add=make('button','mw-alarm-new'),
       title=make('strong',''),tabs=make('div','mw-alarm-tabs'),rows=make('div','mw-alarm-rows'),scope=make('small','mw-alarm-scope');
 const descriptors=[['active','Active','Aktif'],['fired','Triggered','Tetiklenen'],['paused','Paused','Bekleyen'],['record','Log','Kayıt']];
 const group=make('div','mw-alarm-result');
 let selected='active',model=null,sig=null,initial=true;
 const controls=new Map();
 const text=(en,tr)=>phrase(en,tr);
 add.type='button';add.addEventListener('click',()=>{select('active');onNew?.();});
 top.append(title,add);scope.textContent=text('This tab only. One alarm at a time.','Yalnız bu sekmede. Aynı anda tek alarm.');
 for(const [id] of descriptors){
  const b=make('button','');b.type='button';b.addEventListener('click',()=>select(id));
  controls.set(id,b);tabs.append(b);
 }
 tabs.setAttribute('role','group');group.append(rows);section.append(top,tabs,group,scope);form.before(section);
 function select(id){selected=id;initial=false;draw();}
 function draw(){
  if(!model)return;
  const {current,records,ready}=model;
  const label=text('Price alarms','Fiyat alarmları');
  const counts={active:Number(current?.kind==='active'),fired:Number(current?.kind==='fired'),paused:Number(current?.kind==='paused'),record:records.length};
  const signature=JSON.stringify([selected,current,records,ready,label]);
  if(signature===sig)return;sig=signature;
  title.textContent=label;tabs.setAttribute('aria-label',label);
  add.textContent=text('New alarm','Yeni alarm');add.disabled=!ready;
  scope.textContent=text('This tab only. One alarm at a time.','Yalnız bu sekmede. Aynı anda tek alarm.');
  for(const [id,en,tr] of descriptors){
   const b=controls.get(id);b.textContent=text(en,tr)+' '+counts[id];b.setAttribute('aria-pressed',String(selected===id));
  }
  const list=selected==='record'?records:current?.kind===selected?[current]:[];
  if(!list.length){
   const empty=make('p','mw-alarm-empty');
   empty.textContent={
    active:text('No active alarm in this tab.','Bu sekmede aktif alarm yok.'),
    fired:text('No triggered alarm is currently shown.','Şu anda gösterilen tetiklenmiş alarm yok.'),
    paused:text('No alarm is waiting for its chart or data.','Grafiğini veya verisini bekleyen alarm yok.'),
    record:text('No alarm fired in this tab yet.','Bu sekmede henüz alarm tetiklenmedi.')
   }[selected];
   rows.replaceChildren(empty);return;
  }
  rows.replaceChildren(...list.map(item=>{
   const row=make('article','mw-alarm-row'),name=make('strong',''),details=make('small',''),evidence=make('small','');
   name.textContent=item.symbol+' · '+item.interval+text('m',' dk')+' · '+format(item.level,item.symbol);
   const mode=item.mode==='touch'?text('On touch','Temas'):text('Candle close','Mum kapanışı');
   const dir=item.direction==='up'?text('Up','Yukarı'):text('Down','Aşağı');
   details.textContent=[item.source,mode,dir,item.visualOnly?text('Visual only','Yalnız görsel'):null].filter(Boolean).join(' · ');
   if(item.evidence)evidence.textContent=formatTime(item.evidence.at)+' · '+format(item.evidence.price,item.symbol);
   else if(item.reason)evidence.textContent=item.reason==='other-chart'?text('Open its chart to resume.','Devamı için bağlı grafiği aç.'):
    text('Waiting for verified chart data.','Doğrulanmış grafik verisi bekleniyor.');
   row.append(name,details);if(evidence.textContent)row.append(evidence);return row;
  }));
 }
 function update(next){
  const previous=model?.current?.kind;
  model={current:next?.current??null,records:Array.isArray(next?.records)?next.records:[],ready:next?.ready===true};
  if(model.current?.kind&&(initial||(selected===previous&&model.current.kind!==previous)))selected=model.current.kind;
  draw();
 }
 return {update};
}
