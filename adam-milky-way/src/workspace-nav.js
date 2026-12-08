export function simplifyWorkspaceNav(nav, drawer, phrase) {
  if(!nav)return ()=>{};
  const links = ['#history','#journal','#atlas'].map(hash=>nav.querySelector('a[href="'+hash+'"]')).filter(Boolean);
  if(!links.length)return ()=>{};
  const menu=document.createElement('details');menu.className='top-nav-more';
  const summary=document.createElement('summary');
  const items=document.createElement('div');items.className='top-nav-more-links';
  let restoreFocus=false;
  items.append(...links);menu.append(summary,items);nav.append(menu);
  for(const link of links)link.addEventListener('click',()=>{
    restoreFocus=['#history','#journal'].includes(link.hash);
    menu.open=false;
  });
  drawer?.addEventListener('close',()=>{
    if(restoreFocus){restoreFocus=false;summary.focus({preventScroll:true});}
  });
  document.addEventListener('click',event=>{
    if(menu.open&&!menu.contains(event.target))menu.open=false;
  });
  document.addEventListener('keydown',event=>{
    if(menu.open&&event.key==='Escape'){
      menu.open=false;summary.focus({preventScroll:true});
    }
  });
  const refresh=()=>{summary.textContent=phrase('More','Diğer');};
  refresh();return refresh;
}
