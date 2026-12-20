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
  graph.append(ref,path,guide,point);stage.append(graph,slider);caption.append(output,stamp);
  panel.append(tabs,stage,caption);
  let active=null;
  function select(i){
    const {label,points,base,until,cadence}=active[i];
    for(const [n,b] of [...tabs.children].entries())b.setAttribute('aria-pressed',String(n===i));
    slider.setAttribute('aria-label',label+phrase(' · closed candles',' · kapanmış mumlar'));
    const max=Math.max(...points),min=Math.min(...points);
    const x=j=>4+292*j/(points.length-1),y=v=>max===min?37:68-62*(v-min)/(max-min);
    path.setAttribute('points',points.map((v,j)=>x(j).toFixed(2)+','+y(v).toFixed(2)).join(' '));
    ref.setAttribute('visibility',base!==null&&min<base&&base<max?'visible':'hidden');
    ref.setAttribute('y1',y(base??min));ref.setAttribute('y2',y(base??min));
    slider.max=String(points.length-1);slider.value=slider.max;
    const inspect=()=>{
      const j=Number(slider.value),v=points[j];
      guide.setAttribute('x1',x(j));guide.setAttribute('x2',x(j));
      point.setAttribute('cx',x(j));point.setAttribute('cy',y(v));
      const time=new Date((until-(points.length-1-j)*cadence)*1000).toISOString();
      const name=label==='MACD'?'MACD Δ':label.startsWith('EMA')?'EMA Δ':label.startsWith('Bollinger')?'%B × 100':label;
      output.textContent=name+'  '+Number(v.toPrecision(5));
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
      b.title=label;b.addEventListener('click',()=>select(i));tabs.append(b);
    });
    select(0);
  }
  return {panel,show};
}
