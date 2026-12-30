// Group only tools that have an implemented action.
export function mountAdamPlusMenu({document:doc,onCapture,getPreview,onRemove,available,phrase,getPlanMode,onPlanMode,getTeachMode,onTeachMode,onIndicatorFavorites,onArchiveCsv,onResearchPanel,onLocalReports,onChartMemory,imageUpload}){
 const make=tag=>doc.createElement(tag);
 const root=make('div'),trigger=make('button'),panel=make('div'),capture=make('button');
 const preview=make('figure'),image=make('img'),caption=make('figcaption'),remove=make('button'),status=make('p');
 root.className='adam-plus'; panel.className='adam-plus-popover';preview.className='adam-attachment';
 panel.id='adam-plus-popover'; panel.hidden=preview.hidden=true;
 trigger.type=capture.type=remove.type='button';
 trigger.textContent='+';
 trigger.setAttribute('aria-controls',panel.id);trigger.setAttribute('aria-expanded','false');
 status.setAttribute('role','status');image.alt='';
 const plan=getPlanMode&&onPlanMode?make('button'):null;
 if(plan){plan.type='button';plan.addEventListener('click',()=>{onPlanMode(!getPlanMode());refresh();});}
 const teach=getTeachMode&&onTeachMode?make('button'):null;
 if(teach){teach.type='button';teach.addEventListener('click',()=>{onTeachMode(!getTeachMode());refresh();});}
 const favorites=onIndicatorFavorites?make('button'):null;
 if(favorites){
   favorites.type='button';
   favorites.addEventListener('click',()=>{toggle(false);onIndicatorFavorites(trigger);});
 }
 const csv=onArchiveCsv?make('button'):null;
 if(csv){
   csv.type='button';
   csv.addEventListener('click',()=>{toggle(false);onArchiveCsv();});
 }
 const research=onResearchPanel?make('button'):null;
 if(research){
   research.type='button';
   research.addEventListener('click',()=>{toggle(false);onResearchPanel();});
 }
 const reports=onLocalReports?make('button'):null;
 if(reports){
   reports.type='button';
   reports.addEventListener('click',()=>{toggle(false);onLocalReports();});
 }
 const chartMemory=onChartMemory?make('button'):null;
 if(chartMemory){
   chartMemory.type='button';
   chartMemory.addEventListener('click',()=>{toggle(false);onChartMemory();});
 }
 const localImage=imageUpload?.load?make('button'):null;
 if(localImage){
   const picker=make('input');picker.type='file';picker.hidden=true;picker.accept=imageUpload.accept;
   localImage.type='button';root.append(picker);
   localImage.addEventListener('click',()=>{toggle(false,true);picker.click();});
   picker.addEventListener('change',()=>{
     const file=picker.files[0];picker.value='';
     if(file)imageUpload.load(file,message=>{status.textContent=message;});
   });
 }
 const groups=[];
 function addGroup(english,turkish,...controls){
   const actions=controls.filter(Boolean);
   if(!actions.length)return;
   const section=make('div'),heading=make('div');
   section.className='adam-plus-group';section.setAttribute('role','group');
   heading.className='adam-plus-heading';heading.setAttribute('aria-hidden','true');
   section.append(heading,...actions);panel.append(section);
   groups.push({section,heading,english,turkish,actions});
 }
 addGroup('Attachments and data','Ekler ve veri',capture,localImage,csv);
 addGroup('Chart','Grafik',favorites);
 addGroup('Modes','Modlar',plan,teach);
 addGroup('Workshop','Atölye',research);
 addGroup('Reports','Raporlar',reports);
 addGroup('Personal settings','Kişisel ayarlar',chartMemory);
 preview.append(image,caption,remove);status.className='adam-plus-status';root.append(trigger,panel,preview,status);
 let busy=false,operation=0,menuRevision=0;
 function toggle(open,restore=false){
   if(panel.hidden===open)menuRevision++;
   panel.hidden=!open;trigger.setAttribute('aria-expanded',String(open));
   if(open){
     panel.scrollTop=0;
     (groups.flatMap(group=>group.actions).find(action=>!action.disabled)??trigger).focus({preventScroll:true});
   }else if(restore)trigger.focus({preventScroll:true});
 }
 function refresh(){
   for(const {section,heading,english,turkish} of groups){
     const label=phrase(english,turkish);
     section.setAttribute('aria-label',label);heading.textContent=label;
   }
   trigger.setAttribute('aria-label',phrase('Attachments and tools','Ekler ve araçlar'));
   capture.textContent=phrase('Attach chart screenshot','Grafik ekran görüntüsü ekle');
   if(localImage){
     localImage.textContent=imageUpload.market?phrase('Open chart from image','Görselden grafiği aç'):phrase('Open chart image for local review','Grafik görselini yükle ve incele');
     localImage.title=imageUpload.market?phrase('Read symbol and interval on this device','Sembol ve süreyi bu cihazda oku'):phrase('Opens image review on this device','Görseli bu cihazda grafik incelemesinde açar');
   }
   if(plan){
     plan.textContent=phrase('Plan mode (FVG / breaks)','Plan modu (FVG / kırılım)');
     plan.setAttribute('aria-pressed',String(getPlanMode()));
   }
   if(teach){
     teach.textContent=phrase('Teaching mode','Öğret modu');
     teach.setAttribute('aria-pressed',String(getTeachMode()));
   }
   if(reports)reports.textContent=phrase('Statistic reports','İstatistik raporları');
   if(chartMemory)chartMemory.textContent=phrase('Chart memory','Grafik hafızası');
   if(research)research.textContent=phrase('Historical test settings','Geçmiş test ayarları');
   if(csv)csv.textContent=phrase('Import candle CSV','CSV mum verisi aktar');
   if(favorites)favorites.textContent=phrase('Indicator favorites','İndikatör favorileri');
   const eligible=available();
   capture.disabled=busy||!eligible;
   capture.title=eligible?'':phrase('Open an available candle chart first','Önce verisi hazır bir mum grafiği aç');
   remove.textContent=phrase('Remove','Kaldır');
   const item=getPreview();
   preview.hidden=!item;
   if(!item){image.removeAttribute('src');caption.textContent='';return;}
   if(image.getAttribute('src')!==item.url)image.src=item.url;
   const {symbol,interval,source,replay}=item.scope;
   caption.textContent=[symbol,interval+phrase('m',' dk'),source,...(replay?[phrase('Replay','Tekrar')]:[])].join(' · ');
 }
 trigger.addEventListener('click',()=>toggle(panel.hidden));
 root.addEventListener('keydown',event=>{
   if(event.key!=='Escape'||panel.hidden)return;
   event.preventDefault();event.stopPropagation();toggle(false,true);
 });
 doc.addEventListener('click',event=>{if(!panel.hidden&&!root.contains(event.target))toggle(false);});
 capture.addEventListener('click',async()=>{
   if(busy||!available())return;
   const revision=++operation,menuOwner=menuRevision;
   busy=true;status.textContent=phrase('Capturing the active chart…','Aktif grafik görüntüsü alınıyor…');refresh();
   let result;try{result=await onCapture();}catch{result={kind:'failed'};}
   if(revision!==operation)return;
   busy=false;refresh();
   // A delayed canvas result still belongs in the draft, but it does not
   // own a newly opened menu or the user's current editing focus.
   const ownsFocus=menuOwner===menuRevision&&!panel.hidden&&
     (doc.activeElement===capture||doc.activeElement===doc.body);
   if(result?.kind==='ready'&&getPreview()){
     status.textContent=phrase('Chart screenshot added to draft','Grafik görüntüsü taslağa eklendi');
     if(ownsFocus)toggle(false,true);
   }else{
     status.textContent=result?.kind==='obsolete'?phrase('Chart changed. Try again.','Grafik değişti. Tekrar dene.'):
       phrase('Chart screenshot unavailable','Grafik görüntüsü alınamadı');
     if(ownsFocus&&!capture.disabled)capture.focus({preventScroll:true});
   }
 });
 remove.addEventListener('click',()=>{
   operation++;busy=false;onRemove();refresh();
   status.textContent=phrase('Attachment removed','Ek kaldırıldı');
   trigger.focus({preventScroll:true});
 });
 refresh();
 return {element:root,refresh,close:()=>toggle(false),resetDraft:()=>{operation++;busy=false;status.textContent='';toggle(false);refresh();}};
}
