// Decorate, never replace, the select API used by current chart tools and ADAM.
let serial=0;
export function mountChartSelectPopover(select,{label=()=>select.getAttribute('aria-label')||'Chart option'}={}){
 if(!select?.ownerDocument||!select.parentNode)return null;
 const doc=select.ownerDocument,w=doc.defaultView;
 const panel=doc.createElement('div');
 if(typeof panel.showPopover!=='function')return null;
 const button=doc.createElement('button'),caption=doc.createElement('span'),mark=doc.createElement('span');
 panel.id='chart-select-popup-'+(++serial);panel.className='mw-chart-select-popup';panel.popover='auto';
 panel.setAttribute('role','listbox');
 button.type='button';button.className='mw-chart-select';button.setAttribute('aria-haspopup','listbox');
 button.setAttribute('aria-controls',panel.id);button.setAttribute('aria-expanded','false');
 // Identify the opener so native light dismissal treats a repeat tap as
 // inside this popup. The click handler remains the only toggle.
 button.setAttribute('popovertarget',panel.id);
 mark.textContent='⌄';mark.setAttribute('aria-hidden','true');button.append(caption,mark);
 select.after(button,panel);select.hidden=true;
 let options=[],active=-1,before=false,restore=false;
 function labelOf(option){return option.label||option.textContent||option.value;}
 function search(from,step){
  for(let j=from;j>=0&&j<options.length;j+=step)if(!options[j].disabled&&!options[j].hidden)return j;
  return -1;
 }
 function focus(index){if(index<0||options[index]?.disabled)return;active=index;options[index].focus({preventScroll:true});options[index].scrollIntoView({block:'nearest'});}
 function sync(){
  const selected=select.selectedOptions[0];
  caption.textContent=selected?labelOf(selected):'—';button.setAttribute('aria-label',label()+': '+caption.textContent);
  panel.setAttribute('aria-label',label());button.disabled=select.disabled;
  options.forEach((item,i)=>item.setAttribute('aria-selected',String(i===select.selectedIndex)));
 }
 function refresh(){
  const previous=active;
  options=[...select.options].map((o,i)=>{
   const item=doc.createElement('button');item.type='button';item.setAttribute('role','option');item.tabIndex=-1;
   item.textContent=labelOf(o);item.setAttribute('aria-label',labelOf(o));item.disabled=o.disabled;item.hidden=o.hidden;
   item.addEventListener('click',()=>choose(i));return item;
  });
  panel.replaceChildren(...options);sync();
  if(panel.matches(':popover-open')&&previous>=0)focus(previous);
 }
 function choose(i){
  if(select.disabled||!options[i]||options[i].hidden||options[i].disabled)return;
  const changed=select.selectedIndex!==i;
  select.selectedIndex=i;sync();restore=true;panel.hidePopover();
  if(changed){select.dispatchEvent(new w.Event('input',{bubbles:true}));select.dispatchEvent(new w.Event('change',{bubbles:true}));}
 }
 function place(){
  const b=button.getBoundingClientRect(),width=Math.min(184,w.innerWidth-16);
  const roomBelow=w.innerHeight-b.bottom-8,roomAbove=b.top-8,max=Math.min(286,Math.max(roomBelow,roomAbove));
  panel.style.inlineSize=width+'px';panel.style.maxBlockSize=Math.max(44,max)+'px';
  panel.style.left=Math.max(8,Math.min(w.innerWidth-width-8,b.left))+'px';
  if(roomBelow<138&&roomAbove>roomBelow){panel.style.top='auto';panel.style.bottom=(w.innerHeight-b.top+4)+'px';}
  else{panel.style.bottom='auto';panel.style.top=(b.bottom+4)+'px';}
 }
 function open(){
  if(select.disabled)return;
  refresh();place();panel.showPopover();button.setAttribute('aria-expanded','true');
  focus(options[select.selectedIndex]&&!options[select.selectedIndex].disabled?select.selectedIndex:search(0,1));
 }
 button.addEventListener('click',event=>{
  event.preventDefault();
  if(panel.matches(':popover-open'))panel.hidePopover();else open();
 });
 button.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open();}});
 panel.addEventListener('keydown',e=>{
  const steps={ArrowDown:[active+1,1],ArrowUp:[active-1,-1],Home:[0,1],End:[options.length-1,-1]};
  if(Object.hasOwn(steps,e.key)){e.preventDefault();focus(search(...steps[e.key]));}
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();restore=true;panel.hidePopover();}
  if(e.key==='Tab'){restore=false;panel.hidePopover();}
 });
 panel.addEventListener('toggle',()=>{before=panel.matches(':popover-open');button.setAttribute('aria-expanded',String(before));if(!before&&restore){restore=false;button.focus({preventScroll:true});}});
 select.addEventListener('change',sync);
 new w.MutationObserver(()=>panel.matches(':popover-open')?refresh():sync()).observe(select,{attributes:true,childList:true,subtree:true});
 w.addEventListener('resize',()=>{if(before)place()},{passive:true});
 sync();
 return {refresh:sync,close:()=>{if(panel.matches(':popover-open'))panel.hidePopover();},button,panel};
}
