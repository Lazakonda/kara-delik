const styles=[
  {id:'scalp',interval:'5',labels:['Scalp · 5 min','Scalp · 5 dk'],
    match:/\b(?:scalp\w*|skalp\w*)\b/},
  {id:'day',interval:'60',labels:['Day trade · 1 h','Gün içi · 1 saat'],
    match:/\b(?:day\s*(?:trade\w*|trading|tarde\w*)|gun\s*ici\w*)\b/},
  {id:'swing',interval:'240',labels:['Swing · 4 h','Swing · 4 saat'],
    match:/\bswing\w*\b/},
];
const terms=input=>String(input??'').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu,'')
  .replace(/ı/g,'i').replace(/[^a-z0-9]+/g,' ').trim();
const request=/\b(?:islem\w*|trade|daytrade|senaryo\w*|plan\w*|entry|tp|sl|kurulum\w*|setup|analiz)\b/;
const negative=/\b(?:degil|istemiyorum|isteme|cizme\w*|isaretleme\w*|dont|do not|without)\b/;
const definition=/\b(?:nedir|ne demek|farki ne|kiyasla|what is|compare|meaning)\b/;
export function readAdamTradeStyle(input){
  const text=terms(input),matches=styles.filter(style=>style.match.test(text));
  if(!matches.length||negative.test(text)||definition.test(text)||!request.test(text))return null;
  if(matches.length>1)return {kind:'choose'};
  const {id,interval,labels}=matches[0];
  return {kind:'style',id,interval,labels};
}

export function readAdamStyleInterval(input){
  const text=terms(input);
  const options=[
    ['5',/\b(?:m5|5 ?(?:m|dk|dakika\w*))\b/],
    ['60',/\b(?:h1|1 ?(?:h|sa|saat\w*)|60 ?(?:m|dk|dakika\w*))\b/],
    ['240',/\b(?:h4|4 ?(?:h|sa|saat\w*)|240 ?(?:m|dk|dakika\w*))\b/],
  ];
  const matches=options.filter(([,regex])=>regex.test(text)).map(([interval])=>interval);
  return matches.length>1?'ambiguous':matches[0]??null;
}
export function isAdamStyleDraw(input){
  const text=terms(input);
  return !negative.test(text)&&/\b(?:grafikte|grafik uzerinde|grafige|on (?:the )?chart)\b/.test(text)&&
    /\b(?:ciz|cizer misin|cizsin|isaretle|draw|plot)\b/.test(text);
}
