// Lab dependencies start only after an explicit disclosure open.
export function mountWorkshopLab(anchor, phrase, load = () => import('../lab/lab.js?v=4')) {
  if (!anchor) return () => {};
  const root = document.createElement('details');
  root.className = 'focus-disclosure workshop-lab';
  const heading = document.createElement('summary');
  const note = document.createElement('p');
  const status = document.createElement('p');
  status.setAttribute('role','status');
  const models = document.createElement('div');
  const comparison = document.createElement('details');
  const label = document.createElement('summary');
  const compareRoot = document.createElement('div');
  comparison.append(label,compareRoot);
  comparison.hidden=true;
  root.append(heading,note,status,comparison,models);
  anchor.after(root);
  let busy=false,loaded=false,compared=false;
  const refresh=()=>{
    heading.textContent=phrase('Optional AI experiments','Yapay zekâ denemeleri');
    note.textContent=phrase(
      'Optional local tools. Nothing reads your journal automatically. Models may download only when you run a tool.',
      'İsteğe bağlı araçlar. Günlüğün otomatik okunmaz. Bir denemeyi başlatırsan model indirilebilir.');
    label.textContent=phrase('Compare screenshot readers','Grafik okuyucularını karşılaştır');
  };
  root.addEventListener('toggle',async()=>{
    if(!root.open || loaded || busy) return;
    busy=true;
    status.textContent=phrase('Opening tools…','Araçlar açılıyor…');
    try {
      const m=await load();
      m.mountExperiments(models,{embedded:true});
      comparison.hidden=false;
      comparison.addEventListener('toggle',()=>{
        if(!comparison.open||compared) return;
        m.mountComparison(compareRoot);
        compared=true;
      });
      loaded=true;
      status.textContent='';
    }catch{
      status.textContent=phrase('Could not open the tools. Close and open this section to retry.',
        'Denemeler açılamadı. Tekrar denemek için bu bölümü kapatıp aç.');
    }finally{busy=false;}
  });
  refresh();
  return refresh;
}
