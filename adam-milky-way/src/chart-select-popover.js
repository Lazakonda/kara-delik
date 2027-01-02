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
 let options=[],active=-1,restore=false;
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
  const b=button.getBoundingClientRect(),edge=8,gap=4,limit=286;
  const width=Math.min(184,Math.max(0,w.innerWidth-2*edge));
  // The height budget must belong to the side we actually open on.
  // Clamp both anchors: rotation can move the opener outside the viewport.
  const below=Math.max(edge,b.bottom+gap),above=Math.max(edge,w.innerHeight-b.top+gap);
  const upwards=w.innerHeight-below-edge<limit&&above<below;
  const offset=upwards?above:below;
  // If neither side fits even a touch target and its padding, let the list
  // overlap the opener rather than pushing the focused option off screen.
  const inset=Math.max(edge,Math.min(offset,w.innerHeight-edge-54));
  panel.style.inlineSize=width+'px';
  panel.style.maxBlockSize=Math.max(0,Math.min(limit,w.innerHeight-inset-edge))+'px';
  panel.style.left=Math.max(edge,Math.min(w.innerWidth-width-edge,b.left))+'px';
  panel.style.top=upwards?'auto':inset+'px';
  panel.style.bottom=upwards?inset+'px':'auto';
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
 panel.addEventListener('toggle',()=>{const shown=panel.matches(':popover-open');button.setAttribute('aria-expanded',String(shown));if(!shown&&restore){restore=false;button.focus({preventScroll:true});}});
 select.addEventListener('change',sync);
 new w.MutationObserver(()=>panel.matches(':popover-open')?refresh():sync()).observe(select,{attributes:true,childList:true,subtree:true});
 w.addEventListener('resize',()=>{
  if(!panel.matches(':popover-open'))return;
  place();
  if(panel.contains(doc.activeElement))doc.activeElement.scrollIntoView({block:'nearest'});
 },{passive:true});
 sync();
 return {refresh:sync,close:()=>{if(panel.matches(':popover-open'))panel.hidePopover();},button,panel};
}
