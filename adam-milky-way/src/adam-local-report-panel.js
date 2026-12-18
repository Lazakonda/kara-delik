import {downloadAdamStatReport} from './adam-report-csv.js?v=99497';
// Local UI only. All storage writes are initiated by clicked controls.
export function mountAdamLocalReportPanel({document:doc,store,phrase,formatTime}){
  const el=tag=>doc.createElement(tag);
  const root=el('details'),title=el('summary'),hint=el('p'),list=el('ul'),status=el('p');
  root.className='adam-local-report-panel';status.setAttribute('role','status');
  root.append(title,hint,list,status);
  let pending=null,drawn=null;
  const set=(node,text)=>{if(node.textContent!==text)node.textContent=text;};
  function refresh(){
    set(title,phrase('Statistic reports on this device','Bu cihazdaki istatistik raporları'));
    if(!root.open)return;
    const result=store.list();
    const labels={
      save:phrase('Saved on: ','Kaydedildiği saat: '),
      count:phrase('Candle count','Mum sayımı'),
      streak:phrase('Red-streak study','Kırmızı dizi ölçümü'),
      up:phrase('Up','Yükseliş'),down:phrase('Down','Düşüş'),flat:phrase('Flat','Yatay'),
      green:phrase('Next green: ','Sonraki yeşil: '),
      remove:phrase('Remove report','Raporu kaldır'),confirm:phrase('Confirm removal','Kaldırmayı onayla'),
      cancel:phrase('Cancel','Vazgeç'),download:phrase('Download CSV','CSV indir'),
    };
    if(!result.rows.some(row=>row.id===pending))pending=null;
    set(hint,result.kind!=='ready'?phrase('Local storage unavailable','Yerel depolama kullanılamıyor'):
      !result.rows.length?phrase('No statistic report saved yet','Henüz istatistik raporu kaydedilmedi'):
        phrase('Saved historical samples, not live data or forecasts.','Kayıtlı geçmiş ölçümler, canlı veri veya tahmin değil.'));
    const key=JSON.stringify([result.rows,labels,pending]);
    if(key===drawn)return;
    drawn=key;
    list.replaceChildren(...result.rows.map((row,index)=>{
      const item=el('li'),head=el('strong'),period=el('p'),counts=el('p'),stamp=el('small'),actions=el('div'),remove=el('button');
      const context=[row.symbol,row.interval+phrase('m',' dk'),row.source,row.kind==='counts'?labels.count:labels.streak].join(' · ');
      head.textContent=context;period.textContent=formatTime(row.firstOpen)+' – '+formatTime(row.lastClose);
      stamp.textContent=labels.save+formatTime(row.savedAt);
      counts.textContent=row.kind==='counts'?[
        labels.up+' '+row.up,labels.down+' '+row.down,labels.flat+' '+row.flat].join(' · ')+' ('+row.checked+' / '+row.limit+')':
        labels.green+row.green+' / '+row.resolved+' · '+phrase('Streak: ','Dizi: ')+row.length;
      remove.type='button';remove.dataset.removeReport='true';remove.textContent=pending===row.id?labels.confirm:labels.remove;
      remove.setAttribute('aria-label',remove.textContent+': '+context+' · '+formatTime(row.lastClose));
      remove.addEventListener('click',()=>{
        if(pending!==row.id){
          pending=row.id;set(status,'');refresh();
          list.children[index]?.querySelector('[data-remove-report]')?.focus({preventScroll:true});return;
        }
        const outcome=store.remove(row.id).kind;
        pending=null;
        set(status,outcome==='removed'?phrase('Report removed','Rapor kaldırıldı'):
          phrase('Report could not be removed','Rapor kaldırılamadı'));
        refresh();(list.children[Math.min(index,list.children.length-1)]?.querySelector('[data-remove-report]')??title).focus({preventScroll:true});
      });
      const download=el('button');
      download.type='button';download.textContent=labels.download;
      download.setAttribute('aria-label',labels.download+': '+context+' · '+formatTime(row.lastClose));
      download.addEventListener('click',()=>{
        const selected=store.list().rows.find(item=>item.id===row.id);
        const started=selected&&downloadAdamStatReport(doc,selected);
        set(status,started?phrase('CSV download started','CSV indirmesi başlatıldı'):
          phrase('CSV download did not start','CSV indirmesi başlatılamadı'));
      });
      actions.append(download,remove);
      if(pending===row.id){
        const cancel=el('button');cancel.type='button';cancel.textContent=labels.cancel;
        cancel.addEventListener('click',()=>{pending=null;refresh();list.children[index]?.querySelector('[data-remove-report]')?.focus({preventScroll:true});});
        actions.append(cancel);
      }
      item.append(head,period,counts,stamp,actions);return item;
    }));
  }
  root.addEventListener('toggle',()=>{if(!root.open)pending=null;refresh();});
  refresh();
  return {element:root,refresh};
}
