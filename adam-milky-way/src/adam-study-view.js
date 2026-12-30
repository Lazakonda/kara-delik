// The study plot belongs to the answer. Commands are entered in the composer.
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
  graph.append(ref,rails,path,secondary,guide,point,marker);stage.append(graph,slider);caption.append(output,stamp);
  panel.append(tabs,stage,caption);
  let active=null;
  function select(i){
    const {label,points,base=null,until,cadence,companion}=active[i];
    const paired=Array.isArray(companion)&&companion.length===points.length;
    marker.setAttribute('visibility',paired?'visible':'hidden');
    rails.replaceChildren();secondary.removeAttribute('points');
    for(const [n,b] of [...tabs.children].entries())b.setAttribute('aria-pressed',String(n===i));
    slider.setAttribute('aria-label',label+phrase(' · closed candles',' · kapanmış mumlar'));
    const max=paired?100:Math.max(...points),min=paired?0:Math.min(...points);
    const x=j=>(paired?21:4)+(paired?275:292)*j/(points.length-1),y=v=>max===min?37:68-62*(v-min)/(max-min);
    const trace=values=>values.map((v,j)=>x(j).toFixed(2)+','+y(v).toFixed(2)).join(' ');
    path.setAttribute('points',trace(points));
    if(paired){
      secondary.setAttribute('points',trace(companion));
      for(const value of [20,80]){
        const tick=svg('text',{x:1,y:y(value)+3,fill:'#aeb6c1','font-size':10});
        tick.textContent=String(value);
        rails.append(tick,svg('line',{x1:21,x2:296,y1:y(value),y2:y(value),stroke:'#737b85','stroke-dasharray':'2 4'}));
      }
    }
    ref.setAttribute('visibility',base!==null&&min<base&&base<max?'visible':'hidden');
    ref.setAttribute('y1',y(base??min));ref.setAttribute('y2',y(base??min));
    slider.max=String(points.length-1);slider.value=slider.max;
    const inspect=()=>{
      const j=Number(slider.value),v=points[j];
      guide.setAttribute('x1',x(j));guide.setAttribute('x2',x(j));
      point.setAttribute('cx',x(j));point.setAttribute('cy',y(v));
      const time=new Date((until-(points.length-1-j)*cadence)*1000).toISOString();
      const name=label==='MACD'?'MACD Δ':label.startsWith('EMA')?'EMA Δ':label.startsWith('Bollinger')?'%B × 100':label;
      if(paired){
        marker.setAttribute('cx',x(j));marker.setAttribute('cy',y(companion[j]));
        output.textContent='%K '+v.toFixed(2)+'  ·  %D '+companion[j].toFixed(2);
      }else output.textContent=name+'  '+Number(v.toPrecision(5));
      stamp.textContent=time.slice(5,10)+' '+time.slice(11,16)+' UTC';
      slider.setAttribute('aria-valuetext',output.textContent+' · '+stamp.textContent);
    };
    slider.oninput=inspect;inspect();
  }
  function show(series){
    if(active===series)return;
    active=series;panel.hidden=!series?.length;
    tabs.replaceChildren();slider.oninput=null;
    if(panel.hidden)return;
    panel.setAttribute('aria-label',phrase('Indicator history','Gösterge geçmişi'));
    series.forEach(({label},i)=>{
      const b=make('button');b.type='button';b.textContent=label.replace('Bollinger ','BB ').replace('EMA 20 / 50','EMA');
      if(series[i].companion)b.title=label+phrase(' · %K solid, %D dashed',' · %K düz, %D kesikli');
      else b.title=label;
      b.addEventListener('click',()=>select(i));tabs.append(b);
    });
    select(0);
  }
  return {panel,show};
}
