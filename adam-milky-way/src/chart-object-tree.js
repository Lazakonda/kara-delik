const support=new Set(['manual','adam','indicator']);
const validId=x=>typeof x==='string'&&/^[a-z0-9-]{1,80}$/i.test(x);

// Hide and restore by object identity, never by display order, shape name, or price.
export function objectTreeAction(before,now,kind,id,visible){
 if(!before||!now||before.key!==now.key||!support.has(kind)||!validId(id)||typeof visible!=='boolean')return null;
 const group=findGroup(now,kind),row=group?.items.find(item=>item.id===id);
 if(!row||row.locked||row.visible===visible)return null;
 return {kind,id,visible};
}
const findGroup=(model,kind)=>model?.groups?.find(group=>group.kind===kind);

// Indicator display state only. Presets, canonical analysis, and alarm rules are not altered.
export function createScopedLayerMask(limit=16){
 const scopes=new Map();
 return {has:(scope,id)=>scopes.get(scope)?.has(id)??false,set(scope,id,hidden){
   if(typeof scope!=='string'||!scope||!validId(id)||typeof hidden!=='boolean')return false;
   const mask=scopes.get(scope)??new Set();
   if(mask.has(id)===hidden)return false;
   if(hidden)mask.add(id);else mask.delete(id);
   scopes.delete(scope);
   if(mask.size)scopes.set(scope,mask);
   if(scopes.size>limit)scopes.delete(scopes.keys().next().value);
   return true;
 }};
}

export function mountChartObjectTree(doc,{phrase,read,apply}){
 const root=doc.createElement('section'),heading=doc.createElement('p'),status=doc.createElement('p'),groups=doc.createElement('div');
 root.className='mw-object-tree';heading.className='mw-object-tree-scope';status.className='mw-object-tree-status';
 heading.tabIndex=-1;
 root.append(heading,groups,status);let open=false,sig='',renderedKey=null;
 const semantic={manual:['Manual drawings','Elle çizilenler'],adam:['ADAM drawings','ADAM çizimleri'],indicator:['Chart indicators','Grafik göstergeleri']};
 function refresh(){
  if(!open)return;
  const view=read();
  const signature=JSON.stringify([view,phrase('Object tree','Nesne ağacı')]);
  if(signature===sig)return;sig=signature;
  heading.textContent=view?.label??phrase('No active candle chart.','Etkin mum grafiği yok.');
  status.textContent=phrase('Visibility only. Nothing is deleted.','Yalnızca görünürlük değişir. Çizimler silinmez.');
  const focused=groups.contains(doc.activeElement)?doc.activeElement.dataset.objectKey:null;
  // A row ID can be identical on two charts. A second Enter must not
  // toggle a different chart after a tab switch or a stale click.
  const sameChart=Boolean(view?.key)&&view.key===renderedKey;
  renderedKey=view?.key??null;
  const nodes=[];let nextFocus=null;
  for(const group of view?.groups??[]){
   if(!support.has(group.kind)||!group.items.length)continue;
   const box=doc.createElement('section'),title=doc.createElement('h3');
   title.textContent=phrase(...semantic[group.kind]);box.append(title);
   for(const item of group.items){
    const row=doc.createElement('div'),label=doc.createElement('span'),button=doc.createElement('button');
    row.className='mw-object-tree-item';row.dataset.kind=group.kind;label.textContent=item.label;
    button.type='button';button.dataset.objectKey=group.kind+':'+item.id;button.disabled=Boolean(item.locked);
    button.setAttribute('aria-pressed',String(item.visible));
    button.textContent=item.visible?phrase('Visible','Görünür'):phrase('Hidden','Gizli');
    button.setAttribute('aria-label',item.label+' · '+(item.visible?phrase('Hide','Gizle'):phrase('Show','Göster')));
    if(item.locked)button.title=phrase('Visibility is controlled by the current chart mode.','Görünürlüğü mevcut grafik modu belirliyor.');
    button.addEventListener('click',()=>{const action=objectTreeAction(view,read(),group.kind,item.id,!item.visible);
      if(action)apply(action,view.key);refresh();});
    if(sameChart&&!button.disabled&&focused===button.dataset.objectKey)nextFocus=button;
    row.append(label,button);box.append(row);
   }
   nodes.push(box);
  }
  if(!nodes.length){
   const empty=doc.createElement('p');empty.textContent=phrase('No drawings or indicators in this view.','Bu görünümde çizim veya gösterge yok.');nodes.push(empty);
  }
  groups.replaceChildren(...nodes);
  if(focused)(nextFocus??heading).focus({preventScroll:true});
 }
 return {element:root,open(){open=true;sig='';refresh();},close(){open=false;},refresh};
}
