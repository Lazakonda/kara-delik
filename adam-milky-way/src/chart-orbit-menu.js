import {mountAccessEye,drawOrbitEye} from './access-eye.js?v=100087';
import {chartObjects} from './chart-object-catalog.js?v=99657';

const groups={Notes:'Notlar',Lines:'Çizgiler',Channels:'Kanallar',Gann:'Gann',Shapes:'Şekiller',Fibonacci:'Fibonacci',Elliott:'Elliott',Measures:'Ölçümler'};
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
export function mountChartOrbit({canvas,lens,phrase,canOpen,selectObject,indicators,openTools,openSaved}){
  const doc=canvas.ownerDocument,win=doc.defaultView;
  const panel=doc.createElement('section');
  panel.className='chart-orbit';
  panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','false');
  doc.body.append(panel);
  let origin=null,blockedPointer=null,openingClick=false,eyeMotion=null;
  const stopEye=()=>{eyeMotion?.destroy();eyeMotion=null;};
  function close(focus=false){
    stopEye();panel.hidden=true;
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
  function showObjects(onlyGroup=null){
    stopEye();panel.classList.add('chart-orbit-objects');
    panel.setAttribute('aria-label',phrase('Drawing objects','Nesneler'));
    const size=Math.min(336,viewport().w-20);
    place(size);
    const header=doc.createElement('header');
    const back=button('‹',showRing,phrase('Back to orbit','Yörüngeye dön'));
    const title=doc.createElement('strong');title.textContent=phrase('Drawing objects','Nesneler');
    header.append(back,title,button('×',()=>close(true),phrase('Close drawing objects','Nesneleri kapat')));
    const cats=doc.createElement('div');cats.className='chart-orbit-categories';
    cats.setAttribute('role','group');cats.setAttribute('aria-label',phrase('Drawing categories','Çizim kategorileri'));
    const list=doc.createElement('div');list.className='chart-orbit-catalog';
    const sections=new Map(),filters=new Map();
    function show(group){
      for(const [key,node] of sections)node.hidden=Boolean(group&&key!==group);
      for(const [key,node] of filters)node.setAttribute('aria-pressed',String(key===group));
      list.scrollTop=0;
    }
    const order=[['Lines',groups.Lines],...Object.entries(groups).filter(([key])=>key!=='Lines')];
    for(const [group,tr] of [['', 'Tümü'],...order]){
      const name=phrase(group||'All',tr),b=button(name,()=>show(group));
      b.dataset.orbitGroup=group;
      filters.set(group,b);cats.append(b);
    }
    for(const [group,tr] of order){
      const section=doc.createElement('section');
      const h=doc.createElement('h3');h.textContent=phrase(group,tr);
      section.append(h);
      for(const item of chartObjects.filter(o=>o.group===group)){
        const label=phrase(item.en,item.tr),b=button(label,()=>{close();if(!selectObject(item.id))canvas.focus({preventScroll:true});});
        const icon=doc.createElement('span'),caption=doc.createElement('span');
        icon.className='mw-orbit-icon';icon.setAttribute('aria-hidden','true');
        icon.textContent=({horizontal:'─',vertical:'│',trend:'╱',ray:'↗',extended:'⟷',cycle:'⋮'})[item.id]??'·';
        caption.className='mw-orbit-label';caption.textContent=label;
        b.replaceChildren(icon,caption);b.dataset.chartObject=item.id;section.append(b);
      }
      sections.set(group,section);list.append(section);
    }
    if(openSaved){
      const saved=button(phrase('Saved','Kayıtlı'),()=>{close();openSaved(canvas);},phrase('Saved drawings','Kayıtlı çizimler'));
      saved.classList.add('mw-orbit-saved');header.insertBefore(saved,header.lastChild);
    }
    panel.replaceChildren(header,cats,list);
    show(onlyGroup||'Lines');back.focus({preventScroll:true});
  }
  function showRing(){
    stopEye();panel.classList.remove('chart-orbit-objects');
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
    const objects=button('◇',()=>showObjects(),phrase('Drawing objects','Nesneler'));objects.dataset.orbitObjects='';
    const tools=[objects];
    if(indicators)tools.push(button('ƒ',finish(indicators),phrase('Indicators','İndikatörler')));
    if(openTools)tools.push(button('⌘',finish(openTools),phrase('Chart tools','Grafik araçları')));
    const slots=[...intervals,...tools];
    slots.forEach((b,i)=>{
      const theta=i*2*Math.PI/slots.length-Math.PI/2,r=size/2-28;
      b.className='chart-orbit-slot';
      b.style.left=(size/2+r*Math.cos(theta))+'px';
      b.style.top=(size/2+r*Math.sin(theta))+'px';
    });
    const core=button('✦',()=>close(true),phrase('Close shortcuts','Kısayolları kapat'));
    core.className='chart-orbit-core';
    const eye=doc.createElement('canvas');
    eye.className='chart-orbit-eye';eye.setAttribute('aria-hidden','true');
    core.append(eye);panel.replaceChildren(...slots,core);
    eyeMotion=mountAccessEye(eye,(gaze,rect,ratio,elapsed)=>drawOrbitEye(eye,gaze,rect,ratio,elapsed),{touchDrag:true});
    objects.focus({preventScroll:true});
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
  function openObjectsAt(rect,group){
    if(!rect||!canOpen()||!Object.hasOwn(groups,group))return false;
    const vp=viewport();
    origin=[Math.min(rect.left+rect.width+142,vp.l+vp.w-10),rect.top+rect.height/2];
    openingClick=false;panel.hidden=false;showObjects(group);
    return true;
  }
  return {open,close,openObjectsAt};
}
