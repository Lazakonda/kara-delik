// The command is exact; the user's quoted set name is carried through untouched.
export function readAdamSavedDrawingIntent(text,normalize){
 const raw=String(text??'').trim();
 const words=normalize(raw).replace(/^(?:(?:adam|lutfen|bana|simdi) )+/,'');
 if(/^(?:(?:bu |aktif )?grafikteki )?(?:cizimlerimi|elle yaptigim cizimleri) kaydet$/.test(words))
  return {kind:'need-name'};
 if(/^(?:kayitli cizimi|kayitli cizim setini) (?:ac|yukle|geri getir|geri yukle|grafige yukle)$/.test(words))
  return {kind:'choose-restore'};
 const label=/^([^:\r\n]{1,20}):[ \t]*(?:"([^"“”‘’'\r\n]{1,48})"|“([^"“”‘’'\r\n]{1,48})”|‘([^"“”‘’'\r\n]{1,48})’)[ \t]*\.?$/u.exec(raw);
 const key=label?normalize(label[1]):'';
 if(label&&/^(?:set adi|set name|acilacak set|restore set)$/.test(key)){
  const value=label[2]??label[3]??label[4];
  const name=value.normalize('NFC').trim().replace(/\s+/gu,' ');
  if(name&&!/[\p{Cc}\p{Cf}]/u.test(value)&&name.length<=48)return {kind:/^(?:acilacak set|restore set)$/.test(key)?'restore-choice':'provide-name',name};
 }
 if(/^(?:kayitli cizimleri(?:mi)? (?:listele|say)|hangi cizimler kayitli)$/.test(words))return {kind:'list'};
 const inspection=/^(.*?)["“”'‘’]([^"'“”‘’\r\n]{1,48})["“”'‘’](.*)$/u.exec(raw);
 if(inspection){
  const prefix=normalize(inspection[1]).replace(/^(?:(?:adam|lutfen|bana|simdi) )+/,'');
  const suffix=normalize(inspection[3]);
  const name=inspection[2].normalize('NFC').trim().replace(/\s+/gu,' ');
  if(name&&!/[\p{Cc}\p{Cf}]/u.test(inspection[2])&&(
    /^(?:kayitli cizim(?: seti)?|cizim seti)$/.test(prefix)&&/^(?:icinde ne var|icinde hangi cizimler var|neler var)$/.test(suffix)||
    !prefix&&/^setinde (?:hangi cizimler var|ne var)$/.test(suffix)))
   return {kind:'inspect',name};
 }
 const quoted=/^([^"'“”‘’\n]+?)\s+["“”'‘’]([^"'“”‘’\r\n]{1,48})["“”'‘’]\s+([^"'“”‘’\n]+?)\.?$/u.exec(raw);
 if(!quoted)return null;
 const start=normalize(quoted[1]).replace(/^(?:(?:adam|lutfen|bana|simdi) )+/,'');
 const end=normalize(quoted[3]);
 const name=quoted[2].normalize('NFC').trim().replace(/\s+/gu,' ');
 if(!name||/[\p{Cc}\p{Cf}]/u.test(quoted[2]))return null;
 if(/^(?:(?:bu|aktif) )?(?:cizimleri(?:mi)?|grafik cizimlerini)$/.test(start)&&/^(?:adiyla |olarak )?kaydet$/.test(end))return {kind:'save',name};
 if(/^(?:kayitli cizim(?: seti)?|cizim seti)$/.test(start)&&
   /^(?:hangi mumlara bagli|hangi mumlara dayaniyor|bagli oldugu mumlar hangileri)$/.test(end))return {kind:'inspect-anchors',name};
 if(/^(?:kayitli cizim(?: seti)?|cizim seti)$/.test(start)&&
   /^(?:yuklenebilir mi|grafige yuklenebilir mi|yuklemeye hazir mi)$/.test(end))return {kind:'check-restore',name};
 if(/^(?:kayitli cizim(?:i| setini)?|cizim setini)$/.test(start)&&/^(?:ac|yukle|geri yukle|grafige yukle)$/.test(end))return {kind:'restore',name};
 return null;
}

export function readAdamDrawingOwnership(text,normalize){
 const words=normalize(text).replace(/^(?:(?:adam(?! in\b)|lutfen|bana|simdi|please) )+/,'');
 if(/^(?:(?:bu )?grafige ne cizdi(?:n)?|sen ne cizdin|(?:bu grafikte )?senin cizimlerin(?: hangileri| neler)?|adam(?: in)? cizimleri(?: hangileri| neler)?|what did you draw(?: on this chart)?)$/.test(words))return 'adam';
 if(/^(?:(?:bu grafikte )?(?:benim|elle yaptigim) cizimlerim? (?:var mi|hangileri|neler)|(?:bu grafikte )?benim ne cizimim var|what are my (?:manual )?drawings)$/.test(words))return 'manual';
 if(/^(?:(?:bu )?grafikte hangi cizimler var|(?:bu )?grafikteki cizimler neler|what drawings are on this chart)$/.test(words))return 'all';
 return null;
}

export function adamDrawingOwnershipRows(snapshot,group,phrase){
 if(!snapshot?.key||!Array.isArray(snapshot.groups))return [phrase('I cannot read drawing ownership in this view.',
   'Bu görünümde çizimlerin kime ait olduğunu doğrulayamıyorum.')];
 const slots=[
  ['manual',phrase('Your manual drawings','Senin çizimlerin')],
  ['adam',phrase('Completed ADAM drawings','Tamamlanmış ADAM çizimleri')],
  ['indicator',phrase('Indicator layers, not drawings','Gösterge katmanları, çizim değil')],
 ].filter(([kind])=>group==='all'||group===kind);
 const lines=slots.map(([kind,title])=>{
   const items=snapshot.groups.find(row=>row.kind===kind)?.items;
   if(!Array.isArray(items))return title+': '+phrase('not verified','doğrulanamadı');
   if(!items.length)return title+': 0';
   const labels=items.slice(0,6).map(({label,visible})=>
      label+(visible===false?phrase(' (hidden)',' (gizli)'):''));
   return title+' ('+items.length+'): '+labels.join(' · ')+
     (items.length>6?phrase(' · and '+(items.length-6)+' more',' · ve '+(items.length-6)+' tane daha'):'');
 });
 return [snapshot.label,...lines].filter(Boolean);
}
