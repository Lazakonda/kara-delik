export const tradeDeskHash='#islem-masasi';

// An ordinary or older in-page address still means "open the terminal."
// Only explicit deep links open results, a tool drawer, or the sky atlas.
export function terminalEntryRoute(hash='', drawers=[]) {
  if(hash===tradeDeskHash)return {desk:true,chart:true,drawer:null};
  if(['#atlas','#mission-about'].includes(hash))return {desk:false,chart:false,drawer:null,atlas:true};
  const anchor=hash.startsWith('#')?hash.slice(1):'';
  if(anchor&&drawers.includes(anchor))return {desk:false,chart:false,drawer:anchor};
  return {desk:false,chart:true,drawer:null};
}

export function afterTerminalVisible(doc, run) {
  if(!doc.hidden){run();return;}
  const visible=()=>{
    if(doc.hidden)return;
    doc.removeEventListener('visibilitychange',visible);
    run();
  };
  doc.addEventListener('visibilitychange',visible);
}

// Start at the chart heading after unlock, not at the retired login form.
export function focusChartEntry(doc, terminal){
  if(!terminal||doc.hidden||doc.querySelector('dialog[open]'))return false;
  const active=doc.activeElement;
  if(active&&active!==doc.body&&active!==doc.documentElement)return false;
  const heading=terminal.querySelector('.mission-view-title')??terminal;
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
  return doc.activeElement===heading;
}

// Once a desk URL is left (back, forward or an explicit section link), the
// visible modal must follow it. Recheck after a hidden tab becomes visible.
export function followWorkspaceRoute(win, { desk, closeDrawer, openDrawer, showSection }) {
  const openDesk = () => win.requestAnimationFrame(() => {
    if (win.location.hash !== tradeDeskHash) return;
    afterTerminalVisible(win.document, () => {
      if (win.location.hash === tradeDeskHash) desk().open();
    });
  });
  const change = () => {
    const hash = win.location.hash;
    if (hash === tradeDeskHash) {
      closeDrawer();
      openDesk();
      return;
    }
    desk().close();
    if (!openDrawer(hash)) {
      closeDrawer();
      showSection(hash);
    }
  };
  win.addEventListener('hashchange', change);
  return {
    openDesk,
    deskClosed() {
      if (win.location.hash === tradeDeskHash) win.history.replaceState(null, '', '#terminal');
    },
  };
}
