// Lab dependencies start only after an explicit disclosure open.
export function mountWorkshopLab(anchor, phrase, load = () => import('../lab/lab.js?v=99148')) {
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
  const compareStatus = document.createElement('p');
  compareStatus.setAttribute('role','status');
  comparison.append(label,compareRoot,compareStatus);
  comparison.hidden=true;
  root.append(heading,note,status,comparison,models);
  anchor.after(root);
  let busy=false,loaded=false,compared=false,compareBusy=false,error=false,compareError=false;
  const refresh=()=>{
    heading.textContent=phrase('Optional AI experiments','Yapay zekâ denemeleri');
    note.textContent=phrase(
      'Optional local tools. Nothing reads your journal automatically. Models may download only when you run a tool.',
      'İsteğe bağlı araçlar. Günlüğün otomatik okunmaz. Bir denemeyi başlatırsan model indirilebilir.');
    label.textContent=phrase('Compare screenshot readers','Grafik okuyucularını karşılaştır');
    status.textContent=busy ? phrase('Opening tools…','Araçlar açılıyor…') : error ?
      phrase('Could not open the tools. Close and open this section to retry.',
        'Denemeler açılamadı. Tekrar denemek için bu bölümü kapatıp aç.') : '';
    compareStatus.textContent=compareBusy ? phrase('Opening comparison…','Karşılaştırma açılıyor…') : compareError ?
      phrase('Could not open the comparison. Close and reopen it to retry.',
        'Karşılaştırma açılamadı. Tekrar denemek için kapatıp aç.') : '';
  };
  root.addEventListener('toggle',async()=>{
    if(!root.open || loaded || busy) return;
    busy=true;
    error=false;
    refresh();
    try {
      const m=await load();
      // Stage nodes offscreen so a failed initializer cannot leave duplicate
      // or half-mounted controls behind when the disclosure is retried.
      const staged = document.createElement('div');
      await m.mountExperiments(staged,{embedded:true});
      models.append(...staged.children);
      comparison.hidden=false;
      comparison.addEventListener('toggle',async()=>{
        if(!comparison.open||compared||compareBusy) return;
        compareBusy=true;
        compareError=false;
        refresh();
        try {
          const trial=document.createElement('div');
          const pending=m.mountComparison(trial);
          if (pending?.then) await pending;
          compareRoot.append(...trial.children);
          compared=true;
        }catch{
          compareError=true;
        }finally{compareBusy=false;refresh();}
      });
      loaded=true;
    }catch{
      error=true;
    }finally{busy=false;refresh();}
  });
  refresh();
  return refresh;
}
