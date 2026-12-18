// Read-only explanation of the proof behind an existing chart mark.
export function explainAdamMark({study,mark,fvg,structure,phrase,priceText}={}){
 if(typeof phrase!=='function'||typeof priceText!=='function')return '';
 if(study==='fvg'){
    const upper=mark?.[1],lower=mark?.[4];
    if(!fvg||!['up','down'].includes(fvg.side)||!Number.isFinite(lower)||!Number.isFinite(upper)||lower>=upper)
      return phrase('The zone is defined by the first and third candles. Those boundaries could not be verified here.',
        'FVG bandını ilk ve üçüncü mum belirler. Bu işaretin sınırlarını burada teyit edemedim.');
    return fvg.side==='up'?
      phrase('Why this mark? The first candle high ('+priceText(lower)+') is below the third candle low ('+priceText(upper)+').',
        'Neden bu işaret? İlk mumun tepesi ('+priceText(lower)+'), üçüncü mumun dibinin ('+priceText(upper)+') altında.') :
      phrase('Why this mark? The first candle low ('+priceText(upper)+') is above the third candle high ('+priceText(lower)+').',
        'Neden bu işaret? İlk mumun dibi ('+priceText(upper)+'), üçüncü mumun tepesinin ('+priceText(lower)+') üstünde.');
 }
 if(study==='breaks'){
    if(!structure||![structure.previousClose,structure.close,structure.level].every(Number.isFinite))
      return phrase('A wick alone is not a confirmed break. I could not verify consecutive closes for this mark.',
        'Fitil tek başına kırılımı teyit etmez. Bu işaret için ardışık kapanışları doğrulayamadım.');
    const a=priceText(structure.previousClose),b=priceText(structure.close),level=priceText(structure.level);
    return phrase('Why this mark? The close went from '+a+' to '+b+', beyond '+level+'. A wick alone would not count.',
      'Neden bu işaret? Kapanış '+a+' seviyesinden '+b+' seviyesine geldi ve '+level+' eşiğinin öte tarafında kapandı. Fitil tek başına yeterli değil.');
 }
 return '';
}
