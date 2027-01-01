// The study plot belongs to the answer. Commands are entered in the composer.
import {rsiText} from './adam-rsi-display.js?v=99988';
export function mountStudyView({doc,phrase}){
  const make=(tag,cls)=>{const node=doc.createElement(tag);if(cls)node.className=cls;return node;};
  const panel=make('section','adam-five-plot'),tabs=make('div','adam-five-tabs'),caption=make('div'),output=make('output');
  const stage=make('div','adam-five-stage'),slider=make('input'),stamp=make('span');
  panel.hidden=true;slider.type='range';slider.min='0';slider.step='1';
  const svg=(name,attrs)=>{
    const el=doc.createElementNS('http://www.w3.org/2000/svg',name);
    for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
    return el;
  };
  const graph=svg('svg',{viewBox:'0 0 300 74',preserveAspectRatio:'none','aria-hidden':'true'});
  const ref=svg('line',{x1:4,x2:296,stroke:'#51555b','stroke-dasharray':'3 4'});
  const path=svg('polyline',{fill:'none',stroke:'currentColor','stroke-width':1.65,'stroke-linejoin':'round','vector-effect':'non-scaling-stroke'});
  const guide=svg('line',{y1:0,y2:74,stroke:'#959da8','stroke-width':0.8});
  const point=svg('circle',{r:3.4,fill:'currentColor',stroke:'#161719','stroke-width':1.2});
  const rails=svg('g',{}),secondary=svg('polyline',{fill:'none',stroke:'#efbd76',
    'stroke-width':1.45,'stroke-dasharray':'5 2','stroke-linejoin':'round','vector-effect':'non-scaling-stroke'});
  const marker=svg('circle',{r:2.6,fill:'#efbd76',stroke:'#161719','stroke-width':1});
  const down=svg('polyline',{fill:'none',stroke:'#f396b6','stroke-width':1.7,
    'stroke-linecap':'round','stroke-dasharray':'1 3','stroke-linejoin':'round','vector-effect':'non-scaling-stroke'});
  const downMarker=svg('circle',{r:2.6,fill:'#f396b6',stroke:'#161719','stroke-width':1});
  graph.append(ref,rails,path,secondary,down,guide,point,marker,downMarker);stage.append(graph,slider);caption.append(output,stamp);
  panel.append(tabs,stage,caption);
  let active=null,inspectedAt=null;
  function select(i){
    const {label,points,base=null,until,cadence,companion,plusDI,minusDI}=active[i];
    const aligned=v=>Array.isArray(v)&&v.length===points.length;
    const directional=aligned(plusDI)&&aligned(minusDI);
    // A fixed scale is independent of the number of plotted series.
    // A constant RSI at 0 or 100 must not look like a neutral 50.
    const paired=aligned(companion),multiple=paired||directional;
    const rsi=!multiple&&/^RSI \d+$/.test(label);
    const bounded=multiple||rsi;
    marker.setAttribute('visibility',multiple?'visible':'hidden');
    downMarker.setAttribute('visibility',directional?'visible':'hidden');
    rails.replaceChildren();secondary.removeAttribute('points');down.removeAttribute('points');
    for(const [n,b] of [...tabs.children].entries())b.setAttribute('aria-pressed',String(n===i));
    const scale=rsi?phrase(' · 0–100 scale, references at 30 and 70',' · 0–100 ölçeği, referanslar 30 ve 70'):'';
    slider.setAttribute('aria-label',label+phrase(' · closed candles',' · kapanmış mumlar')+scale);
    const max=bounded?100:Math.max(...points),min=bounded?0:Math.min(...points);
    const left=directional?25:bounded?21:4;
    const x=j=>left+(296-left)*j/(points.length-1),y=v=>max===min?37:68-62*(v-min)/(max-min);
    const trace=values=>values.map((v,j)=>x(j).toFixed(2)+','+y(v).toFixed(2)).join(' ');
    path.setAttribute('points',trace(points));
    const seriesB=directional?plusDI:companion;
    if(bounded){
      if(multiple)secondary.setAttribute('points',trace(seriesB));
      if(directional)down.setAttribute('points',trace(minusDI));
      for(const value of directional?[0,50,100]:rsi?[30,70]:[20,80]){
        const tick=svg('text',{x:1,y:y(value)+3,fill:'#aeb6c1','font-size':10});
        tick.textContent=String(value);
        rails.append(tick,svg('line',{x1:left,x2:296,y1:y(value),y2:y(value),stroke:'#737b85','stroke-dasharray':'2 4'}));
      }
    }
    ref.setAttribute('x1',rsi?left:4);
    ref.setAttribute('visibility',base!==null&&min<base&&base<max?'visible':'hidden');
    ref.setAttribute('y1',y(base??min));ref.setAttribute('y2',y(base??min));
    // Warm-up periods can differ. Match the inspected close exactly, never
    // the same index or a neighbouring bar. A fallback is not a new selection.
    const offset=inspectedAt===null?0:(until-inspectedAt)/cadence;
    const exact=Number.isSafeInteger(offset)&&offset>=0&&offset<points.length;
    slider.max=String(points.length-1);
    slider.value=String(points.length-1-(exact?offset:0));
    const legend=directional?['#91ddcb','#efbd76','#f396b6'].map(color=>{
      const span=make('span');span.style.color=color;return span;
    }):null;
    if(legend)output.replaceChildren(legend[0],' · ',legend[1],' · ',legend[2]);
    const inspect=(moved=false)=>{
      const j=Number(slider.value),v=points[j];
      guide.setAttribute('x1',x(j));guide.setAttribute('x2',x(j));
      point.setAttribute('cx',x(j));point.setAttribute('cy',y(v));
      const at=until-(points.length-1-j)*cadence;
      if(moved)inspectedAt=at;
      const time=new Date(at*1000).toISOString();
      const name=label==='MACD'?'MACD Δ':label.startsWith('EMA')?'EMA Δ':label.startsWith('Bollinger')?'%B × 100':label;
      if(multiple){
        marker.setAttribute('cx',x(j));marker.setAttribute('cy',y(seriesB[j]));
        if(directional){
          downMarker.setAttribute('cx',x(j));downMarker.setAttribute('cy',y(minusDI[j]));
          legend[0].textContent='ADX '+v.toFixed(2);
          legend[1].textContent='+DI '+plusDI[j].toFixed(2);
          legend[2].textContent='-DI '+minusDI[j].toFixed(2);
        }else output.textContent='%K '+v.toFixed(2)+'  ·  %D '+companion[j].toFixed(2);
      }else if(rsi)output.textContent=name+'  '+rsiText(v,phrase,2);
      else output.textContent=name+'  '+(active[i].priceLabels?.[j]??Number(v.toPrecision(5)));
      const notice=inspectedAt!==null&&at!==inspectedAt?
        phrase('Selected close unavailable. Latest: ','Seçilen kapanış yok. Son değer: '):'';
      stamp.textContent=notice+time.slice(0,10)+' '+time.slice(11,16)+' UTC';
      slider.setAttribute('aria-valuetext',output.textContent+' · '+stamp.textContent);
    };
    slider.oninput=()=>inspect(true);inspect();
  }
  function show(series){
    if(active===series)return;
    inspectedAt=null;active=series;panel.hidden=!series?.length;
    tabs.replaceChildren();slider.oninput=null;
    if(panel.hidden)return;
    panel.setAttribute('aria-label',phrase('Indicator history','Gösterge geçmişi'));
    series.forEach(({label},i)=>{
      const b=make('button');b.type='button';b.textContent=label.replace('Bollinger ','BB ').replace('EMA 20 / 50','EMA');
      if(series[i].companion)b.title=label+phrase(' · %K solid, %D dashed',' · %K düz, %D kesikli');
      else if(series[i].plusDI)b.title=label+phrase(' · ADX solid, +DI dashed, -DI dotted',' · ADX düz, +DI kesikli, -DI noktalı');
      else b.title=label;
      b.addEventListener('click',()=>select(i));tabs.append(b);
    });
    select(0);
  }
  return {panel,show};
}
