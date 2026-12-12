// Presentation only. Does not move existing controls, change routes, or read private data.
const panelCopy={
  'analysis-panel':[['01 / CHART','01 / GRAFİK'],['Read the market','Piyasayı oku'],
    ['Source, closed candles and entry reasoning stay together.','Veri kaynağı, kapanmış mumlar ve giriş gerekçesi bir arada.']],
  'pair-compare':[['01 / CHART','01 / GRAFİK'],['Compare two markets','İki piyasayı karşılaştır'],
    ['Read aligned candles before comparing a move.','Bir hareketi karşılaştırmadan önce aynı zamana hizalanan mumlara bak.']],
  'imports':[['03 / ARCHIVE','03 / ARŞİV'],['Check a data file before importing','Veri dosyasını içe aktarmadan önce kontrol et'],
    ['Confirm the symbol, timeframe and source in the preview.','Önizlemede sembolü, zaman dilimini ve kaynağı doğrula.']],
  'chart-settings':[['01 / CHART','01 / GRAFİK'],['Set up your chart','Grafiğini düzenle'],
    ['Change the view without altering the source candles.','Kaynak mumları değiştirmeden görünümü ayarla.']],
  'validation':[['02 / WORKSHOP','02 / ATÖLYE'],['Compare rules on the same candles','Aynı mumlarda kuralları karşılaştır'],
    ['Pick the scenario and costs, then read the comparable results.','Senaryoyu ve masrafı seç, sonra karşılaştırılabilir sonuçları oku.']],
  'lab':[['02 / WORKSHOP','02 / ATÖLYE'],['Explore the test evidence','Testin dayanağını incele'],
    ['Sample and period are shown with the result, not hidden behind a single score.','Örneklem ve dönem sonuçla birlikte gösterilir.']],
  'history':[['03 / ARCHIVE','03 / ARŞİV'],['Keep your candle history together','Mum geçmişini bir arada tut'],
    ['Files are separated by market, timeframe and source.','Dosyalar piyasa, zaman dilimi ve kaynağa göre ayrılır.']],
  'journal':[['04 / JOURNAL','04 / GÜNLÜK'],['See the decision in context','Kararı bağlamıyla gör'],
    ['Notes, saved reasons and replay decisions stay separate.','Notlar, kayıtlı gerekçeler ve deneme kararları ayrı kalır.']],
};
export function mountExperiencePanel(body){
  if(!body)return ()=>{};
  const doc=body.ownerDocument, header=doc.createElement('section');
  const eyebrow=doc.createElement('small'),title=doc.createElement('h3'),summary=doc.createElement('p');
  header.className='experience-panel-intro';
  title.className='experience-panel-title';
  header.append(eyebrow,title,summary);
  header.hidden=true;
  body.prepend(header);
  return (section,phrase=(en)=>en)=>{
    const copy=Object.hasOwn(panelCopy,section)?panelCopy[section]:null;
    header.hidden=!copy;
    if(!copy)return;
    header.dataset.panel=section;
    for(const [index,node] of [eyebrow,title,summary].entries()){
      const text=phrase(...copy[index]);
      if(node.textContent!==text)node.textContent=text;
    }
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
