// Only mounted from the existing Tools surface. No automatic restores.
import {createDrawingPresetStore} from './chart-drawing-presets.js?v=99663';
export function mountSavedDrawingsPanel({doc,phrase,storage,getChart,apply,returnToChart}){
  const make=tag=>doc.createElement(tag);
  const store=createDrawingPresetStore(storage),dialog=make('dialog');
  dialog.className='mw-saved-drawings';dialog.id='mw-saved-drawings';
  const header=make('header'),title=make('h2'),close=make('button'),context=make('p');
  title.id='mw-saved-drawings-title';dialog.setAttribute('aria-labelledby',title.id);
  title.tabIndex=-1;close.type='button';header.append(title,close);
  const form=make('form'),name=make('input'),save=make('button'),label=make('label'),caption=make('span');
  name.type='text';name.maxLength=48;name.required=true;name.autocomplete='off';save.type='submit';
  label.append(caption,name);form.append(label,save);
  const list=make('ul'),feedback=make('p');
  feedback.setAttribute('role','status');feedback.className='mw-saved-drawings-feedback';
  dialog.append(header,context,form,list,feedback);doc.body.append(dialog);
  // The owner is transient; saved sets still belong to a market and timeframe.
  let bound=null,owner=null,trigger=null,focusChartOnClose=false;
  const matches=chart=>Boolean(bound&&chart?.scope===bound&&chart.owner===owner);
  function execute(action,expectedScope=null){
    const now=getChart();
    if(!now?.scope||expectedScope!==null&&now.scope!==expectedScope)return {kind:'scope'};
    if(action.kind==='list')return store.list(now.scope);
    if(action.kind==='save')return store.save(now.scope,action.name,now.items);
    if(action.kind==='inspect-anchors')return store.anchorStatus(now.scope,action.name,now.times);
    if(action.kind!=='restore'&&action.kind!=='check-restore')return {kind:'invalid'};
    const result=store.restore(now.scope,action.name,now.times,now.items);
    if(action.kind==='check-restore')return result.kind==='restore'?{kind:'check-ready',added:result.added}:result;
    if(result.kind!=='restore'||!result.added)return result;
    return apply(now.scope,result.objects)?result:{kind:'scope'};
  }
  function update({keepStatus=false}={}){
    const chart=getChart(),exact=matches(chart);
    title.textContent=phrase('Saved drawings','Kayıtlı Çizimler');
    close.textContent=phrase('Close','Kapat');
    caption.textContent=phrase('Drawing set name','Çizim setinin adı');
    name.placeholder=phrase('Example: ICT lines','Örnek: ICT çizgi');
    save.textContent=phrase('Save current drawings','Çizimleri kaydet');
    context.textContent=exact?chart.label:bound?phrase('The chart changed. Reopen Saved drawings.',
      'Grafik değişti. Kayıtlı Çizimler penceresini yeniden aç.'):phrase('Open a candle chart to save and load its drawings.','Çizimlerini kaydetmek ve açmak için mum grafiğine geç.');
    save.disabled=!exact||!chart.items.length||!name.value.trim();
    name.disabled=!exact;
    if(!keepStatus)feedback.textContent='';
    const {sets,kind}=store.list(exact?bound:null);
    if(kind!=='ok')feedback.textContent=phrase('Saved drawings are unavailable in this browser.','Bu tarayıcıda kayıtlı çizimler okunamadı.');
    list.replaceChildren(...sets.map(set=>{
      const row=make('li'),load=make('button'),label=make('span'),count=make('small');
      load.type='button';label.textContent=set.name;
      count.textContent=String(set.objects.length)+' '+phrase('objects','nesne');
      load.append(label,count);row.append(load);
      load.addEventListener('click',()=>{
        if(!dialog.open||!list.contains(load))return;
        if(!matches(getChart())){update();return;}
        const result=execute({kind:'restore',name:set.name},bound);
        if(result.kind==='restore'){
          focusChartOnClose=true;dialog.close();return;
        }
        feedback.textContent=result.kind==='history'?phrase('The candles for these drawings are not loaded.','Çizimin bağlı olduğu mumlar yüklü değil.'):
          result.kind==='full'?phrase('This chart has reached its drawing limit.','Grafikteki çizim sınırına ulaşıldı.'):
          phrase('The chart changed; drawings were not loaded.','Grafik değişti; çizimler yüklenmedi.');
      });
      return row;
    }));
    list.hidden=!sets.length;
    if(!sets.length&&kind==='ok'&&exact&&!keepStatus)feedback.textContent=phrase('No drawing set saved for this chart.','Bu grafik için kayıtlı çizim yok.');
  }
  function open(button){
    if(!dialog.open){
      const chart=getChart();
      trigger=button;bound=chart?.scope??null;owner=chart?.owner;focusChartOnClose=false;name.value='';
      update();dialog.showModal();title.focus({preventScroll:true});
    }
  }
  name.addEventListener('input',()=>{
    if(!dialog.open)return;
    const chart=getChart();
    if(!matches(chart)){update();return;}
    save.disabled=!chart.items.length||!name.value.trim();
  });
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{
    // close is queued. A newer dialog may already own the field and chart.
    if(dialog.open)return;
    const target=trigger,toChart=focusChartOnClose;
    trigger=null;bound=null;owner=null;focusChartOnClose=false;
    if(toChart)returnToChart();else target?.focus({preventScroll:true});
  });
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!dialog.open)return;
    if(!matches(getChart())){update();return;}
    const result=execute({kind:'save',name:name.value},bound);
    if(result.kind==='saved'){name.value='';update({keepStatus:true});}
    feedback.textContent=({
      saved:phrase('Drawings saved in this browser.','Çizimler bu tarayıcıya kaydedildi.'),
      duplicate:phrase('A set already uses this name. Choose another name.','Bu ad zaten kullanılıyor. Başka bir ad yaz.'),
      full:phrase('Your saved drawing limit is full.','Kayıtlı çizim sınırına ulaşıldı.'),
      unavailable:phrase('This browser could not save the drawings.','Tarayıcı çizimleri kaydedemedi.')
    })[result.kind]??phrase('Draw at least one object and enter a name.','Bir çizim yap ve sete ad ver.');
  });
  return {open,execute,refresh:()=>{if(dialog.open&&!matches(getChart()))update();}};
}
