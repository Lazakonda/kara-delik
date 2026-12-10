import { readChartAutomatically, summarizeVisibleChart } from '../src/auto-chart-reading.js?v=67';
import { checkScreenshotFile, checkScreenshotDimensions } from '../src/screenshot-input.js?v=72';
import { followScenario } from '../src/market.js?v=86';

const $=id=>document.getElementById(id), tr=(a,b)=>lang==='tr'?a:b;
const key='adam-v1-demo-exercise-v1';
let lang='tr', reading=null, state='empty', inputTask, shown=0, started=performance.now(), message='';
const at=1800010000, cadence=300, horizon=6;
const plan={mode:'breakout', direction:1, entry:100,stop:97,target:106};
const visible=Array.from({length:35},(_,i)=>{
  const close=95+i*.12+Math.sin(i*1.8)*.45;
  const open=close+(i%3===0?.36:-.32);
  return [at+(i-35)*cadence,open,Math.max(open,close)+.3,Math.min(open,close)-.25,close];
});
const forward=[
  [at,99,100.6,98.7,99.5],
  [at+cadence,99.6,101.9,99.4,101.2],
  [at+cadence*2,101.1,104,100.7,103.6],
  [at+cadence*3,103.6,106.3,103.1,105.9],
];
const replay=()=>followScenario(plan,forward.slice(0,shown),horizon,{cadence,anchorTime:at-cadence});

function plot(canvas,bars,{sample=false,levels=[]}={}){
  const c=canvas.getContext('2d'), w=canvas.width,h=canvas.height;
  c.fillStyle='#0b1521';c.fillRect(0,0,w,h);
  const left=20,right=w-45,top=20,bottom=h-20, low=Math.min(...bars.map(b=>b[3]),...levels.map(l=>l[0]))-.5, high=Math.max(...bars.map(b=>b[2]),...levels.map(l=>l[0]))+.5;
  const y=n=>bottom-(n-low)/(high-low)*(bottom-top);
  c.strokeStyle='#25384b';c.lineWidth=1;
  for(let j=1;j<5;j++){const yy=top+(bottom-top)*j/5;c.beginPath();c.moveTo(left,yy);c.lineTo(right,yy);c.stroke();}
  const width=(right-left)/(bars.length+(sample?0:4));
  bars.forEach(([,o,hi,lo,cl],i)=>{
    const x=left+width*(i+.5), color=o<=cl?'#1ac986':'#ff5b79';
    c.strokeStyle=color;c.fillStyle=color;c.lineWidth=sample?2:1;c.beginPath();c.moveTo(x,y(hi));c.lineTo(x,y(lo));c.stroke();
    c.fillRect(x-width*.29,Math.min(y(o),y(cl)),width*.58,Math.max(3,Math.abs(y(o)-y(cl))));
  });
  c.font='16px system-ui';
  for(const [price,label,color] of levels){
    c.strokeStyle=color;c.fillStyle=color;c.lineWidth=sample?2:1;c.beginPath();c.moveTo(left,y(price));c.lineTo(right,y(price));c.stroke();c.fillText(label,right+4,y(price)+5);
  }
}
const readMessages={
 empty:['',''],loading:['Mum izleri okunuyor…','Reading candle traces…'],
 error:['Görsel açılamadı. PNG, JPG veya WebP ile tekrar dene.','Could not open the image. Try PNG, JPG or WebP.'],
 size:['Dosya 12 MB sınırını aşıyor.','The file exceeds the 12 MB limit.'],
 small:['Grafik çok küçük veya çok büyük. Sadece grafik alanını kırpıp tekrar dene.','Image too small or too large. Crop to the chart and try again.'],
 weak:['Mum okuması yeterince güvenilir değil. Grafiği yakınlaştır veya kırpıp tekrar dene.','The candle reading is not reliable enough. Zoom or crop the chart and retry.'],
 ready:['Mum izleri bulundu.','Candle traces found.'],
};
function readFeedback(){
  $('read-status').textContent=tr(...readMessages[state]);
  $('reading').hidden=!reading;
  if(!reading)return;
  const {quality,palette,result,sample}=reading;
  const summary=summarizeVisibleChart(result.candles,quality.structure,{palette});
  $('facts').replaceChildren();
  for(const [name,value] of [[tr('Kaynak','Source'),sample?tr('Kurgusal örnek','Fictional sample'):tr('Cihazındaki görsel','Image on your device')],
    [tr('Mum izi','Candle traces'),quality.count],[tr('Fitil izi','Wick traces'),quality.wicks],
    [tr('Okuma','Reading'),quality.ready?tr('Yeterli iz','Sufficient traces'):tr('Zayıf','Weak')]]){
    const box=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=name;dd.textContent=value;box.append(dt,dd);$('facts').append(box);
  }
  $('direction').textContent=quality.ready&&summary?.direction==='up'?tr('Görseldeki yapı yukarı eğimli. Bu tahmin değil.','The visible structure tilts upward. This is not a prediction.'):
    quality.ready&&summary?.direction==='down'?tr('Görseldeki yapı aşağı eğimli. Bu tahmin değil.','The visible structure tilts downward. This is not a prediction.'):
    tr('Yön güvenle söylenemiyor.','Direction cannot be stated confidently.');
}
async function useImage(source,sample=false){
  inputTask?.abort();const task=inputTask=new AbortController();
  reading=null;state='loading';$('picture').hidden=true;readFeedback();
  let image=source, objectUrl;
  try{
    if(source instanceof Blob){
      const issue=checkScreenshotFile(source);
      if(issue){state=issue==='size'?'size':'error';return;}
      objectUrl=URL.createObjectURL(source);image=new Image();image.src=objectUrl;await image.decode();
    }
    if(task.signal.aborted)return;
    const width=image.naturalWidth||image.width,height=image.naturalHeight||image.height;
    if(checkScreenshotDimensions(width,height)){state='small';return;}
    const canvas=$('view'),context=canvas.getContext('2d'),scale=Math.min(1,1080/Math.max(width,height));
    canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
    context.drawImage(image,0,0,canvas.width,canvas.height);$('picture').hidden=false;
    const read=await readChartAutomatically(image,{signal:task.signal});
    if(task.signal.aborted)return;
    reading={...read,sample};state=read.quality.ready?'ready':'weak';
    if(read.quality.ready){
      context.strokeStyle='#bdffdc';context.lineWidth=1;
      for(const c of read.result.candles.filter(Boolean)){
        context.strokeRect(c.left*canvas.width,c.bodyTop*canvas.height,
          Math.max(1,(c.right-c.left)*canvas.width),Math.max(1,(c.bodyBottom-c.bodyTop)*canvas.height));
      }
    }
  }catch{if(!task.signal.aborted)state='error';}
  finally{if(objectUrl)URL.revokeObjectURL(objectUrl);if(!task.signal.aborted)readFeedback();}
}
$('sample').onclick=()=>{const c=document.createElement('canvas');c.width=850;c.height=350;plot(c,visible,{sample:true});c.toBlob(file=>{if(file)void useImage(file,true);},'image/png');};
$('upload').onchange=e=>{const file=e.target.files[0];e.target.value='';if(file)void useImage(file);};
function records(){try{const result=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(result)?result.slice(-30):[];}catch{return [];}}
function refreshLog(){
  const n=records().length;
  $('export').disabled=$('clear').disabled=!n;
  $('save').disabled=shown<forward.length||message==='saved';
  $('save-status').textContent=message==='saved'?tr('Deneme bu cihazda kaydedildi.','Exercise saved on this device.'):
    message==='error'?tr('Tarayıcı kayda izin vermedi.','Your browser did not allow saving.'):
    message==='cleared'?tr('Yerel deneme kayıtları silindi.','Local exercise records deleted.'):'';
}
function renderReplay(){
  const result=replay(), confirmed=result.status==='active'||result.status==='target';
  $('sim').setAttribute('aria-label',tr('Kurgusal mum grafiği','Fictional candlestick chart'));
  $('view').setAttribute('aria-label',tr('Görsel ve okunan mum izleri','Image and detected candle traces'));
  plot($('sim'),visible.concat(forward.slice(0,shown)),{levels:confirmed?
    [[101.2,'E','#b9f9dd'],[plan.target,'TP','#66edbd'],[plan.stop,'SL','#fa97a8']]:[[plan.entry,tr('Tetik','Gate'),'#e9ca90']]});
  $('next').disabled=shown>=forward.length;
  $('replay-status').textContent=result.status==='target'?tr('Örnek sonuç: Hedef sonraki mumda görüldü.','Sample outcome: A later candle reached the target.'):
    result.status==='active'?tr('Teyitli örnek kapanış: Entry 101,2 · TP 106 · SL 97','Confirmed sample close: Entry 101.2 · TP 106 · SL 97'):
    tr('Tetik: 100. Kapanış teyidi gelene kadar Entry / TP / SL yok.','Trigger: 100. No entry / TP / SL until the close confirms.');
  refreshLog();
}
$('next').onclick=()=>{if(shown<forward.length){shown++;renderReplay();}};
$('reset').onclick=()=>{shown=0;started=performance.now();message='';renderReplay();};
$('save').onclick=()=>{
  if(shown<forward.length||message==='saved')return;
  const taking=records();taking.push({exercise:'fictional-breakout',result:replay().status,
    seconds:Math.round((performance.now()-started)/1000),reading:reading?state:'not-tried',
    feedback:['yes','maybe','no'].includes($('feedback').value)?$('feedback').value:null});
  try{localStorage.setItem(key,JSON.stringify(taking.slice(-30)));message='saved';}
  catch{message='error';}
  refreshLog();
};
$('clear').onclick=()=>{try{localStorage.removeItem(key);message='cleared';}catch{message='error';}refreshLog();};
$('export').onclick=()=>{
  const blob=URL.createObjectURL(new Blob([JSON.stringify(records(),null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=blob;a.download='ADAM-demo-feedback.json';a.click();setTimeout(()=>URL.revokeObjectURL(blob),1000);
};
function paint(){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-tr]').forEach(e=>{e.textContent=e.dataset[lang];});
  $('language').textContent=lang==='tr'?'EN':'TR';$('language').setAttribute('aria-label',lang==='tr'?'English':'Türkçe');
  readFeedback();renderReplay();
}
$('language').onclick=()=>{lang=lang==='tr'?'en':'tr';paint();};
paint();
