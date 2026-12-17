// Launch existing controls without changing data, indicator state, or alarms.
export function mountChartQuickTools(anchor,{phrase,chartLayer,alarmPanel,openLayer,openWorkshop,dismiss}){
  if(!anchor)return {refresh(){}};
  const doc=anchor.ownerDocument;
  const group=doc.createElement('div');group.className='chart-quick-tools';group.setAttribute('role','group');
  const label=doc.createElement('span');label.className='chart-quick-title';group.append(label);
  const button=()=>{const el=doc.createElement('button');el.type='button';group.append(el);return el;};
  const channel=button(),alarm=button(),workshop=button();
  const unavailable=doc.createElement('small');unavailable.id='chart-quick-alarm-note';group.append(unavailable);
  alarm.setAttribute('aria-describedby',unavailable.id);
  // Preserve the drawer section's first existing disclosure and its summary.
  const summary=anchor.firstElementChild?.matches('details')?
    anchor.firstElementChild.querySelector(':scope > summary'):null;
  if(summary)summary.after(group);
  else if(anchor.firstElementChild)anchor.firstElementChild.after(group);
  else anchor.append(group);
  const jump=target=>{
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  };
  const alarmDestination=()=>{
    const panel=alarmPanel();
    return panel&&!panel.closest('[hidden]')?panel:null;
  };
  const set=(el,text)=>{if(el.textContent!==text)el.textContent=text;};
  function refresh(){
    set(label,phrase('Shortcuts','Kısa yollar'));
    group.setAttribute('aria-label',label.textContent);
    set(channel,phrase('Channel settings','Kanal ayarı'));
    set(alarm,phrase('Price alarm','Fiyat alarmı'));
    set(workshop,phrase('Workshop','Atölye'));
    channel.disabled=!chartLayer();
    alarm.disabled=!alarmDestination();
    unavailable.hidden=!alarm.disabled;
    set(unavailable,phrase('The alarm panel is unavailable on this chart.','Bu grafikte alarm paneli kullanılamıyor.'));
  }
  channel.addEventListener('click',()=>{
    const control=chartLayer();
    if(!control)return;
    openLayer(control);
    if(!control.closest('[hidden]'))jump(control);
  });
  alarm.addEventListener('click',()=>{
    const panel=alarmDestination(),heading=panel?.querySelector('summary');
    if(!heading)return;
    dismiss();
    panel.open=true;
    jump(heading);
  });
  workshop.addEventListener('click',()=>openWorkshop());
  refresh();
  return {refresh};
}
