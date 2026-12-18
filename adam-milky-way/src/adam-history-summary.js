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
