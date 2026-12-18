import {chartObjects} from './chart-object-catalog.js?v=99559';

const groups={Notes:'Notlar',Lines:'Çizgiler',Channels:'Kanallar',Gann:'Gann',Shapes:'Şekiller',Fibonacci:'Fibonacci',Elliott:'Elliott',Measures:'Ölçümler'};
const svgNS='http://www.w3.org/2000/svg';
const iconPaths={
  objects:'M4 8l6-4 6 4-6 4-6-4Zm0 4 6 4 6-4m-12 4 6 4 6-4',
  indicators:'M2.5 13h3l2.3-6 3.1 10 2.5-6H18',
  tools:'M4 7h12M4 13h12M8 5v4m5 2v4',
  close:'m6 6 8 8m0-8-8 8'
};
function svg(doc,tag,attrs={}){
  const node=doc.createElementNS(svgNS,tag);
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
  return node;
}
function orbitIcon(doc,name){
  const icon=svg(doc,'svg',{viewBox:'0 0 20 20','aria-hidden':'true',focusable:'false'});
  icon.append(svg(doc,'path',{d:iconPaths[name],fill:'none',stroke:'currentColor','stroke-width':'1.55','stroke-linecap':'round','stroke-linejoin':'round'}));
  return icon;
}
function orbitArtwork(doc){
  const art=svg(doc,'svg',{class:'chart-orbit-art',viewBox:'0 0 292 292','aria-hidden':'true',focusable:'false'});
  const shape=(tag,attrs)=>svg(doc,tag,attrs);
  art.append(shape('circle',{cx:146,cy:146,r:131,fill:'none',stroke:'#9ce1dc','stroke-opacity':'.13','stroke-width':'.7'}),
    shape('circle',{cx:146,cy:146,r:113,fill:'none',stroke:'#b3b0ef','stroke-opacity':'.22','stroke-width':'.65','stroke-dasharray':'1 4'}));
  const arms=shape('g',{transform:'rotate(-22 146 146)',fill:'none','stroke-linecap':'round'});
  const armsPath=[
    ['M141 146 C155 109 221 107 244 138 C265 166 215 199 160 210 C103 222 46 208 31 185','#7cdfd0','.56'],
    ['M150 145 C134 180 73 188 49 159 C29 134 70 102 124 88 C184 72 240 85 261 105','#b8a6f4','.49'],
    ['M150 140 C181 115 220 132 209 153 C196 176 147 187 107 182 C72 177 51 165 53 150','#b6efed','.38'],
    ['M138 151 C107 174 70 155 83 136 C101 111 164 98 203 110 C228 117 240 131 238 143','#b8a6f4','.36']
  ];
  for(const [d,stroke,opacity] of armsPath){
    arms.append(shape('path',{d,stroke,'stroke-width':'8','stroke-opacity':'.075'}),
      shape('path',{d,stroke,'stroke-width':'.9','stroke-opacity':opacity}));
  }
  art.append(arms);
  for(const [cx,cy,r] of [[74,81,1.1],[103,71,.65],[184,85,1.45],[213,107,.65],[198,178,1.2],[69,171,1.05],[94,213,1.25],[206,209,.7],[124,204,.8],[173,206,.85],[221,153,.75],[79,115,.65]]){
    art.append(shape('circle',{cx,cy,r,fill:cx%2?'#c7bcfa':'#bfefe9','fill-opacity':r>1?'.8':'.5'}));
  }
  return art;
}
const preferred=['1','5','15','30','60','240','1440','10080'];
export function orbitIntervals(options,value){
  const eligible=options.filter(o=>!o.disabled&&!o.hidden&&/^\d+$/u.test(o.value));
  const picked=[...new Set([...preferred,value])].map(key=>eligible.find(o=>o.value===key)).filter(Boolean);
  return picked.length?picked:eligible.slice(0,8);
}
export function orbitPosition(x,y,width,height,size,left=0,top=0){
  const pad=6,half=size/2;
  return {x:Math.max(left+pad+half,Math.min(left+width-pad-half,x)),
    y:Math.max(top+pad+half,Math.min(top+height-pad-half,y))};
}
export function mountChartOrbit({canvas,lens,phrase,canOpen,selectObject,indicators,openTools}){
  const doc=canvas.ownerDocument,win=doc.defaultView;
  const panel=doc.createElement('section');
  panel.className='chart-orbit';
  panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','false');
  doc.body.append(panel);
  let origin=null,blockedPointer=null,openingClick=false;
  function close(focus=false){
    panel.hidden=true;
    if(focus&&canvas.isConnected)canvas.focus({preventScroll:true});
  }
  function button(text,action,full=text){
    const b=doc.createElement('button');b.type='button';b.textContent=text;b.title=full;
    b.setAttribute('aria-label',full);b.addEventListener('click',action);return b;
  }
  function viewport(){
    const v=win.visualViewport;
    return {w:v?.width??win.innerWidth,h:v?.height??win.innerHeight,l:v?.offsetLeft??0,t:v?.offsetTop??0};
  }
  function place(size){
    const {w,h,l,t}=viewport();
    const p=orbitPosition(...origin,w,h,size,l,t);
    panel.style.left=p.x+'px';panel.style.top=p.y+'px';
    panel.style.setProperty('--orbit-size',size+'px');
    panel.style.setProperty('--orbit-max-height',Math.max(80,h-20)+'px');
  }
  function showObjects(){
    panel.classList.add('chart-orbit-objects');
    panel.setAttribute('aria-label',phrase('Drawing objects','Nesneler'));
    const size=Math.min(336,viewport().w-20);
    place(size);
    const header=doc.createElement('header');
    const back=button('‹',showRing,phrase('Back to orbit','Yörüngeye dön'));
    const title=doc.createElement('strong');title.textContent=phrase('Drawing objects','Nesneler');
    header.append(back,title,button('×',()=>close(true),phrase('Close drawing objects','Nesneleri kapat')));
    const list=doc.createElement('div');list.className='chart-orbit-catalog';
    for(const [group,tr] of Object.entries(groups)){
      const section=doc.createElement('section');
      const h=doc.createElement('h3');h.textContent=phrase(group,tr);
      section.append(h);
      for(const item of chartObjects.filter(o=>o.group===group)){
        const b=button(phrase(item.en,item.tr),()=>{close();if(!selectObject(item.id))canvas.focus({preventScroll:true});});
        b.dataset.chartObject=item.id;section.append(b);
      }
      list.append(section);
    }
    panel.replaceChildren(header,list);back.focus({preventScroll:true});
  }
  function showRing(){
    panel.classList.remove('chart-orbit-objects');
    panel.setAttribute('aria-label',phrase('Galaxy chart shortcuts','Samanyolu grafik kısayolları'));
    const vp=viewport();
    const size=Math.min(292,vp.w-16,vp.h-16);
    if(size<240){showObjects();return;}
    place(size);
    const finish=callback=>()=>{close();callback();};
    const intervals=orbitIntervals([...lens.options],lens.value).map(option=>{
      const b=button(option.textContent.trim(),finish(()=>{
        if(!canOpen()||option.disabled||option.hidden||!lens.contains(option))return;
        canvas.focus({preventScroll:true});
        if(lens.value!==option.value){lens.value=option.value;lens.dispatchEvent(new win.Event('change',{bubbles:true}));}
      }));
      b.dataset.orbitInterval=option.value;
      b.setAttribute('aria-pressed',String(option.value===lens.value));
      return b;
    });
    function tool(kind,visible,full,action){
      const b=button('',action,full),caption=doc.createElement('span');
      b.dataset.orbitTool=kind;
      caption.textContent=visible;
      b.append(orbitIcon(doc,kind),caption);
      return b;
    }
    const objects=tool('objects',phrase('Objects','Nesneler'),phrase('Drawing objects','Nesneler'),showObjects);objects.dataset.orbitObjects='';
    const tools=[objects,tool('indicators',phrase('Ind.','İnd.'),phrase('Indicators','İndikatörler'),finish(indicators)),
      tool('tools',phrase('Tools','Araçlar'),phrase('Chart tools','Grafik araçları'),finish(openTools))];
    const slots=[...intervals,...tools];
    slots.forEach((b,i)=>{
      const theta=i*2*Math.PI/slots.length-Math.PI/2,r=size/2-28;
      b.className='chart-orbit-slot';
      b.style.left=(size/2+r*Math.cos(theta))+'px';
      b.style.top=(size/2+r*Math.sin(theta))+'px';
    });
    const core=button('',()=>close(true),phrase('Close shortcuts','Kısayolları kapat')),caption=doc.createElement('span');
    core.className='chart-orbit-core';caption.textContent=phrase('Orbit','Yörünge');
    core.append(orbitIcon(doc,'close'),caption);
    panel.replaceChildren(orbitArtwork(doc),...slots,core);objects.focus({preventScroll:true});
  }
  function open(x,y,id){
    if(!panel.hidden||id!=null&&id===blockedPointer||!canOpen())return;
    origin=[x,y];openingClick=id!=null;panel.hidden=false;showRing();
  }
  doc.addEventListener('pointerdown',e=>{
    blockedPointer=null;openingClick=false;
    if(!panel.hidden&&!panel.contains(e.target)){blockedPointer=e.pointerId;close();}
  },true);
  doc.addEventListener('click',e=>{
    if(!openingClick||!e.detail)return;
    openingClick=false;
    if(panel.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  doc.addEventListener('keydown',e=>{
    if(!panel.hidden&&e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true);}
  },true);
  canvas.addEventListener('keydown',e=>{
    if(e.key!=='ContextMenu'&&!(e.shiftKey&&e.key==='F10'))return;
    if(!canOpen())return;
    const r=canvas.getBoundingClientRect();e.preventDefault();open(r.left+r.width/2,r.top+r.height/2);
  });
  win.addEventListener('resize',()=>close());
  win.visualViewport?.addEventListener('resize',()=>close());
  return {open,close};
}
