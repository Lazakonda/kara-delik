export function chooseRestoreScope(doc,groups,phrase){
  return new Promise(resolve=>{
    const el=(tag,text='')=>Object.assign(doc.createElement(tag),{textContent:text});
    const dialog=el('dialog'),form=el('form'),heading=el('h2',phrase('Choose what to restore','Geri yüklenecek bölümleri seç'));
    dialog.className='trade-desk restore-scope';
    heading.id='restore-scope-heading';dialog.setAttribute('aria-labelledby',heading.id);
    form.append(heading);
    const choices=groups.map(group=>{
      const label=el('label'),box=el('input');
      box.type='checkbox';box.checked=!group.disabled;box.disabled=Boolean(group.disabled);
      const text=el('span',group.label);
      label.className='restore-scope-choice';label.append(box,text);form.append(label);
      return {key:group.key,box};
    });
    const actions=el('div'),cancel=el('button',phrase('Cancel','Vazgeç')),apply=el('button',phrase('Restore selected','Seçilenleri yükle'));
    actions.className='paper-replay-actions';
    cancel.type='button';cancel.autofocus=true;apply.type='submit';
    actions.append(cancel,apply);form.append(actions);dialog.append(form);doc.body.append(dialog);
    const focus=doc.activeElement;
    let selection=null, finished=false;
    const selected=()=>choices.filter(({box})=>box.checked&&!box.disabled).map(({key})=>key);
    const update=()=>{apply.disabled=!selected().length;};
    form.addEventListener('change',update);update();
    cancel.addEventListener('click',()=>dialog.close());
    form.addEventListener('submit',event=>{
      event.preventDefault();
      const keys=selected();if(!keys.length)return;
      selection=new Set(keys);dialog.close();
    });
    const finish=()=>{
      if(finished)return;finished=true;dialog.remove();
      if(focus?.isConnected&&!focus.disabled)focus.focus({preventScroll:true});
      resolve(selection);
    };
    dialog.addEventListener('close',finish,{once:true});
    try{dialog.showModal();}catch{finish();}
  });
}
