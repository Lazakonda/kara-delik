import {describeFvgEvidence,describeFvgTimeline} from './adam-fvg-evidence.js?v=99543';

const filledPhrases=['bu fvg doldu mu','bu fvg dolmuş mu','o fvg doldu mu','fvg doldu mu',
  'did this fvg fill','has this fvg filled','is this fvg filled'];
const contactPhrases=['bu fvg ye temas oldu mu','bu fvg temas aldı mı','bu fvg ye dokundu mu',
  'fiyat bu fvg ye dokundu mu','did price touch this fvg','was this fvg touched'];
const firstPhrases=['bu fvg ye ilk ne zaman dokundu','bu fvg ye ilk temas ne zaman','bu fvg ilk temas',
  'fvg ilk temas ne zaman','bu fvg ye kaç mum sonra dokundu','fvg ye kaç mum sonra temas oldu',
  'when was this fvg first touched','when did price first touch this fvg','how many candles until this fvg was touched'];
const normalize=value=>String(value??'').trim().toLocaleLowerCase('tr-TR').replace(/ı/g,'i')
  .normalize('NFD').replace(/\p{M}/gu,'').replace(/['’‘]/gu,' ')
  .replace(/^[¿¡]+|[?!.,…]+$/gu,'').replace(/\s+/gu,' ').trim();
const [filled,contact,first]=[filledPhrases,contactPhrases,firstPhrases].map(list=>new Set(list.map(normalize)));
const natural={
  filled:/^(?:(?:tam|tamamen) )?(?:doldu mu|dolmus mu|kapandi mi|kapanmis mi)$/,
  contact:/^(?:fiyat )?(?:temas etti mi|temas oldu mu|temas var mi|temas aldi mi|dokundu mu|degdi mi)$/,
  'first-touch':/^(?:ilk temas (?:ne zaman|hangi mumda)(?: oldu)?|(?:ilk )?(?:ne zaman|hangi mumda) (?:dokundu|degdi|temas etti)|kac mum sonra (?:dokundu|degdi|temas etti|temas oldu))$/
};
export function readAdamListedFvgFirstTouch(input){
  const text=normalize(input).replace(/^(?:peki|lutfen|please) +/u,'');
  const match=/^(?:(?:listedeki|listede) )?([1-3])[.]? fvg(?: ?ye| nin)? (?:ilk ne zaman (?:dokundu|degdi)|ilk temas(?:i)? (?:ne zaman|hangi mumda)(?: oldu)?)$/.exec(text)||
    /^when (?:was fvg ([1-3]) first touched|did price first touch fvg ([1-3]))(?: (?:on|in) the list)?$/.exec(text);
  return match?Number(match[1]??match[2]):null;
}
export function readAdamFvgFollowup(input,{hasFocus=false}={}){
  const text=normalize(input).replace(/^(?:peki ya|peki|ya) *,? +/u,'');
  if(readAdamListedFvgFirstTouch(text))return 'listed-first-touch';
  if(filled.has(text))return 'filled';
  if(contact.has(text))return 'contact';
  if(first.has(text))return 'first-touch';
  const named=/^(?:(?:bu|o) )?fvg(?: ?(?:ye|yi))? (.+)$/.exec(text);
  const rest=named?.[1]??(hasFocus?text.replace(/^(?:buna|ona|bu bolgeye|o bolgeye) /,''):null);
  if(!rest)return null;
  for(const [kind,pattern] of Object.entries(natural))if(pattern.test(rest))return kind;
  return null;
}

const signature=(bars,index)=>JSON.stringify(bars.slice(index,index+3).map(bar=>bar?.slice(0,5)));
export function pinAdamFvgFollowup(scope,mark,bars,cadence){
  const evidence=scope&&describeFvgEvidence(mark,bars,cadence);
  if(!evidence)return null;
  const index=mark[3],first=bars[index][0],third=bars[index+2][0];
  return {scope,first,third,lower:mark[4],upper:mark[1],side:evidence.side,signature:signature(bars,index)};
}

export function recheckAdamFvgFollowup(pin,scope,bars,cadence,{timeline=false}={}){
  if(!pin||!scope||pin.scope!==scope||!Array.isArray(bars))return null;
  const index=bars.findIndex(bar=>bar?.[0]===pin.first);
  if(index<0||bars[index+2]?.[0]!==pin.third||signature(bars,index)!==pin.signature)return null;
  const inspect=timeline?describeFvgTimeline:describeFvgEvidence;
  const evidence=inspect(['fvg',pin.upper,'FVG',index,pin.lower],bars,cadence);
  return evidence?.side===pin.side?evidence:null;
}

export function formatAdamFvgFirstTouch(evidence,{phrase,time}){
  const hit=evidence?.firstTouch;
  if(hit){
    const suffix=hit.barsAfter===null?phrase(
      'Some candles before this contact are missing; the exact candle count is unknown.',
      'Temastan önce mum boşluğu var; kaç mum sonra olduğu kesin değil.'):
      phrase('Closed candles after formation: ','Oluşumdan sonraki kapanmış mum sayısı: ')+hit.barsAfter;
    const label=hit.barsAfter===null?phrase(
      'First contact seen in the loaded data, candle close: ',
      'Yüklü veride görülen ilk temas mumunun kapanışı: '):
      phrase('First contact candle close: ','İlk temas mumunun kapanışı: ');
    return label+time(hit.closedAt)+'\n'+suffix;
  }
  if(evidence?.closedAfter===0)return phrase('No closed candle after this FVG has loaded yet.',
    'Bu FVG oluştuktan sonra henüz kapanmış mum yüklenmedi.');
  if(evidence?.touch==='no-touch')return phrase('No contact in the checked closed candles.',
    'Kontrol edilen kapanmış mumlarda temas yok.');
  return phrase('A first contact could not be verified from the loaded candles.',
    'Yüklenen mumlardan ilk temas doğrulanamadı.');
}
