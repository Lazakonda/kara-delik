// User-initiated device clipboard only. No reading from clipboard or background copies.
export function mountAdamAnswerCopy({document:doc,answer,phrase}){
  const el=tag=>doc.createElement(tag);
  const element=el('div'),button=el('button'),status=el('span');
  element.className='adam-answer-copy';button.className='adam-retry';button.type='button';
  status.setAttribute('role','status');element.hidden=true;
  element.append(button,status);
  let text='',revision=0;
  function clipboard(){try{return doc.defaultView?.navigator?.clipboard;}catch{return null;}}
  function refresh(){button.textContent=phrase('Copy answer','Yanıtı kopyala');}
  function update(kind){
    const next=['ready','notice','blocked'].includes(kind)?answer.textContent.trim():'';
    if(next!==text){text=next;revision++;status.textContent='';button.disabled=false;}
    element.hidden=!text||typeof clipboard()?.writeText!=='function';
    refresh();
  }
  button.addEventListener('click',async()=>{
    if(element.hidden||button.disabled||!text||answer.textContent.trim()!==text)return;
    const chosen=text,expected=revision;
    button.disabled=true;status.textContent='';
    let success=false;
    try{await clipboard().writeText(chosen);success=true;}catch{}
    if(expected!==revision||answer.textContent.trim()!==chosen)return;
    button.disabled=false;
    status.textContent=success?phrase('Answer copied','Yanıt kopyalandı'):
      phrase('Could not copy. You can select the answer text.','Kopyalanamadı; yanıt metnini seçebilirsin.');
  });
  return {element,refresh,update};
}
