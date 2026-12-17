// Reuses the canonical local question form and answer. No model or network.
export function mountChartReadingDock({chart,launcherAnchor,form,answer,phrase,getContext}){
  if(!chart?.parentNode||!launcherAnchor?.parentNode||!form?.parentNode||!answer?.parentNode||
    !chart.contains(launcherAnchor))return null;
  const doc=chart.ownerDocument, make=tag=>doc.createElement(tag);
  const frame=make('div'),pane=make('section'),toolbar=make('header'),title=make('h2');
  const launch=make('button'),close=make('button'),context=make('p'),notice=make('p'),prompt=make('p');
  const formHome=doc.createComment('question-form home'),answerHome=doc.createComment('question-answer home');
  const disclosure=form.closest('details.market-question');
  const singleDisclosure=disclosure?.contains(answer)?disclosure:null;
  const set=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
  frame.className='chart-reading-layout';pane.className='chart-reading-dock';pane.id='chart-reading-dock';
  title.id='chart-reading-title';title.tabIndex=-1;
  pane.hidden=true;pane.setAttribute('aria-labelledby',title.id);
  launch.type=close.type='button';launch.className='chart-reading-launch';
  launch.setAttribute('aria-controls',pane.id);launch.setAttribute('aria-expanded','false');
  notice.className='chart-reading-note';context.className='chart-reading-context';
  prompt.className='chart-reading-prompt';
  toolbar.append(title,close);pane.append(toolbar,context,prompt,notice);
  chart.before(frame);frame.append(pane,chart);launcherAnchor.after(launch);
  form.before(formHome);answer.before(answerHome);
  let originalHidden=false;
  function refresh(){
    set(title,phrase('Local chart reading','Yerel Grafik Okuma'));
    set(launch,phrase('Chart reading','Grafik Okuma'));
    set(close,phrase('Close','Kapat'));
    set(prompt,phrase('What would you like to inspect?','Grafikte neyi inceleyelim?'));
    const label=getContext();
    set(context,label||phrase('No matching candle chart','Eşleşen mum grafiği yok'));
    set(notice,phrase('Reads the open chart with local rules. Not connected to NVIDIA.',
      'Açık grafiği yerel kurallarla okur. NVIDIA bağlı değil.'));
  }
  function open({focus=true}={}){
    if(!pane.hidden)return;
    if(singleDisclosure){originalHidden=singleDisclosure.hidden;singleDisclosure.hidden=true;}
    pane.append(form,answer);
    pane.hidden=false;frame.classList.add('reader-open');launch.setAttribute('aria-expanded','true');
    refresh();
    if(focus){title.focus({preventScroll:true});title.scrollIntoView({block:'nearest',behavior:'instant'});}
  }
  function dismiss(){
    if(pane.hidden)return;
    formHome.after(form);answerHome.after(answer);
    if(singleDisclosure)singleDisclosure.hidden=originalHidden;
    pane.hidden=true;frame.classList.remove('reader-open');launch.setAttribute('aria-expanded','false');
    launch.focus({preventScroll:true});launch.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  launch.addEventListener('click',()=>pane.hidden?open():dismiss());
  close.addEventListener('click',dismiss);
  pane.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!event.isComposing){event.preventDefault();event.stopPropagation();dismiss();}
  });
  refresh();
  return {refresh,open,isOpen:()=>!pane.hidden};
}
