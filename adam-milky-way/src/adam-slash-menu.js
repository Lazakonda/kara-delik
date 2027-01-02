import {adamSlashMatches} from './adam-slash-commands.js?v=100075';
// Selecting a preset only fills the draft. Existing Submit owns every action.
export function mountAdamSlashMenu({input,phrase,isPending=()=>false}){
 const doc=input.ownerDocument,box=doc.createElement('div'),tip=doc.createElement('p');
 box.className='adam-slash-menu';box.id='adam-slash-commands';box.hidden=true;
 box.setAttribute('role','listbox');tip.setAttribute('role','status');box.append(tip);
 input.setAttribute('aria-controls',box.id);
 input.after(box);
 let options=[],active=-1,ignored=null,rendered=null;
 function mark(){
   for(const [i,option] of options.entries())option.setAttribute('aria-selected',String(i===active));
   if(active>=0){
     input.setAttribute('aria-activedescendant',options[active].id);
     tip.textContent=options[active].textContent;
   }
   else input.removeAttribute('aria-activedescendant');
 }
 function dismiss(){
   box.hidden=true;active=-1;mark();
 }
 function refresh(){
   const found=adamSlashMatches(input.value);
   if(!found||doc.activeElement!==input||isPending()||input.value===ignored){dismiss();return;}
   const key=JSON.stringify([input.value,phrase('No command found','Komut bulunamadı')]);
   const changed=key!==rendered||box.hidden;
   if(changed){
     rendered=key;active=found.length?0:-1;box.scrollTop=0;
     options=found.map((item,i)=>{
       const option=doc.createElement('div');option.id='adam-slash-option-'+i;
       option.setAttribute('role','option');
       option.textContent='/'+item.id+' · '+phrase(item.en,item.tr);
       option.addEventListener('pointerdown',event=>event.preventDefault());
       option.addEventListener('click',()=>select(item));
       option.addEventListener('adam-choose',()=>select(item));
       return option;
     });
     tip.textContent=found.length?'':phrase('No command found','Komut bulunamadı');
     box.replaceChildren(tip,...options);
   }
   box.hidden=false;mark();if(changed)revealActive();
 }
 function revealActive(){
   const option=options[active];if(box.hidden||!option)return;
   const pane=box.getBoundingClientRect(),row=option.getBoundingClientRect();
   if(row.top<pane.top)box.scrollTop+=row.top-pane.top;
   else if(row.bottom>pane.bottom)box.scrollTop+=row.bottom-pane.bottom;
 }
 function select(item){
   const draft=phrase(item.en,item.tr);
   ignored=null;input.value=draft;
   input.dispatchEvent(new Event('input',{bubbles:true}));
   input.focus({preventScroll:true});
   dismiss();
 }
 input.addEventListener('blur',dismiss);
 input.addEventListener('focus',refresh);
 input.addEventListener('input',()=>{ignored=null;refresh();});
 input.addEventListener('keydown',event=>{
   if(box.hidden||event.defaultPrevented||event.isComposing||event.keyCode===229||event.shiftKey||event.ctrlKey||event.metaKey||event.altKey)return;
   if(!['Escape','ArrowDown','ArrowUp','Enter'].includes(event.key))return;
   event.preventDefault();event.stopImmediatePropagation();
   if(event.key==='Escape'){ignored=input.value;dismiss();}
   else if(event.key==='Enter'){
     if(!event.repeat&&active>=0)options[active].dispatchEvent(new Event('adam-choose'));
   }else if(options.length){
     active=(active+(event.key==='ArrowDown'?1:-1)+options.length)%options.length;
     mark();revealActive();
   }
 },true);
 doc.addEventListener('pointerdown',event=>{if(event.target!==input&&!box.contains(event.target)&&!box.hidden){ignored=input.value;dismiss();}});
 return {refresh,dismiss};
}
