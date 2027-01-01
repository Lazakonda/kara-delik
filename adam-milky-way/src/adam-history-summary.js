import {evidenceWilson95} from './scenario-evidence.js?v=99958';

// Existing historical card data only. This module never runs a test.
const normalize=value=>String(value??'').toLocaleLowerCase('tr').replaceAll('ı','i')
  .normalize('NFD').replace(/\p{M}/gu,'').split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(' ');
export function isAdamHistorySummary(input){
 const key=normalize(input).replace(/^adam /,'');
 return /^(?:(?:gecmis test|backtest|gecmis dogrulama) (?:ozeti|sonucu|sonuclari)|(?:historical test|backtest|validation) (?:summary|results))(?: (?:goster|gosterir misin|please))?$/.test(key);
}
export function adamReviewStats(result){
 if(!result)return null;
 const {total,resolved,meanNet,counts}=result;
 if(!Number.isSafeInteger(total)||total<0||!Number.isSafeInteger(resolved)||resolved<0||resolved>total)return null;
 const keys=['target','stop','open','untriggered','ambiguous'];
 if(!counts||!keys.every(k=>Number.isSafeInteger(counts[k])&&counts[k]>=0))return null;
 if(keys.reduce((sum,k)=>sum+counts[k],0)!==total||counts.target+counts.stop!==resolved)return null;
 // Do not replace null/invalid return with 0R.
 return {total,resolved,meanNet:resolved&&Number.isFinite(meanNet)?meanNet:null,counts:Object.fromEntries(keys.map(k=>[k,counts[k]]))};
}

export function formatAdamReviewSummary({stats,context,costs,horizon,mode,side,phrase,format}){
 if(!stats||typeof phrase!=='function'||typeof format!=='function')return '';
 const {counts,total,resolved,meanNet}=stats;
 const heading=context+' · '+mode+' · '+side+' · '+horizon+phrase(' candle window',' mumluk pencere');
 if(!total)return [heading,phrase('No usable historical examples in the loaded candles.','Yüklenen mumlarda kullanılabilir geçmiş örnek yok.'),costs].join('\n');
 const body=total+phrase(' historical examples',' geçmiş örnek')+' · '+
   resolved+phrase(' resolved',' sonuçlanan')+' · '+[
    phrase('Target ','Hedef ')+counts.target,phrase('Invalidated ','Geçersiz ')+counts.stop,
    phrase('No trigger ','Tetiklenmedi ')+counts.untriggered,phrase('Unresolved ','Sonuçlanmadı ')+counts.open,
    phrase('Ambiguous ','Belirsiz ')+counts.ambiguous,
   ].join(' · ');
 const sample=resolved<20?phrase('Small resolved sample; no net average shown.','Sonuçlanan örnek az; net ortalama gösterilmiyor.'):
   meanNet===null?'':phrase('Estimated net mean: ','Tahmini net ortalama: ')+format(meanNet)+'R';
 return [heading,body,costs,sample,phrase('Existing closed-candle simulation; no new test was started.','Mevcut kapanmış mum simülasyonu; yeni test başlatılmadı.')].filter(Boolean).join('\n');
}

// A closed, read-only command family. Do not infer a replay or chart action.
export function isAdamHistoricalAnalogs(input){
  if(typeof input!=='string'||input.length>160||/["'“”‘’«»„‟‹›「」『』`\r\n;:]/u.test(input))return false;
  const key=normalize(input).replace(/^(?:(?:adam|lutfen|please|peki|bi|bir) )+/,'')
    .replace(/ (?:lutfen|please)$/,'');
  // Natural requests for a prior setup's evidence are still read-only and
  // belong only to the saved plan on the exact active chart.
  if(/^bu (?:planin|kurulumun) gecmisine (?:bak|baksana|bakar misin|bakabilir misin)$/.test(key))return true;
  if(/^bu (?:plani|kurulumu) (?:gecmiste test et|eski mumlarda dene|backtest (?:et|yap))$/.test(key))return true;
  if(/^(?:daha once )?(?:ayni|benzer) (?:kurulumlarda|durumlarda|yerlerde) ne olmus$/.test(key))return true;
  if(/^what happened in similar (?:setups|situations)(?: before)?$/.test(key))return true;
  if(/^(?:check the history of this (?:plan|setup)|backtest this setup|how did this (?:plan|setup) perform in the past)$/.test(key))return true;
  if(/^(?:gecmiste (?:ayni|benzer) (?:yerlerde|durumlarda) ne olmus|eski grafikte benzer yerleri kontrol et|daha once boyle olunca ne olmus|bu (?:plan|kurulum) gecmiste nasil calismis|benzer gecmis ornekleri bul|(?:suna|buna|bu plana|bunu) backtest et|check similar historical setups|how did this plan work in the past)$/.test(key))return true;
  return /^(?:gecmise (?:bak|bk|baksana|bakar misin|bakabilir misin)|gecmise bakip (?:soyle|hesapla)|eski mumlara bak|eskiden (?:(?:ayni|benzer) yer(?:e|lere|lerde) (?:bak|ne olmus)|boyle olunca (?:ne olmus|nereye gitmis)|ne olmus)|(?:bunun|bu planin|bu kurulumun) benzeri (?:daha once )?olmus mu|bu kurulum gecmiste calismis mi|bunu eski mumlarda dene|(?:(?:suna|buna|bu plana|bunu) )?(?:(?:bir|bi) )?backtest (?:at|yap)|look at similar past setups|backtest this plan)$/.test(key);
}

function analogComparisonLine(result,t,percent,format){
  const c=result.comparison;
  if(!c)return '';
  if(c.rate===null)return t(
    'Too few measurable entries in either the similar or comparison group; no comparison rate.',
    'Benzer veya kıyas grubunda sonucu ölçülen giriş az; kıyas oranı gösterilmiyor.');
  const points=Math.round(c.difference*10000)/100;
  const delta=(points>0?'+':'')+format(points)+t(' percentage points',' yüzde puan');
  const note=c.sensitivity==='changes'?t('Direction changes at nearby similarity thresholds.',
    'Yakın benzerlik eşiklerinde farkın yönü değişiyor.'):
    c.sensitivity==='insufficient'?t('Nearby thresholds lack enough examples for a stability check.',
      'Yakın eşiklerde sağlamlık kontrolüne yetecek örnek yok.'):
    c.difference<=0?t('No higher historical target rate observed.','Geçmiş örneklerde daha yüksek hedef oranı görülmedi.'):
    t('Observed difference only; not a verified trading edge.','Bu yalnız gözlenen fark; doğrulanmış işlem avantajı değil.');
  return t('Other eligible cases (same rule, direction and trend): ','Diğer uygun örnekler (aynı kural, yön ve trend): ')+
    percent(c.rate)+' ('+format(c.counts.target)+' / '+format(c.finished)+') · '+delta+'. '+note;
}

export function formatAdamHistoricalAnalogs(reference,result,{phrase,format,time,percent}){
  const t=phrase,heading=[reference.symbol,reference.period+t('m',' dk'),reference.provider].join(' · ');
  if(!result)return [heading,t('I could not verify the candles or rules for that plan. No rate calculated.',
    'Bu planın mumlarını veya kurallarını doğrulayamadım. Oran hesaplamadım.')].join('\n');
  const {counts:c,total,finished,rate,firstClose,lastClose,barCount}=result;
  // A descriptive interval reveals how imprecise the observed proportion is.
  // The sample's serial dependence is not estimated; this is not a forecast.
  const bounds=Number.isFinite(rate)&&finished>=20?evidenceWilson95(c.target,finished):null;
  const referenceClose=reference.closeTime+reference.cadence;
  const context=Number.isSafeInteger(referenceClose)&&Number.isSafeInteger(reference.horizon)&&reference.horizon>0?
    t('Reference close: ','Referans kapanış: ')+time(referenceClose)+' · '+reference.horizon+
      t(' candle follow-up',' mumluk takip'):'';
  return [heading,context,t('Historical matches','Geçmiş benzerlik')+' · '+barCount+t(' loaded closed candles',' yüklü kapanmış mum')+
      ' · '+time(firstClose)+' → '+time(lastClose),
    total+t(' similar cases',' benzer durum')+' · '+finished+t(' measurable entries',' sonucu ölçülen giriş'),
    [t('Target ','Hedef ')+c.target,t('Stop ','Stop ')+c.stop,t('Time limit ','Süre dolumu ')+c.timeLimit].join(' · '),
    [t('No trigger ','Tetik yok ')+c.noTrigger,t('Cancelled before entry ','Girişten önce iptal ')+c.cancelled,
      t('Ambiguous ','Belirsiz ')+c.ambiguous,t('Incomplete follow-up ','Takip eksik ')+c.incomplete].join(' · '),
    rate===null?t('Too few measurable entries to show a rate.','Oran vermek için sonucu ölçülen giriş sayısı az.'):
      t('Historical target rate: ','Geçmişte hedefe ulaşma oranı: ')+percent(rate)+
        ' ('+format(c.target)+' / '+format(finished)+').',
    bounds?t('Approximate 95% Wilson sample interval: ','Yaklaşık %95 Wilson örneklem aralığı: ')+
      percent(bounds[0])+' – '+percent(bounds[1])+t(' (assumes independent examples; market dependence is not modeled).',
        ' (bağımsız örnek varsayımı; piyasa bağımlılığı ölçülmedi).'):'',
    t('Rate denominator: target + stop + fully observed time limit. No trigger, cancellation, ambiguous order and incomplete follow-up are excluded.',
      'Oranın paydası: hedef + stop + tam izlenmiş süre dolumu. Tetiklenmeyen, iptal, sırası belirsiz ve takibi eksik örnekler hariç.'),
    analogComparisonLine(result,t,percent,format),
    t('Same setup, side and trend class; similar ATR-scaled trigger, stop and target distances. Historical simulation, not today’s chance or a real fill.',
      'Aynı kurulum, yön ve trend sınıfı; ATR’ye göre benzer tetik, stop ve hedef mesafeleri. Geçmiş simülasyon, bugünkü ihtimal veya gerçek dolum değil.'),
  ].filter(Boolean).join('\n');
}
