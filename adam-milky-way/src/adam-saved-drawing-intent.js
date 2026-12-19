// The command is exact; the user's quoted set name is carried through untouched.
export function readAdamSavedDrawingIntent(text,normalize){
 const raw=String(text??'').trim();
 const words=normalize(raw).replace(/^(?:(?:adam|lutfen|bana|simdi) )+/,'');
 if(/^(?:kayitli cizimleri(?:mi)? (?:listele|say)|hangi cizimler kayitli)$/.test(words))return {kind:'list'};
 const quoted=/^([^"'“”‘’\n]+?)\s+["“”'‘’]([^"'“”‘’\r\n]{1,48})["“”'‘’]\s+([^"'“”‘’\n]+?)\.?$/u.exec(raw);
 if(!quoted)return null;
 const start=normalize(quoted[1]).replace(/^(?:(?:adam|lutfen|bana|simdi) )+/,'');
 const end=normalize(quoted[3]);
 const name=quoted[2].normalize('NFC').trim().replace(/\s+/gu,' ');
 if(!name||/[\p{Cc}\p{Cf}]/u.test(quoted[2]))return null;
 if(/^(?:(?:bu|aktif) )?(?:cizimleri(?:mi)?|grafik cizimlerini)$/.test(start)&&/^(?:adiyla |olarak )?kaydet$/.test(end))return {kind:'save',name};
 if(/^(?:kayitli cizim(?:i| setini)?|cizim setini)$/.test(start)&&/^(?:ac|yukle|geri yukle|grafige yukle)$/.test(end))return {kind:'restore',name};
 return null;
}
