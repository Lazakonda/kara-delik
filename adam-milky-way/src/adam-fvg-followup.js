import {describeFvgEvidence,describeFvgTimeline} from './adam-fvg-evidence.js?v=99543';

const filled=new Set(['bu fvg doldu mu','bu fvg dolmuş mu','o fvg doldu mu','fvg doldu mu',
  'did this fvg fill','has this fvg filled','is this fvg filled']);
const contact=new Set(['bu fvg ye temas oldu mu','bu fvg temas aldı mı','bu fvg ye dokundu mu',
  'fiyat bu fvg ye dokundu mu','did price touch this fvg','was this fvg touched']);
const first=new Set(['bu fvg ye ilk ne zaman dokundu','bu fvg ye ilk temas ne zaman','bu fvg ilk temas',
  'fvg ilk temas ne zaman','bu fvg ye kaç mum sonra dokundu','fvg ye kaç mum sonra temas oldu',
  'when was this fvg first touched','when did price first touch this fvg','how many candles until this fvg was touched']);
export function readAdamFvgFollowup(input){
  const text=String(input??'').toLocaleLowerCase('tr-TR').normalize('NFC')
    .replace(/['’]/gu,' ').replace(/[?!.,]+$/u,'').trim().replace(/\s+/gu,' ');
  return filled.has(text)?'filled':contact.has(text)?'contact':first.has(text)?'first-touch':null;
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
