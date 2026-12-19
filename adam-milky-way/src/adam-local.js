// Reversible workspace controls only. Analysis, alert and plan requests use the original form.
export const tools=Object.freeze({
  candles:['Candlesticks','Mum grafiği'],hollow:['Hollow candles','Boş mumlar'],line:['Line chart','Çizgi grafik'],
  heikin:['Heikin Ashi','Heikin Ashi'],area:['Area chart','Alan grafiği'],ohlc:['OHLC bars','OHLC çubukları'],
  markers:['Line with markers','İşaretli çizgi'],stepped:['Step line','Basamaklı çizgi'],
  baseline:['Baseline','Taban çizgisi'],columns:['Price columns','Fiyat sütunları'],
  calendar:['Economic calendar opened.','Ekonomik takvimi açtım.'],
  'data-window':['Data window opened.','Veri penceresini açtım.'],
  objects:['Object tree opened.','Nesne ağacını açtım.'],
  tables:['Tables opened.','Tabloları açtım.'],
  'chart-settings':['Chart settings opened.','Grafik ayarlarını açtım.'],
  'indicator-catalog':['Indicator list opened.','İndikatör listesini açtım.'],
  tracked:['Tracked scenarios opened.','Takipteki senaryoları açtım.'],
  closer:['Zoom in','Yakınlaştır'],wider:['Zoom out','Uzaklaştır'],latest:['Latest candles','Son mumlara dön'],
  reset:['Reset chart view','Grafik görünümünü sıfırla'],history:['Archive','Arşiv'],journal:['Journal','Günlük'],
  validation:['Workshop','Atölye'],compare:['Compare symbols','Sembol karşılaştırma'],alerts:['Alerts panel','Alarm paneli'],
  watch:['Watchlist','İzleme listesi'],reports:['Reports','Raporlar'],symbol:['Find symbol','Sembol ara'],
  indicators:['Indicator favorites','İndikatör favorileri'],analysis:['Chart analysis panel','Grafik analizi paneli'],
  study:['ICT and SMC structure','ICT ve SMC çiz'],trend:['Trend analysis','Yönü incele'],
  pressure:['Buyers vs sellers','Alıcı ve satıcı baskısı'],higher:['Higher timeframe analysis','Üst zaman dilimi'],
  levels:['Entry, target and stop analysis','Giriş, TP / SL'],gap:['Locate fair value gap','FVG göster'],
  breaks:['Locate structure break','Kırılımı göster'],rsi:['RSI reading','RSI kaç'],sma:['Moving averages','SMA 20 kaç'],
  stats:['Chart data','Grafik verisi'],help:['Show capabilities','Yardım']
});
export const queries=new Set(['study','trend','pressure','higher','levels','gap','breaks','sma','rsi','stats','help']);
const normalize=t=>String(t).toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const types={heikin:'heikin (?:ashi|asi)',hollow:'bos mum(?:lar)?',candles:'mum(?:lar)?|candlestick(?:s)?',line:'cizgi|line',area:'alan|area',ohlc:'ohlc(?: cubuk)?|cubuk(?:lara|lar)?',markers:'isaretli cizgi|line with markers',
  stepped:'basamakli cizgi|step line',baseline:'(?:baz|taban) cizgisi|baseline',columns:'(?:fiyat )?sutun(?:lara|larina|lari|lar)?|price columns'};
const panels={journal:'gunluk|gunlug|islem gunlugu|journal',history:'arsiv|gecmis|archive',validation:'atolye|gecmis test ayarlari|workshop',
  compare:'(?:sembol|parite) karsilastirma|karsilastir|compare',analysis:'(?:grafik )?analiz',reports:'raporlar|rapor|reports',
  watch:'(?:izleme|takip) listesi|watchlist',alerts:'alarm(?:lar)?|uyari(?:lar)?|alerts',symbol:'sembol arama|sembol secimi|symbol search',
  calendar:'(?:ekonomik )?takvim(?:i)?|economic calendar','data-window':'veri penceresi(?:ni)?|data window',
  objects:'nesne agaci(?:ni)?|object tree',tables:'tablolar(?:i)?|tables','chart-settings':'grafik ayarlari(?:ni)?|chart settings',
  'indicator-catalog':'indikatorler(?:i)?|indikator listesi(?:ni)?|gosterge listesi(?:ni)?|indicator catalog',
  tracked:'takiptekiler(?:i)?|takipteki senaryolar(?:i)?|tracked scenarios',
  indicators:'indikator favorileri|favori indikatorler|indicator favorites'};
const appearanceControls=[
  ['horizontalGrid','yatay (?:izgara(?:yi| cizgileri(?:ni)?)|grid)|horizontal grid'],
  ['verticalGrid','dikey (?:izgara(?:yi| cizgileri(?:ni)?)|grid)|vertical grid'],
  ['watermark','(?:grafik )?filigran(?:i)?|watermark'],
  ['ohlc','ohlc(?: degerleri(?:ni)?)?|ohlc values'],
  ['candleChange','mum degisim(?:i|ini| degerleri(?:ni)?)|candle change'],
  ['smaLegend','sma (?:etiketi(?:ni)?|durum satiri(?:ni)?)|sma legend'],
  ['priceLine','(?:son )?fiyat cizgisi(?:ni)?|price line'],
  ['priceLabel','(?:son )?fiyat etiketi(?:ni)?|price label']
];
const zones={utc:'UTC',istanbul:'Europe/Istanbul',londra:'Europe/London',london:'Europe/London','new york':'America/New_York'};
function explicitTool(text){
  const size=/^(?:(?:fiyat )?eksen(?:in(?:in)?)? (?:yazi|metin) boyutu(?:nu)? (\d{1,2})(?: (?:px|piksel))? (?:yap|ayarla|olsun)|(?:set )?axis text size (?:to )?(\d{1,2})(?: px)?)$/.exec(text);
  if(size){
    const value=Number(size[1]??size[2]);
    return value>=9&&value<=15?{id:'appearance',key:'axisLabelSize',value}:null;
  }
  if(/^(?:grafik )?gorunum tercihlerini sifirla$|^reset visual preferences$/.test(text))return {id:'appearance-reset-preview'};
  if(/^(?:grafik )?gorunum tercihlerini sifirlamayi onayla$|^confirm visual preferences reset$/.test(text))return {id:'appearance-reset-confirm'};
  const zone=/^(?:grafik )?saat dilimini (utc|istanbul|londra|london|new york)(?: a| e| ya| ye)? (?:yap|al|cevir|ayarla)$/.exec(text);
  if(zone)return {id:'appearance',key:'zone',value:zones[zone[1]]};
  for(const [key,pattern] of appearanceControls){
    const match=new RegExp('^(?:grafigin |grafikte )?(?:'+pattern+') (ac|goster|kapat|gizle)$').exec(text);
    if(match)return {id:'appearance',key,value:['ac','goster'].includes(match[1])};
  }
  const both=/^(?:grafikte )?izgarayi? (ac|goster|kapat|gizle)$/.exec(text);
  if(both)return {id:'appearance-grid',value:['ac','goster'].includes(both[1])};
  if(/^(?:fiyat olcegini|fiyat eksenini) sifirla$/.test(text))return {id:'scale-reset'};
  if(/^(?:(?:bu|acik|aktif|mevcut) )?(?:sembolu|pariteyi|grafigi) izleme listesine ekle$/.test(text))return {id:'pin-current',value:true};
  if(/^(?:(?:bu|acik|aktif|mevcut) )?(?:sembolu|pariteyi|grafigi) izleme listesinden (?:cikar|kaldir)$/.test(text))return {id:'pin-current',value:false};
  if(/^(?:mum tekrari(?:ni)?|replay) (?:ac|goster)$/.test(text))return {id:'replay',op:'open'};
  if(/^(?:mum tekrarini|replay) (?:baslat|oynat|devam ettir)$/.test(text))return {id:'replay',op:'play'};
  if(/^(?:mum tekrarini|replay) (?:duraklat|durdur)$/.test(text))return {id:'replay',op:'pause'};
  if(/^(?:mum tekrarinda|tekrarda) (?:bir )?mum (ileri|geri)(?: git| al)?$/.test(text))return {id:'replay',op:text.endsWith('ileri')||/ ileri /.test(text)?'forward':'back'};
  if(/^(?:mum tekrarini (?:kapat|bitir)|(?:canli grafige|canliya) don)$/.test(text))return {id:'replay',op:'live'};
  return null;
}
const appearanceColors=[
  ['gridColor',/(?:izgara (?:rengi|rengini)|grid colou?r)/],
  ['axisText',/(?:(?:fiyat )?eksen(?:in)? (?:yazi|metin) (?:rengi|rengini)|axis text colou?r)/],
  ['axisBackground',/(?:(?:fiyat )?eksen(?:in)? arka plan(?:i|ini)(?: (?:rengi|rengini))?|axis background colou?r)/]
];
function readWorkspaceColor(input){
  // Keep the explicit hex prefix; ordinary command normalization drops it.
  const text=String(input).toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
    .trim().replace(/[?.!]+$/,'').replace(/\s+/g,' ')
    .replace(/^(?:(?:adam|lutfen|please|grafikte|grafigin) )+/,'');
  for(const [key,pattern] of appearanceColors){
    const match=new RegExp('^(?:set )?'+pattern.source+' (?:to )?(#[0-9a-f]{6})(?: (?:yap|ayarla|olsun))?$').exec(text);
    if(match&&(/^(?:set )/.test(text)||/ (?:yap|ayarla|olsun)$/.test(text)))
      return {id:'appearance',key,value:match[1]};
  }
  return null;
}
export function readWorkspaceAction(input){
  const color=readWorkspaceColor(input);if(color)return color;
  if(/(?:^|[\s:])[-−+]\s*\d|\d[.,]\d/.test(String(input))&&/eksen|axis/i.test(String(input)))return null;
  const text=normalize(input).replace(/^(?:(?:adam|bana|lutfen|please|simdi|biraz|su|bu|bir) )+/,'')
    .replace(/ (ac|goster|kapat|ciz|gizle|ekle|kaldir|baslat|durdur|yap|cevir)(?:ar|er|r|ir|ur) (?:misin|musun)$/,' $1')
    .replace(/ (?:misin|musun|lutfen|please)$/,'');
  const explicit=explicitTool(text);if(explicit)return explicit;
  if(/\b(?:emir|pozisyon|ekle|kur|olustur|sil|acma|istemiyorum|degil|nasil|neden|ne|yapma|kapat|cancel|dont|not|buy|sell)\b/.test(text))return null;
  if(/^(?:sembol ara|parite ara|sembol sec|search symbol)$/.test(text))return {id:'symbol'};
  if(/^(?:son mum(?:lar)?a (?:don|git|gel)|en sona (?:don|git)|latest candles)$/.test(text))return {id:'latest'};
  if(/^(?:grafik|grafigi|gorunumu|grafik gorunumunu) (?:sifirla|varsayilana don)$|^reset chart$/.test(text))return {id:'reset'};
  if(/^(?:(?:grafigi|grafikte|mumlari) )?(?:biraz |daha )?(?:yakinlastir|buyut|zoom in)$/.test(text))return {id:'closer'};
  if(/^(?:(?:grafigi|grafikte|mumlari) )?(?:biraz |daha )?(?:uzaklastir|kucult|zoom out)$/.test(text))return {id:'wider'};
  const count=/^(?:grafikte )?(?:son )?(\d{1,4}) mum(?:u|luk)? (?:goster|ac|yap)$/.exec(text);
  if(count&&+count[1]>=10)return {id:'count',count:+count[1]};
  const interval=/^(?:grafigi |zaman dilimini )?(?:(\d+) (?:dk|min|dakika|dakikalik|dakikaya|dakikaliga|saat|saatlik|saate|saatlige)|([hm])(\d+)|(\d+)([mh]))(?: grafik| grafigi)? (?:gec|ac|al|yap|goster|cevir)$/.exec(text);
  if(interval)return {id:'period',interval:String(Number(interval[1]||interval[3]||interval[4])*(/saat/.test(text)||[interval[2],interval[5]].includes('h')?60:1))};
  for(const [id,type] of Object.entries(types)){
    if(new RegExp('^(?:grafigi |grafik turunu |switch to |show )?(?:'+type+')(?:(?:ya|ye|na|ne))?(?: grafik| grafige| grafigi| grafigine| grafigini| chart| gorunumu| gorunumune| ye| e)?(?: ac| yap| goster| gec| degistir| cevir| al| kullan| acar| yapar| gosterir)?$').test(text)&&
      /grafik|grafig|chart| ac| kullan| yap| gec| cevir| al$|show |switch |goster|heikin|ohlc/.test(text))return {id};
  }
  for(const [id,name] of Object.entries(panels)){
    if(new RegExp('^(?:open |show )?(?:'+name+')(?:i|u|a|e|nu|ni|ne|na|umu|imi|mu|mi|im|m|um|yi|yu)?(?: paneli(?:ni)?| ekranini| sayfasini| panel)?(?: ac| acar| git| goster| gosterir| getir| gec)?$').test(text)&&
      /^(?:open|show) | (?:ac|acar|git|goster|gosterir|getir|gec)$/.test(text))return {id};
  }
  return null;
}

export function mountLocalAdam({doc,form,phrase}){
  const pick=doc.createElement('button'),status=doc.createElement('span');
  pick.type='button';pick.className='adam-model-picker';
  status.className='adam-model-note';status.setAttribute('role','status');status.hidden=true;
  const view=doc.defaultView;
  let mode='off',worker=null,turn=0,pending=null,timer=null,prompting=false;
  function display(note=''){
    pick.textContent=mode==='ready'?'Qwen3 ▾':mode==='loading'?phrase('Cancel','Vazgeç'):phrase('Local ▾','Yerel ▾');
    pick.setAttribute('aria-pressed',String(mode==='ready'));
    pick.title=mode==='ready'?phrase('Disable on-device model','Cihaz modelini kapat'):phrase('On-device model options','Cihaz modeli seçenekleri');
    status.textContent=note;status.hidden=!note;
  }
  function disconnect(note=''){
    view.clearTimeout(timer);worker?.terminate();worker=null;mode='off';
    const resolve=pending;pending=null;turn++;display(note);resolve?.(null);
  }
  const fail=()=>disconnect(phrase('Model unavailable. Local controls still work.','Model açılamadı. Yerel araçlar çalışıyor.'));
  function load(){
    if(!view.navigator.gpu||!view.Worker){fail();return;}
    mode='loading';display(phrase('Downloading Qwen3…','Qwen3 indiriliyor…'));
    try{
      const engine=worker=new view.Worker(new URL('./adam-device-worker.js?v=99559',import.meta.url),{type:'module'});
      timer=view.setTimeout(fail,600000);
      engine.onerror=()=>{if(worker===engine)fail();};
      engine.onmessage=({data})=>{
        if(worker!==engine)return;
        if(data.kind==='load')display('Qwen3 · %'+data.percent);
        if(data.kind==='ready'){view.clearTimeout(timer);mode='ready';display();}
        if(data.kind==='failed')fail();
        if(data.kind==='choice'&&pending&&data.turn===turn){
          view.clearTimeout(timer);const resolve=pending;pending=null;
          resolve(Object.hasOwn(tools,data.id)?data.id:null);
        }
      };
      engine.postMessage({kind:'load'});
    }catch{fail();}
  }
  const menu=doc.createElement('div'),builtin=doc.createElement('button'),qwen=doc.createElement('button'),note=doc.createElement('small');
  menu.className='adam-model-options';menu.hidden=true;
  builtin.type=qwen.type='button';menu.id='adam-model-options';
  menu.setAttribute('role','group');pick.setAttribute('aria-controls',menu.id);pick.setAttribute('aria-expanded','false');
  function toggle(open){
    prompting=open;menu.hidden=!open;pick.setAttribute('aria-expanded',String(open));
    if(!open)return;
    menu.setAttribute('aria-label',phrase('On-device model','Cihaz modeli'));
    builtin.textContent=phrase('ADAM · Local tools','ADAM · Yerel araçlar');
    qwen.textContent=mode==='ready'?'Qwen3 · 0.6B':phrase('Download Qwen3 · 0.6B','Qwen3 indir · 0.6B');
    builtin.setAttribute('aria-pressed',String(mode!=='ready'));qwen.setAttribute('aria-pressed',String(mode==='ready'));
    note.textContent=mode==='ready'?phrase('On-device tool matching','Cihazda araç eşleştirme'):
      phrase('Optional · ~570 MB + runtime from Hugging Face and jsDelivr. Requires WebGPU. Matches messages to chart tools locally.',
        'İsteğe bağlı · Hugging Face ve jsDelivr üzerinden yaklaşık 570 MB + çalışma dosyaları. WebGPU ile mesajı cihazında bir grafik aracıyla eşleştirir.');
  }
  menu.append(builtin,qwen,note);form.append(menu);
  pick.addEventListener('click',()=>{if(mode==='loading'){disconnect();return;}toggle(!prompting);});
  builtin.addEventListener('click',()=>{toggle(false);disconnect();pick.focus();});
  qwen.addEventListener('click',()=>{toggle(false);if(mode==='off')load();pick.focus();});
  form.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&prompting){e.preventDefault();e.stopPropagation();toggle(false);pick.focus();}
    else if(e.target===pick&&e.key==='ArrowDown'&&mode!=='loading'){e.preventDefault();toggle(true);builtin.focus();}
  });
  doc.addEventListener('pointerdown',e=>{if(prompting&&e.target!==pick&&!menu.contains(e.target))toggle(false);});
  form.addEventListener('focusout',e=>{if(prompting&&e.relatedTarget!==pick&&!menu.contains(e.relatedTarget))toggle(false);});
  form.before(status);form.querySelector('.adam-plus')?.after(pick);
  if(!pick.parentNode)form.append(pick);pick.after(menu);
  display();
  return {refresh:()=>{if(!prompting&&status.hidden)display();},enabled:()=>mode==='ready',
    cancel:()=>{if(pending)disconnect();},
    match:message=>new Promise(resolve=>{
      if(mode!=='ready'||pending){resolve(null);return;}
      pending=resolve;
      timer=view.setTimeout(fail,35000);
      worker.postMessage({kind:'classify',turn:++turn,message,options:Object.entries(tools).map(([id,labels])=>id+' = '+labels.join(' / ')).join('\n')});
    })};
}
