// Source strings are display data, never rendered as markup or run as actions.
export function mountAdamHistoryView({document:doc,layoutReply,list,activeId,phrase,onClear}){
 const make=tag=>doc.createElement(tag);
 const wrapper=make('details'),summary=make('summary'),hint=make('p'),transcript=make('ol'),clearButton=make('button');
 wrapper.className='adam-history';
 wrapper.append(summary,hint,transcript,clearButton);
 clearButton.type='button';
 clearButton.addEventListener('click',()=>{if(onClear()!==false)render();});
 let shown=null;
 function render(){
   const turns=list().filter(t=>t.id!==activeId?.());
   const lang=[
     phrase('Chat history','Sohbet geçmişi'),
     phrase('Only in this tab. Reloading clears these messages.','Yalnız bu sekmede. Sayfayı yenileyince bu mesajlar silinir.'),
     phrase('Clear previous messages','Önceki mesajları temizle'),
     phrase('Response stopped','Yanıt durduruldu'),
     phrase('Response unavailable','Yanıt alınamadı'),
     phrase('You','Sen'),
   ];
   const key=JSON.stringify([lang,turns]);
   if(shown===key)return;
   shown=key;
   wrapper.hidden=!turns.length;
   summary.textContent=lang[0]+(turns.length?' · '+turns.length:'');
   hint.textContent=lang[1];
   clearButton.textContent=lang[2];
   clearButton.disabled=!turns.length;
   transcript.replaceChildren(...turns.map(turn=>{
     const row=make('li'),scope=make('small'),body=make('p'),answer=make('p');
     scope.textContent=turn.scope||'';
     scope.hidden=!turn.scope;
     body.className='adam-history-message';
     body.textContent=turn.message;
     body.setAttribute('aria-label',lang[5]+': '+turn.message);
     answer.className='adam-history-reply';
     answer.textContent=turn.answer||(turn.kind==='stopped'?lang[3]:lang[4]);
     answer.setAttribute('aria-label','ADAM: '+answer.textContent);
     layoutReply?.(answer);
     row.append(scope,body,answer);
     return row;
   }));
 }
 render();
 return {element:wrapper,render};
}
