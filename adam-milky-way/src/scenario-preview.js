import {chartDiscontinuities} from './chart-viewport.js?v=99225';
const ns='http://www.w3.org/2000/svg';
const finite=Number.isFinite;
const valid=bar=>Array.isArray(bar)&&bar.length>=5&&bar.slice(0,5).every(finite)&&
  bar[0]>0&&bar[2]>=Math.max(bar[1],bar[3],bar[4])&&bar[3]<=Math.min(bar[1],bar[4]);
export function previewCandles(series){
  if(!Array.isArray(series))return [];
  const validRows=series.slice(-24).filter(valid);
  return validRows.length>=2?validRows:[];
}
export function scenarioPreview(doc,series,{phrase=en=>en,levels=null,trigger=null,interval=null,historical=false}={}){
  const data=previewCandles(series);
  if(!data.length)return null;
  const planned=levels&&[levels.entry,levels.stop,levels.target].every(finite);
  const managed=planned&&levels.management===true;
  const guides=planned?[
    [levels.entry,'#7bd7fa',managed?phrase('Initial close','İlk teyit'):phrase('Entry','Giriş')],[levels.stop,'#ff9da7','SL'],[levels.target,'#8fe2be','TP'],
  ]:[];
  const separateTrigger=finite(trigger)&&!guides.some(guide=>guide[0]===trigger);
  const triggerReference=planned&&separateTrigger;
  if(separateTrigger)guides.push([trigger,'#ffd58e',triggerReference?
    phrase('Trigger reference','Tetik referansı'):historical?phrase('Historical trigger','Geçmiş tetik'):phrase('Trigger','Tetik')]);
  const high=Math.max(...data.map(x=>x[2]),...guides.map(x=>x[0]));
  const low=Math.min(...data.map(x=>x[3]),...guides.map(x=>x[0]));
  const span=high-low||Math.max(Math.abs(high)*.001,.000001);
  if(!finite(span)||span<=0)return null;
  const width=355,height=100,left=8,right=triggerReference||historical&&separateTrigger?244:managed?280:guides.length?309:347;
  const y=v=>6+(high+.04*span-v)/(span*1.08)*88;
  const graphic=doc.createElementNS(ns,'svg');
  const el=(name,attrs={})=>{const n=doc.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;};
  const shell=doc.createElement('figure');shell.className='scenario-preview';
  const desc=doc.createElement('figcaption');desc.textContent=data.length+phrase(' closed candles · scan preview',' kapanmış mum · grafik önizlemesi');
  graphic.setAttribute('viewBox','0 0 '+width+' '+height);
  graphic.setAttribute('role','img');
  const managementNote=managed?phrase('Exit management only; no new entry','Yalnız çıkış yönetimi; yeni giriş değil'):'';
  const label=historical?phrase('Historical candles; not a current trigger','Geçmiş mumlar; güncel tetik değil'):managed?managementNote:planned?phrase('Closed candles with confirmed reference levels','Kapanmış mumlar ve teyitli referans seviyeleri'):phrase('Preview of available closed market candles','Eldeki kapanmış piyasa mumlarının önizlemesi');
  // Match the normal chart's gap marks. This is visual only; the scanner's
  // stricter data admission and confirmation rules are not changed.
  const minutes=Number(interval);
  const gaps=new Set([1,5,60,240].includes(minutes)?chartDiscontinuities(data,minutes):[]);
  const count=gaps.size;
  const gapText=count?' · '+count+phrase(count===1?' candle sequence break':' candle sequence breaks',' mum dizisi kesintisi'):'';
  const referenceNote=triggerReference?' · '+phrase('Trigger is a reference only, not entry','Tetik yalnızca referans, giriş değil'):'';
  if(historical)desc.textContent+=' · '+label;
  else if(managed)desc.textContent+=' · '+managementNote;
  desc.textContent+=referenceNote+gapText;
  graphic.setAttribute('aria-label',label+referenceNote+gapText);
  // A compact marker shows discontinuity without pretending to plot elapsed time.
  const extra=.8,step=(right-left)/(data.length+count*extra);
  let slot=0;
  for(let i=0;i<data.length;i++){
    const [,open,hi,lo,close]=data[i];
    if(gaps.has(i)){
      graphic.append(el('rect',{'data-candle-gap':'yes','aria-hidden':'true',x:left+step*(slot+.15),y:6,
        width:step*(extra-.3),height:88,fill:'#ffd58e','fill-opacity':.16}));
      slot+=extra;
    }
    const x=left+step*(slot++ +.5),color=close>=open?'#8fe2be':'#ff9da7';
    graphic.append(el('line',{x1:x,y1:y(hi),x2:x,y2:y(lo),stroke:color,'stroke-width':1}));
    graphic.append(el('rect',{x:x-step*.28,y:Math.min(y(open),y(close)),width:Math.max(1,step*.56),height:Math.max(1,Math.abs(y(open)-y(close))),fill:color}));
  }
  // Price lines remain on their actual value. Nearby text uses separate rows.
  const minLabel=13,maxLabel=94,minGap=12;
  const tags=guides.map(([value],index)=>({index,at:y(value)+4})).sort((a,b)=>a.at-b.at);
  let floor=minLabel;
  tags.forEach((tag,i)=>{
    tag.labelY=Math.max(floor,Math.min(maxLabel-(tags.length-i-1)*minGap,tag.at));
    floor=tag.labelY+minGap;
  });
  for(const [index,[v,color,label]] of guides.entries()){
    const h=y(v);
    graphic.append(el('line',{x1:left,x2:right,y1:h,y2:h,stroke:color,'stroke-dasharray':'4 3','stroke-width':1}));
    const name=el('text',{x:right+5,y:tags.find(tag=>tag.index===index).labelY,fill:color,'font-size':11});
    name.textContent=label;graphic.append(name);
  }
  shell.append(graphic,desc);return shell;
}
