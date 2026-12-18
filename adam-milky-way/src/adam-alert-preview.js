// Intent draft only; does not touch an alert panel or create a notification.
const normal=input=>String(input??'').normalize('NFKC').toLocaleLowerCase('tr')
 .replace(/ı/g,'i').normalize('NFD').replace(/\p{M}/gu,'').trim();
export function parseExplicitAlarmPrice(text){
 const raw=String(text??'').trim();
 if(!/^\d{1,12}(?:[.,]\d{1,8})?$/.test(raw))return {kind:'invalid'};
 const [whole,fraction]=raw.split(/[.,]/);
 if(fraction?.length===3&&Number(whole)>=1&&whole.length<=3)return {kind:'ambiguous'};
 const value=Number(raw.replace(',','.'));
 return Number.isFinite(value)&&value>0?{kind:'price',value,asInput:raw.replace(',','.') }:{kind:'invalid'};
}
const up=new Set(['ustu','uzeri','ustune','uzerine','ustunde','uzerinde','ustunden','yukari']);
const down=new Set(['alti','altina','altinda','altindan','asagi']);
export function readAdamAlertDraft(input){
 const s=normal(input);
 if(!s||s.length>180||/[<>]/.test(s))return null;
 const trimmed=s.replace(/[!?]+$/,'').trim().replace(/\s+/g,' ');
 const hit=/^(?:fiyat )?(\d+(?:[.,]\d+)*)(?:['’](?:te|ta|ye|ya|e|a|yi|i))? (ustu|uzeri|ustune|uzerine|ustunde|uzerinde|ustunden|yukari|alti|altina|altinda|altindan|asagi)(?: (mum kapanisinda|kapanista|temasta))? (?:fiyat )?(?:alarmi kur|alarm kur|uyar|beni uyar)$/.exec(trimmed);
 if(!hit)return null;
 const price=parseExplicitAlarmPrice(hit[1]);
 if(price.kind!=='price')return {kind:price.kind==='ambiguous'?'ambiguous-price':'invalid-price'};
 const known={level:price.value,asInput:price.asInput,direction:up.has(hit[2])?'up':down.has(hit[2])?'down':null};
 if(!hit[3])return {kind:'needs-mode',...known};
 return {kind:'draft',...known,mode:hit[3]==='temasta'?'touch':'close'};
}

const marketKey=value=>normal(value).replace(/[^a-z0-9]/g,'');
export function readScopedAdamAlertDraft(input,instruments=[]){
 const direct=readAdamAlertDraft(input);
 if(direct)return direct;
 const text=normal(input);
 if(text.length>180)return null;
 const match=/^([a-z0-9][a-z0-9 /.&-]{0,40}) icin (.+)$/.exec(text);
 if(!match)return null;
 const request=readAdamAlertDraft(match[2]);
 if(!request)return null;
 const key=marketKey(match[1]);
 if(!key||!Array.isArray(instruments))return {kind:'symbol-unknown'};
 const exact=instruments.filter(item=>[item?.name,item?.code].some(v=>v&&marketKey(v)===key));
 const matches=exact.length?exact:instruments.filter(item=>Array.isArray(item?.aliases)&&item.aliases.some(v=>v&&marketKey(v)===key));
 if(matches.length!==1||!matches[0].name)return {kind:matches.length?'symbol-ambiguous':'symbol-unknown'};
 return {...request,requestedSymbol:matches[0].name};
}
export function readAdamAlertModeReply(input){
 const reply=normal(input).replace(/[.!?]+$/,'').trim().replace(/\s+/g,' ');
 if(['mum kapanisinda','mum kapanisi','kapanista','on candle close'].includes(reply))return 'close';
 if(['temasta','dokununca','on touch'].includes(reply))return 'touch';
 if(['iptal','iptal et','alarm taslagini iptal et','cancel'].includes(reply))return 'cancel';
 return null;
}
export function finishAdamAlertMode(pending,mode){
 if(pending?.kind!=='needs-mode'||!['touch','close'].includes(mode))return null;
 const {level,asInput,direction}=pending;
 if(!Number.isFinite(level)||level<=0||typeof asInput!=='string'||Number(asInput)!==level||
    !['up','down'].includes(direction))return null;
 return {kind:'draft',level,asInput,direction,mode,...(pending.requestedSymbol?{requestedSymbol:pending.requestedSymbol}:{})};
}
export function evaluateAdamAlertDraft(draft,scope,status){
 if(draft?.requestedSymbol&&draft.requestedSymbol!==scope?.symbol)return {
   kind:'symbol-mismatch',symbol:draft.requestedSymbol,active:scope?.symbol??null};
 if(!draft||!['draft','needs-mode'].includes(draft.kind))return {kind:draft?.kind??'unavailable'};
 if(!scope?.symbol||!scope?.interval||!['biquote','Kraken'].includes(scope?.source)||
    !Number.isFinite(draft.level)||draft.level<=0||!['up','down'].includes(draft.direction)||
    draft.kind==='draft'&&!['touch','close'].includes(draft.mode))return {kind:'unavailable'};
 if(draft.mode==='touch'&&scope.source!=='biquote')return {kind:'touch-unsupported'};
 if(status?.kind==='other'||status?.kind==='armed'||status?.kind==='fired'||status?.kind==='paused')return {kind:'existing'};
 if(status?.kind!=='none')return {kind:'unavailable'};
 if(draft.kind==='needs-mode')return {kind:'needs-mode'};
 return {kind:'preview',symbol:scope.symbol,interval:scope.interval,source:scope.source,
   level:draft.level,direction:draft.direction,mode:draft.mode};
}
export function formatAdamAlertDraft(result,{phrase=en=>en,price=String}={}){
 const lines={
  'symbol-unknown':phrase('I could not verify that symbol. Use its full code.','Sembolü doğrulayamadım. Tam sembol koduyla yaz.'),
  'symbol-ambiguous':phrase('The name matches more than one symbol. Use the full pair.','Ad birden fazla sembolle eşleşiyor. Tam parite kodunu yaz.'),
  'ambiguous-price':phrase('Use a price without a thousands separator, for example 43800 or 43800,25.','Fiyatı binlik ayırıcı olmadan yaz. Örneğin 43800 veya 43800,25.'),
  'invalid-price':phrase('Enter one positive price without thousands separators.','Binlik ayırıcı olmadan tek bir pozitif fiyat yaz.'),
  'needs-mode':phrase('Which trigger? Reply “on candle close” or “on touch”.','Mum kapanışında mı, temasta mı? Yalnız koşulu yazabilirsin.'),
  'touch-unsupported':phrase('This source does not support touch alarms. You can ask for a candle-close preview.','Bu kaynak temasta alarmı desteklemiyor. Mum kapanışında ön izleme isteyebilirsin.'),
  'existing':phrase('There is already an alarm. I did not replace it.','Bir alarm zaten var. Yerine yenisini koymadım.'),
  'unavailable':phrase('A price-alarm preview cannot be verified for this view.','Bu görünümde fiyat alarmı ön izlemesi doğrulanamadı.')
 };
 const notCreated=phrase('No alarm was created.','Alarm kurulmadı.');
 if(result?.kind==='symbol-mismatch')return [
   phrase('Requested chart: ','İstenen grafik: ')+result.symbol+(result.active?' · '+phrase('Active: ','Açık grafik: ')+result.active:''),
   phrase('Open the requested chart and ask again.','İstenen grafiği açıp yeniden sor.'),notCreated];
 if(result?.kind!=='preview')return [lines[result?.kind]??lines.unavailable,notCreated];
 const mode=result.mode==='close'?phrase('On candle close','Mum kapanışında'):phrase('On touch','Temasta');
 const direction=result.direction==='up'?phrase('Upwards','Yukarı'):phrase('Downwards','Aşağı');
 return [phrase('Price alarm preview','Fiyat alarmı ön izlemesi'),
   [result.symbol,result.interval+phrase('m',' dk'),result.source].join(' · '),
   [price(result.level),direction,mode].join(' · '),notCreated,
   phrase('One shot, only while this chart is open and active.','Tek seferlik; yalnız bu grafik açık ve etkin kalırken çalışır.')];
}
