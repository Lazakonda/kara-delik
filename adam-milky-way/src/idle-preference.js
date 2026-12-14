export const idlePreferenceKey='adam-idle-scene-blocked';
export function mountIdlePreference(host,phrase,getStorage=()=>globalThis.localStorage,onChange=()=>{}) {
  const doc=host.ownerDocument, label=doc.createElement('label'), checkbox=doc.createElement('input'), caption=doc.createElement('span');
  label.className='mission-idle-preference';checkbox.type='checkbox';
  let blocked=false;
  try {blocked=getStorage()?.getItem(idlePreferenceKey)==='1';} catch {}
  checkbox.checked=blocked;
  checkbox.addEventListener('change',()=>{
    blocked=checkbox.checked;
    try{const store=getStorage();if(blocked)store?.setItem(idlePreferenceKey,'1');else store?.removeItem(idlePreferenceKey);}catch{}
    onChange(blocked);
  });
  doc.defaultView?.addEventListener('storage',event=>{
    if(event.key!==idlePreferenceKey&&event.key!==null)return;
    try{
      const storage=getStorage();
      if(!storage||(event.storageArea&&event.storageArea!==storage))return;
      const next=storage.getItem(idlePreferenceKey)==='1';
      if(next===blocked)return;
      blocked=next;checkbox.checked=next;onChange(next);
    }catch{/* An unavailable store must not change the visible preference. */}
  });
  function render(){caption.textContent=phrase('Don’t open the Milky Way while I watch the chart','Grafiği izlerken Samanyolu açılmasın');}
  render();label.append(checkbox,caption);host.append(label);
  return {blocked:()=>blocked,render};
}
