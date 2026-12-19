import {createIndicatorFavorites} from './adam-indicator-favorites.js?v=99474';

export function mountIndicatorFavoritePanel({document:doc,phrase,layerButtons,storage}){
 const make=tag=>doc.createElement(tag),controls=new Map();
 for(const button of layerButtons.querySelectorAll('button[data-layer]')){
   const id=button.dataset.layer;
   if(id&&!controls.has(id))controls.set(id,button);
 }
 const model=createIndicatorFavorites({known:[...controls.keys()],storage});
 const element=make('section'),form=make('div'),select=make('select'),add=make('button'),list=make('ul'),status=make('p');
 const labels=()=>[...controls].filter(([id,button])=>model.allowed(id)&&Boolean(button.textContent.trim()));
 element.className='adam-indicator-favorites';
 status.setAttribute('role','status');add.type='button';form.append(select,add);element.append(form,list,status);
 let result=null;
 function edit(id,enabled){
   if(typeof enabled!=='boolean'||!labels().some(([known])=>known===id))return null;
   if(model.has(id)===enabled)return {changed:false};
   result=model.toggle(id);refresh();
   return {changed:true,saved:result.saved};
 }
 function refresh({restore=null}={}){
   const previous=select.value;
   select.setAttribute('aria-label',phrase('Choose an indicator','Favoriye eklemek için indikatör seç'));
   add.textContent=phrase('Add to favorites','Favoriye ekle');
   const available=labels().filter(([id])=>!model.has(id));
   select.replaceChildren(...available.map(([id,button])=>{
     const option=make('option');option.value=id;option.textContent=button.textContent;return option;
   }));
   if(available.some(([id])=>id===previous))select.value=previous;
   add.disabled=select.disabled=!available.length;
   list.replaceChildren();
   for(const id of model.list()){
     const button=controls.get(id);
     if(!button)continue;
     const row=make('li'),use=make('button'),remove=make('button');
     use.type=remove.type='button';use.textContent=button.textContent;use.disabled=button.disabled;
     use.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')==='true'));
     remove.textContent=phrase('Remove','Çıkar');
     remove.setAttribute('aria-label',phrase('Remove from favorites: ','Favoriden çıkar: ')+button.textContent.trim());
     use.addEventListener('click',()=>{button.click();refresh({restore:id});});
     remove.addEventListener('click',()=>{edit(id,false);select.focus({preventScroll:true});});
     row.append(use,remove);list.append(row);
     if(id===restore)use.focus({preventScroll:true});
   }
   status.textContent=result&&!result.saved?phrase('This change is only available in this tab.','Değişiklik yalnız bu sekmede geçerli.'):
      model.list().length?'':phrase('No favorite indicators yet.','Henüz favori indikatör yok.');
 }
 add.addEventListener('click',()=>edit(select.value,true));
 refresh();
 return {element,refresh,list:()=>model.list(),edit,focus:()=>select.focus({preventScroll:true})};
}
