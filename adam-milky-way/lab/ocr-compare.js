import {ocrCancellation} from '../src/ocr-cancellation.js?v=99174';
import { readImageIdentity } from '../src/image-identity.js?v=99148';

const symbols = [{code:'XAUUSD',name:'XAU/USD'},{code:'BTCUSD',name:'BTC/USD'},{code:'EURUSD',name:'EUR/USD'}];
const timeframes = {1:'M1',5:'M5',60:'H1',240:'H4'};
export function compareHeader(heading, expected) {
  const result=readImageIdentity(heading,symbols);
  return {
    symbol:result?.instrument?.name || '',
    interval:result?.interval || '',
    symbolOK:result?.instrument?.name === expected.symbol,
    intervalOK:result?.interval === expected.interval,
    ambiguous:Boolean(result?.ambiguous),
  };
}

export async function timedReading(read, now=()=>performance.now()) {
  const start=now();
  try { return { ...await read(), seconds:Math.max(0,(now()-start)/1000) }; }
  catch(error) { return { error:error?.message || 'Tanımlanamayan hata', seconds:Math.max(0,(now()-start)/1000) }; }
}

const element=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text||''});
function makeTestChart() {
  const canvas=element('canvas');
  canvas.width=1100;canvas.height=720;
  const c=canvas.getContext('2d');
  c.fillStyle='#a0a0a0';c.fillRect(0,0,canvas.width,canvas.height);
  c.fillStyle='#222';c.fillRect(986,0,2,canvas.height);
  c.fillStyle='#fff';c.font='26px Arial';
  c.fillText('XAUUSDm, H1',24,36);c.font='22px Arial';c.fillText('Gold vs US Dollar',24,69);
  for(let n=0;n<11;n++)c.fillText((3880-n*10).toFixed(3),995,44+n*60);
  for(let i=0;i<42;i++){
    const x=22+i*21,y=210+Math.sin(i*.27)*81+i*2;
    c.fillStyle=i%2?'#15422d':'#161616';c.fillRect(x+3,y-12,2,58);c.fillRect(x,y,8,28);
  }
  return canvas;
}

async function chartForFile(file) {
  let url;
  if(file){
    if(file.size>5_000_000 || !/^image\/(png|jpeg|webp)$/.test(file.type))throw new Error('5 MB altı bir PNG, JPEG veya WebP seç.');
    url=URL.createObjectURL(file);
  }else url=makeTestChart().toDataURL('image/png');
  const image=new Image();
  image.src=url;
  try{
    await image.decode();
    if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth*image.naturalHeight>24_000_000)throw new Error('Görsel boyutu çok büyük.');
    return {image,dispose:()=>{if(file)URL.revokeObjectURL(url);}};
  }catch(error){if(file)URL.revokeObjectURL(url);throw error;}
}

function headerCrop(image,position) {
  const c=element('canvas');
  const x=Math.round(image.naturalWidth*.005), y=Math.round(image.naturalHeight*position);
  const w=Math.max(1,Math.round(image.naturalWidth*.58)), h=Math.max(1,Math.min(image.naturalHeight-y,Math.round(image.naturalHeight*.032)));
  c.width=Math.min(1024,w*2);c.height=Math.max(1,Math.round(c.width/w*h));
  c.getContext('2d').drawImage(image,x,y,w,h,0,0,c.width,c.height);
  return c;
}

function labelSelect(parent,title,opts){
  const label=element('label',title),select=element('select');
  opts.forEach(([value,name])=>select.append(Object.assign(element('option',name),{value})));
  label.append(select);parent.append(label);return select;
}

function withDeadline(run,milliseconds,errorMessage='TrOCR zaman sınırını aştı. İlk model indirmesi veya cihaz yavaş olabilir.') {
  let deadline;
  return Promise.race([
    Promise.resolve().then(run),new Promise((_,reject)=>{
      deadline=setTimeout(()=>reject(new Error(errorMessage)),milliseconds);
    }),
  ]).finally(()=>clearTimeout(deadline));
}

export function mountOcrComparison(parent,{readSpider,readTrOCR,deadlineMs=90000}) {
  if(!parent)return;
  const title=element('h2','Örümcek ve TrOCR karşılaştırması');
  const lead=element('p','Aynı ekran görüntüsünde sembolü, zaman dilimini ve süreyi karşılaştır. Örümcek tüm grafiği, TrOCR yalnız üstteki yazı satırını okur. Fiyat ölçeği TrOCR ile ölçülmez.');
  const fileLabel=element('label','Grafik görüntüsü (boşsa XAU/USD H1 örneği)');
  const file=Object.assign(element('input'),{type:'file',accept:'image/png,image/jpeg,image/webp'});fileLabel.append(file);
  const choices=element('div');choices.className='ocr-compare-choices';
  const symbol=labelSelect(choices,'Görseldeki gerçek sembol',symbols.map(x=>[x.name,x.name]));
  const interval=labelSelect(choices,'Görseldeki gerçek zaman dilimi',Object.entries(timeframes));interval.value='60';
  const position=labelSelect(choices,'TrOCR başlık konumu',[['0','En üstte (kırpılmış grafik)'],['0.135','Üst çubuğun altında (telefon)']]);
  const button=Object.assign(element('button','İki okuyucuyu karşılaştır'),{type:'button'});
  const status=element('p');status.setAttribute('role','status');
  const outputs=element('div');outputs.className='ocr-compare-results';
  parent.append(title,lead,fileLabel,choices,button,status,outputs);
  function show(engine,result,expected) {
    const card=element('div');const head=element('strong',engine);
    const duration=result.seconds.toLocaleString('tr-TR',{maximumFractionDigits:1})+' sn';
    card.append(head,element('p',duration));
    if(result.error)card.append(element('p','Sonuç alınamadı: '+result.error));
    else{
      const score=compareHeader(result.heading,expected);
      card.append(element('p','Sembol: '+(score.symbol||'okunmadı')+' · '+(score.symbolOK?'doğru':'eşleşmedi')),
        element('p','Aralık: '+(timeframes[score.interval]||'okunmadı')+' · '+(score.intervalOK?'doğru':'eşleşmedi')));
      if(score.ambiguous)card.append(element('p','Okunan başlıkta çelişki var.'));
      if(result.axis?.count)card.append(element('p',result.axis.count+' fiyat etiketi · yaklaşık ölçek'));
      const details=element('details');details.append(element('summary','Ham metin'),element('pre',String(result.heading||'').slice(0,1200)));card.append(details);
    }
    outputs.append(card);
  }
  // Remote inference itself is not cancellable. Keep at most one instance
  // in flight, but never let it lock the independent local reader.
  let remote=null;
  function startRemote(crop){
    const running=Promise.resolve().then(()=>readTrOCR(crop));
    remote=running;
    const release=()=>{if(remote===running)remote=null;};
    running.then(release,release);
    return running;
  }
  button.addEventListener('click',async()=>{
    button.disabled=true;outputs.replaceChildren();
    const selected=file.files[0];
    const expected=selected?{symbol:symbol.value,interval:interval.value}:{symbol:'XAU/USD',interval:'60'};
    let chart;
    try {
      chart=await chartForFile(selected);
      status.textContent='Örümcek okuyor… İlk model indirmesi süreye dahil.';
      const spider=await timedReading(async()=>{
        const local=ocrCancellation(undefined,deadlineMs);
        try{return await withDeadline(()=>readSpider(chart.image,local.signal),deadlineMs,'Örümcek zaman sınırını aştı.');}
        finally{local.abort();local.dispose();}
      });
      show('Örümcek',spider,expected);
      if(remote){
        status.textContent='Örümcek yeniden okudu. Önceki TrOCR işlemi sürüyor; ikinci bir model başlatılmadı.';
        return;
      }
      status.textContent='TrOCR başlığı okuyor…';
      const crop=headerCrop(chart.image,selected?Number(position.value):0);
      const second=await timedReading(async()=>{
        const running=startRemote(crop);
        return {heading:await withDeadline(()=>running,deadlineMs)};
      });
      show('TrOCR',second,expected);
      status.textContent=second.error
        ? 'TrOCR sonucu yok. Örümcek sonucu korunuyor; sayfayı yenilemeden yeniden okuyabilirsin.'
        : 'İlk çalıştırma model indirmesini içerebilir. İndirme sonrası ölçüm için aynı görselle tekrar dene.';
    } catch(error){status.textContent=error?.message||'Görsel okunamadı.';}
    finally{chart?.dispose();button.disabled=false;}
  });
}
