const isPlainClick = event => event.button===0&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey;
const leavesThisPage = link => Boolean(
  (link?.target&&link.target.toLowerCase()!=='_self')||link?.hasAttribute?.('download'));

export function isWorkspaceLinkActivation(event,link) {
  return !event.defaultPrevented&&isPlainClick(event)&&!leavesThisPage(link);
}

export function simplifyWorkspaceNav(nav, drawer, phrase) {
  if(!nav)return ()=>{};
  const links = ['#history','#journal','#atlas'].map(hash=>nav.querySelector('a[href="'+hash+'"]')).filter(Boolean);
  if(!links.length)return ()=>{};
  const menu=document.createElement('details');menu.className='top-nav-more';
  const summary=document.createElement('summary');
  const items=document.createElement('div');items.className='top-nav-more-links';
  let restoreFocus=false;
  items.append(...links);menu.append(summary,items);nav.append(menu);
  for(const link of links)link.addEventListener('click',event=>{
    if(!isWorkspaceLinkActivation(event,link))return;
    restoreFocus=['#history','#journal'].includes(link.hash);
    menu.open=false;
    if (link.hash === '#atlas') {
      // Let the native fragment navigation finish before placing keyboard focus.
      requestAnimationFrame(()=>{
        if(location.hash!=='#atlas')return;
        const destination=document.querySelector('#mission-about > summary');
        if(destination){
          destination.parentElement.scrollIntoView({block:'start',behavior:'instant'});
          destination.focus({preventScroll:true});
        }else summary.focus({preventScroll:true});
      });
    }
  });
  drawer?.addEventListener('close',()=>{
    if(drawer.open||!restoreFocus)return;
    restoreFocus=false;
    // Plain dismissal returns to the menu. An action inside the drawer
    // can already have focused its destination, such as the opened chart.
    const active=document.activeElement;
    if(!active||active===document.body||drawer.contains(active)||items.contains(active))
      summary.focus({preventScroll:true});
  });
  // The scene borrows focus from its link. Even the click that closes it
  // must leave that link visible for the dialog's native focus return.
  const outside=target=>menu.open&&!menu.contains(target)&&!target.closest?.('dialog.mission-theater');
  document.addEventListener('focusin',event=>{
    if(!outside(event.target))return;
    // For pointer-activated links let the click handler check modifiers
    // and the destination before deciding whether to dismiss the menu.
    if(event.target.closest?.('a')&&!event.target.matches?.(':focus-visible'))return;
    menu.open=false;
  });
  document.addEventListener('click',event=>{
    if(outside(event.target)&&isPlainClick(event)&&!leavesThisPage(event.target.closest?.('a')))menu.open=false;
  });
  menu.addEventListener('keydown',event=>{
    if(!menu.open||event.key!=='Escape'||event.defaultPrevented||event.isComposing)return;
    event.preventDefault();
    menu.open=false;
    summary.focus({preventScroll:true});
  });
  const primary=['#terminal','#lab'].map(hash=>nav.querySelector('a[href="'+hash+'"]')).filter(Boolean);
  const refresh=()=>{summary.textContent=phrase('More','Diğer');};
  refresh.route=hash=>{
    for(const link of [...primary,...links]){
      if(link.hash===hash)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    menu.classList.toggle('has-current',links.some(link=>link.hash===hash));
  };
  refresh();refresh.route('#terminal');return refresh;
}
