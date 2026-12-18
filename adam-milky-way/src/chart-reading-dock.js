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
  const suggestions=make('div'),scroll=make('div');
  suggestions.className='mw-questions';scroll.className='mw-reading';
  toolbar.append(title,close);pane.append(toolbar,context,scroll,notice);
  scroll.append(prompt,suggestions);
  const input=form.querySelector('#question-input'),submit=form.querySelector('button:not([type=button])');
  if(input){
    const sync=()=>{if(submit)submit.disabled=!input.value.trim();};
    input.addEventListener('input',sync);sync();
    for(const [en,tr] of [['Trend','Yönü incele'],['Buyers vs sellers','Alıcı ve satıcı baskısı'],['Timeframes','Üst zaman dilimi'],['Entry, TP / SL','Giriş, TP / SL']]){
      const option=make('button');
      option.type='button';option.dataset.tr=tr;option.dataset.en=en;
      option.addEventListener('click',()=>{
        input.value=phrase(en,tr);sync();form.requestSubmit();
      });
      suggestions.append(option);
    }
  }
  chart.before(frame);frame.append(pane,chart);launcherAnchor.after(launch);
  form.before(formHome);answer.before(answerHome);
  let originalHidden=false;
  function refresh(){
    set(title,phrase('ADAM · Chart reading','ADAM · Grafik okuma'));
    set(launch,'ADAM');
    set(close,phrase('Close','Kapat'));
    set(prompt,phrase('What would you like to inspect?','Grafikte neyi inceleyelim?'));
    const label=getContext();
    set(context,label||phrase('No matching candle chart','Eşleşen mum grafiği yok'));
    set(notice,phrase('Local analysis · Rule-based','Yerel analiz · Kural tabanlı'));
    for(const opt of suggestions.children)set(opt,phrase(opt.dataset.en,opt.dataset.tr));
  }
  function open({focus=true}={}){
    if(!pane.hidden)return;
    if(singleDisclosure){originalHidden=singleDisclosure.hidden;singleDisclosure.hidden=true;}
    scroll.append(answer);pane.insertBefore(form,notice);
    pane.hidden=false;frame.classList.add('reader-open');launch.setAttribute('aria-expanded','true');
    refresh();
    if(focus){title.focus({preventScroll:true});title.scrollIntoView({block:'nearest',behavior:'instant'});}
  }
  function dismiss(returnFocus=true){
    if(pane.hidden)return;
    formHome.after(form);answerHome.after(answer);
    if(singleDisclosure)singleDisclosure.hidden=originalHidden;
    pane.hidden=true;frame.classList.remove('reader-open');launch.setAttribute('aria-expanded','false');
    if(returnFocus){launch.focus({preventScroll:true});launch.scrollIntoView({block:'nearest',behavior:'instant'});}
  }
  launch.addEventListener('click',()=>pane.hidden?open():dismiss());
  close.addEventListener('click',dismiss);
  pane.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!event.isComposing){event.preventDefault();event.stopPropagation();dismiss();}
  });
  refresh();
  function showChart(){
    if(doc.defaultView.matchMedia('(max-width:760px)').matches)dismiss(false);
    const canvas=chart.querySelector('#chart');
    canvas?.focus({preventScroll:true});
    canvas?.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  return {refresh,open,showChart,isOpen:()=>!pane.hidden};
}
