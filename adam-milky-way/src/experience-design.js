// Presentation only. Does not move existing controls, change routes, or read private data.
const panelCopy=Object.freeze({
  'analysis-panel':['Uses the latest verified closed candles.','Son doğrulanmış kapanmış mumları kullanır.'],
  'pair-compare':['Uses candles from the same time window.','Aynı zaman aralığındaki mumları karşılaştırır.'],
  'imports':['Check the symbol, interval and source before importing.','İçe aktarmadan önce sembolü, periyodu ve kaynağı doğrula.'],
  'chart-settings':null,
  validation:['Tests both rules on the same candles and costs.','İki kuralı aynı mumlar ve masraflarla test eder.'],
  lab:['Check the sample size and period before comparing results.','Sonuçları kıyaslamadan önce örneklemi ve dönemi kontrol et.'],
  history:['Records are grouped by symbol, interval and source.','Kayıtlar sembol, periyot ve kaynağa göre ayrılır.'],
  journal:null,
});
export function mountExperiencePanel(body){
  if(!body)return ()=>{};
  const note=body.ownerDocument.createElement('p');
  note.className='experience-panel-intro experience-panel-context';
  note.hidden=true;
  body.prepend(note);
  return (section,phrase=(en)=>en)=>{
    const copy=Object.hasOwn(panelCopy,section)?panelCopy[section]:null;
    note.hidden=!copy;
    if(!copy){note.textContent='';delete note.dataset.panel;return;}
    note.dataset.panel=section;
    const text=phrase(...copy);
    if(note.textContent!==text)note.textContent=text;
  };
}
export function mountExperienceAtlas(atlas){
  if(!atlas)return ()=>{};
  const doc=atlas.ownerDocument,caption=doc.createElement('div');
  const label=doc.createElement('span'), detail=doc.createElement('small');
  caption.className='experience-atlas-key';
  caption.append(label,detail);
  atlas.append(caption);
  return (phrase=(en)=>en)=>{
    label.textContent=phrase('ADAM / SKY ATLAS','ADAM / GÖKYÜZÜ ATLASI');
    detail.textContent=phrase('Live illustration · not to scale','Canlı canlandırma · ölçekli değil');
  };
}
