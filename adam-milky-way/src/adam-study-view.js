// One historical plot at a time. All labels are plain text and every action
// goes through the normal composer; a sample never submits itself.
export function mountStudyView({doc,phrase,input,contextRow,scroll,canDraft}){
  const make=(tag,cls)=>{const node=doc.createElement(tag);if(cls)node.className=cls;return node;};
  const menu=make('button','adam-five-launch'),samples=make('section','adam-five-samples');
  menu.type='button';menu.textContent='ADAM 5.0';
  samples.id='adam-five-commands';samples.hidden=true;
  menu.setAttribute('aria-controls',samples.id);
  contextRow.prepend(menu);scroll.prepend(samples);
  const examples=[
    ['Technical snapshot','Teknik özet ver'],
    ['RSI 14, MACD and ATR 14','RSI 14, MACD ve ATR 14 ne söylüyor?'],
    ['Bollinger 20 draw','Bollinger 20 çiz'],
    ['FVG add then Fibonacci hide','FVG aç, Fibonacci kapat ve teknik özet ver'],
    ['List active indicators','Hangi göstergeler açık?'],
    ['EMA 9 21 backtest','EMA 9 ve 21 kur, FVG aç ve bunu test et'],
    ['3 red candles then green','3 kırmızı mumdan sonra ne sıklıkla yeşil kapanır?']
  ];
  function toggle(open){
    samples.hidden=!open;menu.setAttribute('aria-expanded',String(open));
    if(open){scroll.scrollTop=0;samples.querySelector('button:not(:disabled)')?.focus({preventScroll:true});}
  }
  const hint=make('small');samples.append(hint);
  const entries=examples.map(pair=>{
    const button=make('button');button.type='button';samples.append(button);
    button.addEventListener('click',()=>{
      if(!canDraft())return;
      input.value=phrase(...pair);input.dispatchEvent(new doc.defaultView.Event('input',{bubbles:true}));
      toggle(false);input.focus({preventScroll:true});input.setSelectionRange(input.value.length,input.value.length);
    });
    return button;
  });
  function refresh(){
    const title=phrase('ADAM 5.0 commands','ADAM 5.0 komutları');
    menu.title=title;menu.setAttribute('aria-label',title);
    hint.textContent=canDraft()?phrase('Choose a draft to edit','Bir örnek seçip düzenle'):
      phrase('Finish your draft before selecting another.','Önce açık taslağı tamamla.');
    entries.forEach((b,i)=>{b.textContent=phrase(...examples[i]);b.disabled=!canDraft();});
  }
  toggle(false);
  menu.addEventListener('click',()=>{refresh();toggle(samples.hidden);});
  samples.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();toggle(false);menu.focus();}
  });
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
  return {panel,refresh,show,close:()=>toggle(false)};
}
