// Chat-only interpretation. Keep raw messages for history. No free-form code or trade execution.
import {normalizeAdam,adamRequest} from './adam-conversation.js?v=99590';

const vocabulary=('grafik grafikte grafikten grafige grafigi grafikteki cizdiklerini cizgileri cizimlerini '+
  'gosterge gostergeleri indikator indikatorleri indikatorlerin orderblock fibonacci islem onerisi '+
  'plani senaryo kesisim kesisimi gecmiste backtest likidite kanal seanslar').split(' ');
const fixes=new Map(Object.entries({
  czidiklerini:'cizdiklerini',czdiklerini:'cizdiklerini',cizdiklerni:'cizdiklerini',cizdiklernii:'cizdiklerini',
  grefik:'grafik',grafkte:'grafikte',grafigte:'grafikte',indaktor:'indikator',indaktorleri:'indikatorleri',
  indkatorleri:'indikatorleri',indikatroleri:'indikatorleri',orderblok:'orderblock',orderblcok:'orderblock',
  islemn:'islem',islemnerisi:'islem onerisi',btuun:'butun',hepsni:'hepsini',nerde:'nerede'
}));
function near(a,b){
  if(Math.abs(a.length-b.length)>1)return false;
  let i=0;
  while(i<a.length&&a[i]===b[i])i++;
  if(a.length===b.length)return a.slice(i+1)===b.slice(i+1)||
    (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
  return a.length>b.length?a.slice(i+1)===b.slice(i):b.slice(i+1)===a.slice(i);
}
const protectedRequest=/\b(?:emir(?! blogu)|emri|alarm\w*|uyari\w*|izleme|takip|pozisyon\w*|hesap|gonder|satin|al|sat|buy|sell|order(?! block)|alert|pine|script|javascript|python)\b/;
const negative=/\b(?:degil|olmasin|istemiyorum|silme\w*|kaldirma\w*|temizleme\w*|cizme\w*|yapma\w*|gosterme\w*|kapatma\w*|acma\w*|gecme\w*|kurma\w*|ekleme\w*|gizleme\w*|etme\w*|dokunma|sakin|haric|disinda|except|not|dont|don t|without)\b/;
export function correctChartText(raw){
  const text=String(raw??'');
  if(protectedRequest.test(normalizeAdam(text))||negative.test(normalizeAdam(text)))return text;
  return text.replace(/[\p{L}\p{N}_]+/gu,word=>{
    if(/\d|_/.test(word))return word;
    const t=normalizeAdam(word);
    if(fixes.has(t))return fixes.get(t);
    if(t.length<5||t.length>17||vocabulary.includes(t)||word.toUpperCase()===word)return word;
    const hits=vocabulary.filter(candidate=>near(t,candidate));
    return hits.length===1?hits[0]:word;
  });
}

function followup(t,context){
  const {custom,overlay,lastEdit,plan}=context;
  if(plan&&/^(?:neden|neden bekle|niye bekle|neden bekliyoruz|neyi bekliyoruz|neden giris yok|neden islem yok|teyit ne zaman|neden teyit yok)$/.test(t))return {steps:[{kind:'levels',explain:true}]};
  if(/^(?:bunu|onu|sonuncuyu|son ekledigini)(?: grafikten)? (?:sil|kaldir|kapat|temizle)$/.test(t)){
    if(plan)return {issue:'context'};
    if(overlay)return {action:{kind:'clear',target:overlay==='both'?null:overlay}};
    if(lastEdit)return {action:{...lastEdit,enabled:false}};
    if(custom)return {action:{kind:'clearCustom',type:custom.type}};
    return {issue:'context'};
  }
  if(/^(?:bunu|onu|aynisini) (?:tekrar |yeniden )?(?:ciz|goster|grafige ciz)$/.test(t)){
    if(plan)return {steps:[{kind:'levels',plot:true}]};
    if(overlay)return {steps:[{kind:'structure',mode:overlay}]};
    if(lastEdit)return {action:lastEdit};
    if(custom)return {action:{kind:'custom',...custom}};
    return {issue:'context'};
  }
  const swap=t.match(/^(?:bunu|onu|aynisini|donemleri|periyotlari) (ema|sma)(?: ya| ye)? (?:yap|cevir|degistir)$/);
  const edit=t.match(/^(?:bunu|onu|donemleri|periyotlari) (?:(ema|sma) )?(\d{1,3})(?: (?:ve |ile )?(\d{1,3}))? (?:yap|olarak degistir|olarak kur)$/);
  if(!swap&&!edit)return null;
  if(!custom||lastEdit||overlay||plan)return {issue:'context'};
  const type=(swap?.[1]||edit?.[1]||custom.type).toUpperCase();
  const periods=edit?edit.slice(2).filter(Boolean).map(Number).sort((a,b)=>a-b):custom.periods.slice();
  if(periods.some(n=>n<2||n>200)||new Set(periods).size!==periods.length)return {issue:'period'};
  return {action:{kind:'custom',type,periods}};
}

// A sequence has at most one chart switch, one reversible layer edit and one final query.
function step(raw){
  const t=normalizeAdam(raw).replace(/^(?:(?:adam|bana|lutfen|simdi|grafikte|grafige) )+/,'');
  if(/^(?:(?:bunu|onu) )?(?:gecmiste )?(?:test et|backtest(?: yap)?|dene|sina)$/.test(t))
    return {kind:'testAverage',bps:null};
  const a=adamRequest(raw);
  if(a?.kind==='testAverage')return a;
  if(['toggle','group'].includes(a?.kind)&&a.id!=='levels')return a;
  if(a?.kind==='custom'&&/^(?:ema|sma) ?\d{1,3}(?: (?:ve |ile )?(?:(?:ema|sma) ?)?\d{1,3})?(?: kesisimi(?:ni)?)? (?:kur|ciz|ekle|olustur)$/.test(t))return a;
  if(a?.kind==='all'&&/^(?:tum|butun) (?:indikatorleri|gostergeleri|katmanlari) (?:kur|ekle|ac|ciz|goster)$/.test(t))return a;
  if(/^(?:ict|smc|ict (?:ve|ile) smc|smc (?:ve|ile) ict|order ?block|emir blogu|ob) (?:ciz|goster|isaretle|bul|nerede|nerde)$/.test(t))
    return {kind:'structure',mode:t.includes('ict')?t.includes('smc')?'both':'ict':t.startsWith('smc')?'smc':'ob'};
  if(/^(?:islem (?:onerisi|plani|fikri|senaryosu)|giris tp sl|giris sl tp)(?: (?:ver|goster|sun|ciz))?$/.test(t))
    return {kind:'levels',plot:t.endsWith(' ciz')};
  if(/^(?:analiz et|grafigi (?:yorumla|oku|analiz et)|yonu soyle|ozetle)$/.test(t))return {kind:'summary'};
  return null;
}
export function interpretDialogue(raw,context={},resolveMarket=()=>null){
  const text=correctChartText(raw).trim(),t=normalizeAdam(text);
  if(!t||text.length>700)return {text};
  const chainText=text.replace(/(^|\s)(?:açıp|acip|kurup|ekleyip|çizip|cizip)(?=\s)/giu,(_,space,offset,original)=>{
    const token=normalizeAdam(original.slice(offset).trim().split(/\s+/)[0]);
    return space+({acip:'ac',kurup:'kur',ekleyip:'ekle',cizip:'ciz'}[token]??token)+' sonra';
  });
  const pieces=chainText.split(/(?<=\b(?:kur|ekle|aç|ac|geç|gec|çiz|ciz|kapat|kaldır|kaldir|göster|goster|yap|oluştur|olustur|ver|et|sil|bul))\s*(?:[,;]\s*(?:(?:ve|sonra|ardından|ardindan|daha sonra)\s+)?|\s+(?:ve sonra|ve ardından|ve ardindan|ve|sonra|ardından|ardindan|daha sonra)\s+)/iu);
  if(pieces.length===1){
    if(protectedRequest.test(t)||negative.test(t)||/[;=%<>+-]|\d[.,]\d/.test(text))return {text};
    return followup(t,context)??{text};
  }
  if(pieces.length>3||protectedRequest.test(t)||negative.test(t)||/[=%<>]|\d[.,]\d|[-−]\s*\d/.test(text))return {issue:'chain'};
  if(pieces.length>1&&/^(?:bunu )?(?:grafikte |grafige )?(?:ciz|isaretle)$/.test(normalizeAdam(pieces.at(-1)))&&
    step(pieces.at(-2))?.kind==='levels'){
    pieces.pop();
    pieces[pieces.length-1]='islem plani ciz';
  }
  const steps=pieces.map(step);
  let target=null;
  if(!steps[0]){
    target=resolveMarket(pieces[0]);
    if(!['period','resolved'].includes(target?.kind))return {issue:'market'};
    steps.shift();
  }
  if(!steps.length||steps.some(x=>!x)||steps.length>2)return {issue:'chain'};
  const [first,last]=steps;
  const edits=['toggle','group','custom','all'];
  if(last&&edits.includes(last.kind)&&[first,last].every(x=>['toggle','group'].includes(x.kind)&&x.enabled===first.enabled)){
    return {target,steps:[{kind:'group',enabled:first.enabled,ids:[...new Set(steps.flatMap(x=>x.ids??[x.id]))]}]};
  }
  if(last&&(!edits.includes(first.kind)||edits.includes(last.kind)||last.kind==='testAverage'&&
    (first.kind!=='custom'||last.type&&(first.type!==last.type||String(first.periods)!==String(last.periods)))))return {issue:'chain'};
  if(target&&first.kind==='testAverage'&&!first.type)return {issue:'context'};
  return {target,steps};
}
