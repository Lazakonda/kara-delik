import {filterAdamLocalReports} from './adam-report-filter.js?v=99498';
import {downloadAdamStatReport} from './adam-report-csv.js?v=100059';
// Local UI only. All storage writes are initiated by clicked controls.
export function mountAdamLocalReportPanel({document:doc,store,phrase,formatTime}){
  const el=tag=>doc.createElement(tag);
  const root=el('details'),title=el('summary'),hint=el('p'),list=el('ul'),status=el('p');
  root.className='adam-local-report-panel';status.setAttribute('role','status');
  const filters=el('div'),searchLabel=el('label'),searchText=el('span'),search=el('input');
  const typeLabel=el('label'),typeText=el('span'),type=el('select'),reset=el('button');
  filters.className='adam-report-filters';search.type='search';search.maxLength=64;reset.type='button';
  searchText.id='adam-report-search-label';typeText.id='adam-report-type-label';
  search.setAttribute('aria-labelledby',searchText.id);type.setAttribute('aria-labelledby',typeText.id);
  const all=el('option'),countsOption=el('option'),streakOption=el('option');
  all.value='all';countsOption.value='counts';streakOption.value='streak';type.append(all,countsOption,streakOption);
  searchLabel.append(searchText,search);typeLabel.append(typeText,type);filters.append(searchLabel,typeLabel,reset);
  root.append(title,filters,hint,list,status);
  let pending=null,drawn=null;
  const set=(node,text)=>{if(node.textContent!==text)node.textContent=text;};
  function staleSelection(){
    pending=null;
    set(status,phrase('This report changed or was removed. Check the updated list.',
      'Rapor değişti veya kaldırıldı. Güncel listeyi kontrol et.'));
    refresh();title.focus({preventScroll:true});
  }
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
    set(searchText,phrase('Search reports (symbol or source)','Rapor ara (sembol veya kaynak)'));
    set(typeText,phrase('Report type','Rapor türü'));
    set(all,phrase('All','Tümü'));set(countsOption,labels.count);set(streakOption,labels.streak);
    set(reset,phrase('Clear filters','Filtreleri temizle'));
    const filtering=search.value.trim()||type.value!=='all';
    filters.hidden=result.kind!=='ready'||!result.rows.length&&!filtering;
    reset.disabled=!filtering;
    const shown=filterAdamLocalReports(result.rows,{search:search.value,kind:type.value});
    if(!shown.some(row=>row.id===pending))pending=null;
    const reportHint=result.kind!=='ready'?phrase('Local storage unavailable','Yerel depolama kullanılamıyor'):
      !result.rows.length?phrase('No statistic report saved yet','Henüz istatistik raporu kaydedilmedi'):
      !shown.length?phrase('No reports match these filters.','Bu filtrelere uyan rapor yok.'):
        shown.length+' / '+result.rows.length+phrase(' reports · historical samples, not live data.',
          ' rapor · geçmiş ölçümler, canlı veri değil.');
    set(hint,reportHint+(result.clockMismatch?phrase(
      ' Some saved timestamps are ahead of this device’s clock.',
      ' Bazı kayıt saatleri cihazın şu anki saatinden ileride.'):''));
    const key=JSON.stringify([shown,labels,pending]);
    if(key===drawn)return;
    drawn=key;
    list.replaceChildren(...shown.map((row,index)=>{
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
        if(outcome==='missing')return staleSelection();
        pending=null;
        set(status,outcome==='removed'?phrase('Report removed','Rapor kaldırıldı'):
          phrase('Report could not be removed','Rapor kaldırılamadı'));
        refresh();(list.children[Math.min(index,list.children.length-1)]?.querySelector('[data-remove-report]')??title).focus({preventScroll:true});
      });
      const download=el('button');
      download.type='button';download.textContent=labels.download;
      download.setAttribute('aria-label',labels.download+': '+context+' · '+formatTime(row.lastClose));
      download.addEventListener('click',()=>{
        const latest=store.list(),selected=latest.rows.find(item=>item.id===row.id);
        if(!selected&&latest.kind==='ready')return staleSelection();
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
  function changeFilter(){pending=null;set(status,'');refresh();}
  search.addEventListener('input',changeFilter);type.addEventListener('change',changeFilter);
  reset.addEventListener('click',()=>{search.value='';type.value='all';changeFilter();search.focus({preventScroll:true});});
  root.addEventListener('toggle',()=>{if(!root.open)pending=null;refresh();});
  refresh();
  function open(){
    root.open=true;refresh();title.focus({preventScroll:true});
    title.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  return {element:root,refresh,open};
}
