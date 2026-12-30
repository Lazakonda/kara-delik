import {withinRequestBudget} from './request-budget.js?v=99188';

// Journal and workspace imports share the same records and status display.
export function createBackupImportGate(){
  const buttons=new Set();
  let pending=false;
  return {
    register(button){buttons.add(button);button.disabled=pending;},
    acquire(){
      if(pending)return null;
      pending=true;
      for(const button of buttons)button.disabled=true;
      let released=false;
      return ()=>{
        if(released)return;
        released=true;pending=false;
        for(const button of buttons)button.disabled=false;
      };
    },
  };
}

export function readRestorePreview(restore,operation,timeoutMs=15000){
  return withinRequestBudget([restore.signal],timeoutMs,operation);
}

// A preview deadline must stop the browser's read, not just ignore its result.
export function readRestoreBackupFile(restore,file,timeoutMs=15000){
  return readRestorePreview(restore,async signal=>{
    const bytes=await readLocalFileBytes(file,signal);
    signal.throwIfAborted();
    // Unlike readAsText, a fatal decoder cannot silently change a saved note.
    try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes);}
    catch{throw new Error('backup-utf8');}
  },timeoutMs);
}

export function readLocalUtf8File(file,signal){
  return readLocalFile(signal,reader=>reader.readAsText(file,'UTF-8'));
}

export function readLocalFileBytes(file,signal){
  return readLocalFile(signal,reader=>reader.readAsArrayBuffer(file));
}

function readLocalFile(signal,start){
  return new Promise((resolve,reject)=>{
    signal.throwIfAborted();
    const reader=new FileReader();
    const cleanup=()=>{
      signal.removeEventListener('abort',cancel);
      reader.onload=reader.onerror=reader.onabort=null;
    };
    const cancel=()=>{
      cleanup();
      if(reader.readyState===1)reader.abort();
      reject(signal.reason);
    };
    reader.onload=()=>{const value=reader.result;cleanup();resolve(value);};
    reader.onerror=()=>{const error=reader.error??new Error('file-read');cleanup();reject(error);};
    reader.onabort=()=>{cleanup();reject(new DOMException('File read aborted','AbortError'));};
    signal.addEventListener('abort',cancel,{once:true});
    try{start(reader);}
    catch(error){cleanup();reject(error);}
  });
}

// Leaving the source panel cancels a pending preview, not a confirmed write.
export function beginJournalRestore(owner,isCurrent,{leaveEvent}={}){
  const controller=new AbortController();
  const cancel=()=>controller.abort();
  owner.addEventListener('close',cancel,{once:true});
  if(leaveEvent)owner.addEventListener(leaveEvent,cancel,{once:true});
  return {
    signal:controller.signal,
    current:()=>!controller.signal.aborted&&owner.open&&isCurrent(),
    dispose:()=>{
      owner.removeEventListener('close',cancel);
      if(leaveEvent)owner.removeEventListener(leaveEvent,cancel);
    },
  };
}

export function chooseRestoreScope(doc,groups,phrase,{signal}={}){
  if(signal?.aborted)return Promise.resolve(null);
  return new Promise(resolve=>{
    const el=(tag,text='')=>Object.assign(doc.createElement(tag),{textContent:text});
    const dialog=el('dialog'),form=el('form'),heading=el('h2',phrase('Choose what to restore','Geri yüklenecek bölümleri seç'));
    dialog.className='trade-desk restore-scope';
    heading.id='restore-scope-heading';dialog.setAttribute('aria-labelledby',heading.id);
    const help=el('p',phrase('Choose the sections to add. Existing records are kept if they conflict.',
      'Eklenecek bölümleri seç. Çakışma olursa mevcut kayıtlar korunur.'));
    help.id='restore-scope-help';dialog.setAttribute('aria-describedby',help.id);
    const list=el('div');list.className='restore-scope-list';
    form.append(heading,help,list);
    const choices=groups.map(group=>{
      const label=el('label'),box=el('input');
      box.type='checkbox';box.checked=!group.disabled;box.disabled=Boolean(group.disabled);
      const text=el('span',group.label);
      label.className='restore-scope-choice';label.append(box,text);list.append(label);
      return {key:group.key,box};
    });
    const actions=el('div'),cancel=el('button',phrase('Cancel','Vazgeç')),apply=el('button',phrase('Restore selected','Seçilenleri yükle'));
    actions.className='paper-replay-actions';
    cancel.type='button';cancel.autofocus=true;apply.type='submit';
    actions.classList.add('restore-scope-actions');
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
    const abort=()=>{selection=null;if(dialog.open)dialog.close();else finish();};
    const finish=()=>{
      if(finished)return;finished=true;signal?.removeEventListener('abort',abort);dialog.remove();
      if(!signal?.aborted&&focus?.isConnected&&!focus.disabled)focus.focus({preventScroll:true});
      resolve(selection);
    };
    dialog.addEventListener('close',finish,{once:true});
    signal?.addEventListener('abort',abort,{once:true});
    try{dialog.showModal();}catch{finish();}
  });
}


export function returnRestoreFocus(doc,scope,trigger){
  if(!scope.current()||!trigger?.isConnected||trigger.disabled)return;
  const active=doc.activeElement;
  if(active&&active!==doc.body&&active!==doc.documentElement&&active.isConnected)return;
  trigger.focus({preventScroll:true});
}
