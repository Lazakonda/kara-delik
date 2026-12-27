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
  if(typeof input!=='string'||input.length>160||/["“”‘’«»`\r\n;:]/u.test(input))return false;
  if(/^['’]|['’]$/.test(input.trim()))return false;
  const key=normalize(input).replace(/^(?:(?:adam|lutfen|peki|bi|bir|abi|ya|hadi) )+/,'')
    .replace(/ (?:lutfen|please)$/,'').replace(/ (?:bi|bir) bak$/,' bak')
    .replace(/\bgecmse\b/g,'gecmise').replace(/\b(?:bactest|baktest|back test)\b/g,'backtest');
  const q=key;
  if(/^(?:(?:bunu|buna|suna|bunun|su|bu|bu plani|bu plana|bu kurulumu|bu isleme|bu islemi|son plani|son plana|son kurulumu) )?(?:(?:gecmise|gecmisteki benzerlerine|gecmis verilere|eski mumlara|eskiden ayni yerlere|gecmiste ayni yerlere) (?:bk|bak|baksana|bakar misin|bakabilir misin|bakalim)|(?:eskiden|gecmiste|daha once)(?: boyle olunca| ayni yerde| buna benzer durumlarda)? ne (?:olmus|oldu|oluyordu)|(?:daha once |gecmiste )?benzeri (?:olmus mu|var mi)|(?:eski mumlarda|gecmiste|gecmis veride) (?:dene|test et)|(?:(?:bir|bi) )?backtest (?:at|yap|atsana|atar misin|yapar misin)|benzerlerini (?:ara|bul|tara)|gecmisteki hedef orani (?:ne|kac))$/.test(q)||
       /^(?:check the past|backtest (?:this|it)|what happened (?:before|in similar setups))$/.test(q))return true;
  return /^(?:gecmise bakip (?:soyle|hesapla)|eskiden (?:ayni|benzer) yer(?:e|lere|lerde) (?:bak|ne olmus)|eskiden boyle olunca nereye gitmis|(?:bunun|bu planin|bu kurulumun) benzeri (?:daha once )?olmus mu|bu kurulum gecmiste calismis mi|look at similar past setups|backtest this plan)$/.test(q);
}
export function isAdamAnalogMethod(input){
  if(typeof input!=='string'||input.length>150||/["“”‘’'«»\x60\r\n;:]/u.test(input))return false;
  const q=normalize(input).replace(/^(?:(?:adam|lutfen|peki) )+/,'');
  return /^(?:neden boyle hesapladin|(?:bu )?orani (?:nasil|neye gore) hesapladin|benzerligi nasil (?:hesapladin|olctun)|payda (?:ne|kac|nasil olustu)|hangi ornekleri saydin|how did you calculate (?:this|that))$/.test(q);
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

export function formatAdamHistoricalAnalogs(reference,result,{phrase,format,time,percent,method=false,compact=false}){
  const t=phrase,heading=[reference.symbol,reference.period+t('m',' dk'),reference.provider].join(' · ');
  if(!result)return [heading,t('I could not verify the candles or rules for that plan. No rate calculated.',
    'Bu planın mumlarını veya kurallarını doğrulayamadım. Oran hesaplamadım.')].join('\n');
  const {counts:c,total,finished,rate,firstClose,lastClose,barCount}=result;
  const countText=Number.isInteger(result.triggered)?
    ' · '+result.triggered+t(' triggered',' tetik')+' · '+result.filled+t(' simulated fills',' simüle giriş'):'';
  const rates=rate===null||!finished?null:[c.target,c.stop,c.timeLimit].map(n=>percent(n/finished));
  const show=(n,i)=>n+(rates?' ('+rates[i]+')':'');
  const denominator=t('Rate denominator: target + stop + fully observed time limit. No trigger, cancellation, ambiguous order and incomplete follow-up are excluded.',
    'Oranın paydası hedef + stop + tam izlenmiş süre dolumu. Girişsiz, iptal, sırası belirsiz ve takibi eksik örnekler hariç.');
  if(method)return [heading,
    t('Same rule, side and trend. Each setup uses its own 24 closes. Tolerance per ATR-scaled distance is the larger of 0.20 and 0.45 times the reference distance.',
      'Her adayın seviyelerini o günkü 24 kapanıştan hesapladım. Kural, yön ve eğilim aynı olmalı. Her mesafede 0,20 ATR ile referans mesafesinin 0,45 katından büyük olanı sınır aldım.'),
    t('After a confirmed close, simulate the next open only between stop and target. Non-overlapping follow-up from setup, bars: ',
      'Kapanış tetiğinden sonraki açılış yalnız stop ile hedef arasındaysa giriş sayılır. Kurulumdan itibaren çakışmayan takip süresi ')+reference.horizon+t('.',' mum.'),
    t('Denominator ','Payda ')+c.target+' + '+c.stop+' + '+c.timeLimit+' = '+finished+'. '+denominator,
    t('Minimum 20 measurable entries.','Oran için en az 20 belirli sonuç gerekir.'),analogComparisonLine(result,t,percent,format)].filter(Boolean).join('\n');
  const range=t('Historical matches','Geçmiş benzerlik')+' · '+barCount+t(' closed candles',' kapanmış mum')+
    ' · '+time(firstClose)+' → '+time(lastClose);
  const criteria=t('Same setup, side and trend. Trigger, risk and target distances are scaled by ATR.',
    'Aynı kurulum, yön ve eğilim. Tetik, risk ve hedef mesafeleri ATR’ye göre karşılaştırıldı.');
  if(compact&&!total)return [heading,range,t('No matching setups. No rate calculated.',
    'Benzer kurulum bulamadım. Oran hesaplamadım.'),criteria].join('\n');
  const excluded=[[t('No trigger','Tetik yok'),c.noTrigger],[t('Cancelled','İptal'),c.cancelled],
    [t('No fill','Dolum yok'),c.unfilled??0],[t('Ambiguous','Belirsiz'),c.ambiguous],
    [t('Incomplete','Takip eksik'),c.incomplete]].filter(([,n])=>!compact||n>0);
  return [heading,range,
    total+t(' similar cases',' benzer durum')+countText+' · '+finished+t(' measurable entries',' sonucu ölçülen giriş'),
    [t('Target ','Hedef ')+show(c.target,0),t('Stop ','Stop ')+show(c.stop,1),t('Time limit ','Süre dolumu ')+show(c.timeLimit,2)].join(' · '),
    excluded.map(([label,n])=>label+' '+n).join(' · '),
    rate===null?t('Too few measurable entries to show a rate.','Oran vermek için sonucu ölçülen giriş sayısı az.'):
      compact?'':t('Historical target rate: ','Geçmişte hedefe ulaşma oranı: ')+percent(rate)+
        ' ('+format(c.target)+' / '+format(finished)+').',
    compact?'':denominator,
    compact?'':analogComparisonLine(result,t,percent,format),
    criteria+' '+t('Historical simulation only. No current probability or real fill is implied.',
      'Geçmiş simülasyon bugünkü başarı olasılığını veya gerçek dolumu göstermez.'),
  ].filter(Boolean).join('\n');
}
