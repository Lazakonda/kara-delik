const ns='http://www.w3.org/2000/svg';
const finite=Number.isFinite;
const valid=bar=>Array.isArray(bar)&&bar.length>=5&&bar.slice(0,5).every(finite)&&
  bar[0]>0&&bar[2]>=Math.max(bar[1],bar[3],bar[4])&&bar[3]<=Math.min(bar[1],bar[4]);
export function previewCandles(series){
  if(!Array.isArray(series))return [];
  const validRows=series.slice(-24).filter(valid);
  return validRows.length>=2?validRows:[];
}
export function scenarioPreview(doc,series,{phrase=en=>en,levels=null,trigger=null}={}){
  const data=previewCandles(series);
  if(!data.length)return null;
  const planned=levels&&[levels.entry,levels.stop,levels.target].every(finite);
  const guides=planned?[
    [levels.entry,'#7bd7fa','Entry'],[levels.stop,'#ff9da7','SL'],[levels.target,'#8fe2be','TP'],
  ]:finite(trigger)?[[trigger,'#f2ca8e',phrase('Trigger','Tetik')]]:[];
  const high=Math.max(...data.map(x=>x[2]),...guides.map(x=>x[0]));
  const low=Math.min(...data.map(x=>x[3]),...guides.map(x=>x[0]));
  const span=high-low||Math.max(Math.abs(high)*.001,.000001);
  if(!finite(span)||span<=0)return null;
  const width=355,height=100,left=8,right=guides.length?309:347;
  const y=v=>6+(high+.04*span-v)/(span*1.08)*88;
  const graphic=doc.createElementNS(ns,'svg');
  const el=(name,attrs={})=>{const n=doc.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;};
  const shell=doc.createElement('figure');shell.className='scenario-preview';
  const desc=doc.createElement('figcaption');desc.textContent=data.length+phrase(' closed candles · scan preview',' kapanmış mum · grafik önizlemesi');
  graphic.setAttribute('viewBox','0 0 '+width+' '+height);
  graphic.setAttribute('role','img');
  graphic.setAttribute('aria-label',planned?phrase('Closed candles with confirmed reference levels','Kapanmış mumlar ve teyitli referans seviyeleri'):phrase('Preview of available closed market candles','Eldeki kapanmış piyasa mumlarının önizlemesi'));
  const step=(right-left)/data.length;
  for(let i=0;i<data.length;i++){
    const [time,open,hi,lo,close]=data[i],x=left+step*(i+.5),color=close>=open?'#8fe2be':'#ff9da7';
    graphic.append(el('line',{x1:x,y1:y(hi),x2:x,y2:y(lo),stroke:color,'stroke-width':1}));
    graphic.append(el('rect',{x:x-step*.28,y:Math.min(y(open),y(close)),width:Math.max(1,step*.56),height:Math.max(1,Math.abs(y(open)-y(close))),fill:color}));
  }
  for(const [v,color,label] of guides){
    const h=y(v);
    graphic.append(el('line',{x1:left,x2:right,y1:h,y2:h,stroke:color,'stroke-dasharray':'4 3','stroke-width':1}));
    const name=el('text',{x:right+5,y:h+4,fill:color,'font-size':11});
    name.textContent=label;graphic.append(name);
  }
  shell.append(graphic,desc);return shell;
}
