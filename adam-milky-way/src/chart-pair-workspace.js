// Dock the existing paired chart; no duplicated data or renderer.
export function mountPairWorkspace({chart,pair,launcher,phrase,closeDrawer,refresh}){
  const frame=chart?.parentElement,summary=pair?.querySelector(':scope > summary');
  if(!frame||!pair?.parentNode||!summary||!launcher)return null;
  const doc=chart.ownerDocument,make=tag=>doc.createElement(tag);
  const home=doc.createComment('paired chart home'),pane=make('section'),head=make('header');
  const title=make('h2'),close=make('button'),pin=make('button');
  const originalControls=launcher.getAttribute('aria-controls')||'chart-drawer';
  const originalPopup=launcher.getAttribute('aria-haspopup');
  pane.id='pair-workspace';pane.className='pair-workspace';pane.hidden=true;
  title.id='pair-workspace-title';title.tabIndex=-1;pane.setAttribute('aria-labelledby',title.id);
  close.type=pin.type='button';pin.className='pair-workspace-pin';
  head.append(title,close);pane.append(head);
  function focus(){
    title.focus({preventScroll:true});
    title.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  function localize(next=phrase){
    title.textContent=next('Paired chart','Eş Grafik');
    pin.textContent=next('Dock beside chart','Grafiğin yanına al');
    close.textContent=next('Close paired chart','Eş Grafiği kapat');
  }
  function open(){
    if(!pane.hidden)return focus();
    closeDrawer();
    pane.hidden=false;
    frame.classList.add('pair-workspace-open');
    pane.append(pair);
    pair.dataset.inlinePair='true';
    pair.open=true;pin.hidden=true;
    launcher.setAttribute('aria-controls',pane.id);
    launcher.removeAttribute('aria-haspopup');
    refresh();focus();
  }
  function dismiss(){
    if(pane.hidden)return;
    pair.open=false;
    delete pair.dataset.inlinePair;
    home.after(pair);pin.hidden=false;
    pane.hidden=true;
    frame.classList.remove('pair-workspace-open');
    launcher.setAttribute('aria-controls',originalControls);
    if(originalPopup)launcher.setAttribute('aria-haspopup',originalPopup);
    launcher.focus({preventScroll:true});
    launcher.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  pair.before(home);
  summary.after(pin);
  chart.after(pane);
  pin.addEventListener('click',open);
  close.addEventListener('click',dismiss);
  pane.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!event.isComposing){event.preventDefault();event.stopPropagation();dismiss();}
  });
  localize();
  return {isOpen:()=>!pane.hidden,open,focus,localize,dismiss};
}
