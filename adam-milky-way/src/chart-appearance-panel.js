const tabs=Object.freeze([
 ['symbol','Symbol','Sembol'],['status','Status line','Durum satırı'],['axis','Scales and lines','Ölçekler ve çizgiler'],
 ['canvas','Canvas','Tuval'],['events','Events','Olaylar'],['advanced','Advanced','Gelişmiş']
]);

export function mountChartAppearancePanel(doc,{phrase,read,change}){
 const make=(tag,cls)=>{const el=doc.createElement(tag);if(cls)el.className=cls;return el;};
 const root=make('section','mw-chart-appearance'),nav=make('div','mw-chart-appearance-tabs'),panel=make('div','mw-chart-appearance-body'),notice=make('p','mw-chart-appearance-notice');
 const buttons=new Map(),fields=new Map();
 let open=false,active='symbol',signature='',structure='',message='';
 nav.setAttribute('role','tablist');panel.setAttribute('role','tabpanel');
 panel.id='mw-chart-appearance-tabpanel';notice.setAttribute('role','status');
 root.append(nav,panel,notice);
 for(const [id] of tabs){
  const button=make('button');button.type='button';button.setAttribute('role','tab');button.id='mw-appearance-tab-'+id;
  button.setAttribute('aria-controls',panel.id);button.addEventListener('click',()=>select(id));nav.append(button);buttons.set(id,button);
 }
 nav.addEventListener('keydown',event=>{
  if(event.defaultPrevented||event.isComposing||event.keyCode===229||
    event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||
    !['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  const idx=tabs.findIndex(([key])=>key===active);
  const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(idx+tabs.length+(event.key==='ArrowRight'?1:-1))%tabs.length;
  event.preventDefault();select(tabs[next][0]);buttons.get(tabs[next][0]).focus();
 });
 function select(id){active=id;message='';refresh();}
 function apply(row,value){
  let result;
  try{result=change(row.id,value);}catch{result={kind:'invalid'};}
  message=result?.kind==='invalid'?phrase('This setting is unavailable for this chart.','Bu ayar bu grafikte kullanılamıyor.'):
   result?.kind==='changed'&&result?.saved===false?phrase('Applied for this session only.','Yalnızca bu oturumda uygulandı.'):
   result?.kind==='changed'?phrase('Applied.','Uygulandı.'):'';
  // Also reconcile a rejected or clamped edit when the model did not change.
  refresh(row.id);
 }
 function write(input,row){
  if(row.type==='check')input.checked=Boolean(row.value);
  else input.value=String(row.value);
 }
 function refresh(committed=null){
  if(!open)return;
  const model=read(),rows=model?.[active]??[],title=phrase('Chart settings','Grafik ayarları');
  const key=JSON.stringify([active,rows,title]);
  if(notice.textContent!==message)notice.textContent=message;
  if(key===signature&&committed===null)return;
  signature=key;
  // Blur fires before the next click. Replacing the target here would
  // swallow that tap and break Tab navigation. Leave other drafts alone.
  const layout=JSON.stringify([active,rows.map(({value,...rest})=>rest),title]);
  if(layout===structure){
   for(const row of rows){
    const field=fields.get(row.id);
    if(!field||(row.id!==committed&&row.value===field.value))continue;
    write(field.input,row);field.value=row.value;
   }
   return;
  }
  structure=layout;fields.clear();
  const focus=panel.contains(doc.activeElement)?doc.activeElement.dataset.preference:'';
  let focusBack=null;
  nav.setAttribute('aria-label',title);
  panel.setAttribute('aria-labelledby','mw-appearance-tab-'+active);
  for(const [id,en,tr] of tabs){
   const b=buttons.get(id);b.textContent=phrase(en,tr);b.tabIndex=id===active?0:-1;
   b.setAttribute('aria-selected',String(id===active));
  }
  const contents=[];
  for(const row of rows){
   if(row.type==='note'){const p=make('p','mw-chart-appearance-note');p.textContent=row.label;contents.push(p);continue;}
   if(row.type==='action'){
    const b=make('button','mw-chart-appearance-action');b.type='button';b.dataset.preference=row.id;
    b.textContent=row.label;b.disabled=row.disabled===true;b.addEventListener('click',()=>apply(row,null));contents.push(b);
    if(row.id===focus)focusBack=b;
    continue;
   }
   if(!['check','select','number','color'].includes(row.type))continue;
   const label=make('label','mw-chart-appearance-row'),title=make('span'),input=make(row.type==='select'?'select':'input');
   title.textContent=row.label;input.disabled=row.disabled===true;input.dataset.preference=row.id;
   if(row.type==='select'){
    for(const option of row.options??[]){const el=make('option');el.value=option.value;el.textContent=option.text;el.disabled=option.disabled===true;input.append(el);}
   }else{
    input.type=row.type==='check'?'checkbox':row.type;
    if(row.type==='number'){input.min=String(row.min);input.max=String(row.max);input.step='1';}
   }
   write(input,row);fields.set(row.id,{input,value:row.value});
   input.addEventListener('change',()=>apply(row,row.type==='check'?input.checked:row.type==='number'?input.valueAsNumber:input.value));
   label.append(title,input);contents.push(label);if(row.id===focus)focusBack=input;
  }
  panel.replaceChildren(...contents);focusBack?.focus({preventScroll:true});
 }
 return {element:root,open(){open=true;signature='';structure='';message='';refresh();},close(){open=false;},refresh};
}
