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
