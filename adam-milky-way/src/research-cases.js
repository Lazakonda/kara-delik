const outcomes = {
  target:['Target reached','Hedefe ulaştı'],
  stop:['Stop reached','Stopa ulaştı'],
  untriggered:['No trigger','Tetiklenmedi'],
  open:['Still open when the window ended','Pencere sonunda açık kaldı'],
  ambiguous:['OHLC bars could not establish order of events','Mumların açılış, en yüksek, en düşük ve kapanış değerleri olay sırasını belirlemeye yetmedi'],
  gap:['Missing candles; outcome unknown','Eksik mum var; sonuç bilinmiyor'],
};
const filters = {
  all:['All examples','Tüm örnekler'],
  resolved:['Target or stop','Hedef veya stop'],
  uncertain:['Unknown or still open','Belirsiz veya açık'],
  untriggered:['No trigger','Tetiklenmeyen'],
};

export function pickCases(rows, filter) {
  if (!Array.isArray(rows)) return [];
  return rows.filter(row => row && Object.hasOwn(outcomes,row.outcome) &&
    (filter === 'all' ||
      (filter === 'resolved' && ['target','stop'].includes(row.outcome)) ||
      (filter === 'uncertain' && ['gap','ambiguous','open'].includes(row.outcome)) ||
      (filter === 'untriggered' && row.outcome === 'untriggered')));
}

export function frozenCaseWindow(candles, row, cadence) {
  const {anchor,start,finish} = row || {};
  if (!Array.isArray(candles) || ![anchor,start,finish,cadence].every(Number.isSafeInteger) || cadence < 1 ||
      start-anchor !== cadence || finish < start || (finish-start)%cadence !== 0 || finish-start > 200*cadence) return null;
  let low = 0, high = candles.length;
  while (low < high) {
    const mid = (low+high) >>> 1;
    if (candles[mid][0] < anchor) low = mid+1;
    else high = mid;
  }
  if (candles[low]?.[0] !== anchor) return null;
  const before = candles.slice(Math.max(0,low-11),low+1);
  const after = [];
  for (let i=low+1,t=start; t<=finish; i++,t+=cadence) {
    if (candles[i]?.[0] !== t) break;
    after.push(candles[i]);
  }
  const expected = 1+(finish-start)/cadence;
  return {before,after,expected,missing:after.length < expected};
}

const node = (tag, text) => Object.assign(document.createElement(tag), {textContent:text || ''});
const svgNode = (tag, attrs) => {
  const element = document.createElementNS('http://www.w3.org/2000/svg',tag);
  for (const [name,value] of Object.entries(attrs)) element.setAttribute(name,String(value));
  return element;
};

function drawCase(svg,data,anchor) {
  svg.replaceChildren();
  const top = Math.max(...data.map(x=>x[2])), bottom = Math.min(...data.map(x=>x[3]));
  if (!(top > bottom)) return;
  const y = p=>10+(top-p)*129/(top-bottom);
  const slot = 348/Math.max(24,data.length);
  for (const [i,[time,o,h,l,c]] of data.entries()) {
    const x=6+(i+.5)*slot, color=c>=o?'#7bdfc9':'#ffa2ab';
    if(time===anchor)svg.append(svgNode('line',{x1:x,x2:x,y1:4,y2:147,stroke:'#a1abc0','stroke-dasharray':'2 2'}));
    svg.append(svgNode('line',{x1:x,x2:x,y1:y(h),y2:y(l),stroke:color,'stroke-width':1.2}),
      svgNode('rect',{x:x-slot*.29,y:Math.min(y(o),y(c)),width:slot*.58,height:Math.max(1,Math.abs(y(o)-y(c))),fill:color}));
  }
}

export function mountResearchCases(target,{report,candles,phrase,timeLabel,format}) {
  // Raw candles are the immutable run's private, in-memory copy, never a network query or export.
  if (!candles?.length || !report.periods.later.cases.length) return;
  const root = node('details');
  root.className='panel review-period research-cases';
  const title = node('summary',phrase('Review individual examples','Örnekleri mum mum incele'));
  const intro = node('p',phrase('Examples from the later test only. The graph uses the bars frozen when the report ran.','Yalnız sonraki test döneminin örnekleri. Grafik, rapor çalışırken sabitlenen mumları kullanır.'));
  const label = node('label',phrase('Filter examples','Örnekleri filtrele'));
  const filter = node('select');
  for (const [id,copy] of Object.entries(filters)) filter.append(Object.assign(node('option',phrase(...copy)),{value:id}));
  filter.value='all';
  label.append(filter);
  const control = node('div');
  control.className='research-cases-buttons';
  const prev = Object.assign(node('button',phrase('Previous example','Önceki örnek')),{type:'button'});
  const next = Object.assign(node('button',phrase('Next example','Sonraki örnek')),{type:'button'});
  const step = Object.assign(node('button',phrase('Reveal one candle','Bir mum göster')),{type:'button'});
  const all = Object.assign(node('button',phrase('Reveal outcome','Sonucu göster')),{type:'button'});
  const undo = Object.assign(node('button',phrase('Hide future candles again','Sonraki mumları yeniden gizle')),{type:'button'});
  const status = node('p');status.setAttribute('role','status');status.className='research-case-progress';
  const latest = node('p');
  const detail = node('p');detail.className='research-case-outcome';detail.tabIndex=-1;
  const chart = svgNode('svg',{viewBox:'0 0 360 150','aria-hidden':'true'});
  const group=(title,...buttons)=>{
    const box=node('div');box.setAttribute('role','group');box.setAttribute('aria-label',title);box.append(...buttons);
    return box;
  };
  control.append(group(phrase('Change example','Örnek değiştir'),prev,next),
    group(phrase('Reveal candles','Mumları göster'), step,all,undo));
  root.append(title,intro,label,status,control,chart,latest,detail);
  target.append(root);
  let index=0, seen=0, revealed=false, ready=false;
  function render() {
    const focused=target.ownerDocument.activeElement;
    const rows = pickCases(report.periods.later.cases,filter.value || 'all');
    const row=rows[index];
    const w = frozenCaseWindow(candles,row,report.settings.cadence);
    prev.disabled=index===0;
    next.disabled=index>=rows.length-1;
    step.disabled=!w || seen>=w.after.length;
    all.disabled=!(row && w) || revealed;
    undo.disabled=!seen && !revealed;
    chart.toggleAttribute('hidden',!w);
    if (!w) {
      status.textContent=phrase('No example in this filter.','Bu filtreye uyan örnek yok.');
      latest.textContent=detail.textContent='';
      chart.replaceChildren();
      if(focused?.disabled&&control.contains(focused))filter.focus({preventScroll:true});
      return;
    }
    status.textContent=(index+1)+' / '+rows.length+' · '+timeLabel(row.anchor)+' · '+seen+'/'+w.expected+
      phrase(' future candles revealed',' sonraki mum gösterildi')+
      (w.missing && seen===w.after.length?phrase(' · missing candle',' · eksik mum'):'');
    const bars=w.before.concat(w.after.slice(0,seen));
    drawCase(chart,bars,row.anchor);
    const [t,o,h,l,c]=bars.at(-1);
    latest.textContent=timeLabel(t)+' · '+[
      [o,'Open','Açılış'],[h,'High','En yüksek'],[l,'Low','En düşük'],[c,'Close','Kapanış']
    ].map(([value,en,tr])=>phrase(en,tr)+' '+format(value)).join(' · ');
    detail.textContent=revealed ? phrase(...outcomes[row.outcome])+(Number.isFinite(row.netR)?' · '+format(row.netR)+'R':'') :
      (filter.value==='all'?phrase('Outcome hidden.','Sonuç gizli.'):
        phrase('The filter indicates the outcome category. Reveal the example for its exact result.',
          'Filtre sonuç türüne ipucu veriyor. Kesin sonucu görmek için örneği aç.'));
    // A disabled control must not drop a keyboard user back at the page root.
    if(focused?.disabled&&control.contains(focused)){
      const candidate=focused===next?prev:focused===prev?next:focused===undo?step:revealed?detail:all;
      (candidate.disabled?filter:candidate).focus({preventScroll:true});
      if(candidate===detail)detail.scrollIntoView({block:'nearest',behavior:'instant'});
    }
  }
  const reset = () => {seen=0;revealed=false;render();};
  filter.addEventListener('change',()=>{index=0;reset();});
  prev.addEventListener('click',()=>{if(index>0){index--;reset();}});
  next.addEventListener('click',()=>{index++;reset();});
  const current=()=>frozenCaseWindow(candles,pickCases(report.periods.later.cases,filter.value||'all')[index],report.settings.cadence);
  step.addEventListener('click',()=>{const w=current();if(!w)return;seen=Math.min(w.after.length,seen+1);revealed=seen===w.expected;render();});
  all.addEventListener('click',()=>{const w=current();if(!w)return;seen=w.after.length;revealed=true;render();});
  undo.addEventListener('click',reset);
  root.addEventListener('toggle',()=>{if(root.open && !ready){ready=true;render();}});
}
