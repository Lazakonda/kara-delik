import { parseQuickCommand } from './quick-reading.js?v=54';

export const wordsForIntent = text => String(text ?? '').slice(0,440).toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i').replace(/['’]/g,' ')
  .replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');

const actualNegation = /\b(?:yapma|acma|kapatma|yenileme|degistirme|kiyaslama|karsilastirma|gosterme|girme|verme|etme|donme|alma|satma|not|never|don t|do not)\b/;
const execution = /\b(?:emir\w*|pozisyon\w*|lot|long|short|order|position|trade)\b/;
const submit = /\b(?:ac|gir|ver|olustur|gonder|iptal|kapat|place|execute|open|cancel|close|market buy|market sell)\b/;
const tradeDirect = /^(?:(?:simdi|hemen|piyasadan) )?(?:[0-9]+ (?:adet|tane) )?(?:[a-z0-9/]+ ?){0,4}\b(?:al|sat|buy|sell)(?: lutfen)?$/;

const findInterval = text => {
  if (/\b(?:h4|4\s*(?:saat(?:e|lik|lige|liga|ligina)?|h)|dort saat(?:e|lik|lige)?|4 hours?)\b/.test(text)) return '240';
  if (/\b(?:h1|1\s*(?:saat(?:e|lik|lige|liga|ligina)?|h)|bir saat(?:e|lik|lige)?|1 hours?)\b/.test(text)) return '60';
  if (/\b(?:m5|5\s*(?:dk|m|dakika(?:ya|lik|liga|ligina)?|minutes?)|bes dakika(?:ya|lik|liga)?)\b/.test(text)) return '5';
  if (/\b(?:m1|1\s*(?:dk|m|dakika(?:ya|lik|liga)?|minutes?)|bir dakika(?:ya|lik|liga)?|h[2-9]|m(?:10|15|30)|\d+\s*(?:saat\w*|dakika\w*|gun\w*)|[dw]\d+)\b/.test(text)) return 'unsupported';
  return '';
};

export function interpretContextual(value, context = {}, instruments = []) {
  const q=wordsForIntent(value).replace(/^(?:lutfen|please) /,'').replace(/ (?:lutfen|please)$/,'');
  if (!q) return null;
  // Negated trading/command phrases never fall through to the legacy asset parser.
  const educational=/\b(?:nedir|ne demek|nasil calisir|aciklar misin|what is|what does)\b/.test(q);
  const intervalCandidate=findInterval(q);
  if (!educational && ((execution.test(q) && submit.test(q)) || (!intervalCandidate && tradeDirect.test(q)) || /^(?:al|sat|buy|sell)$/.test(q)))
    return { type:'blocked-trade' };
  const navigationWords=/(?:grafik|grafig|arsiv|gunluk|atolye|hareket|sembol|kilit|goruntu|gorsel|resim|kiyas|karsilastir|ortam|chart|archive|journal|motion|image)/;
  if (actualNegation.test(q) && (navigationWords.test(q)||findInterval(q))) {
    // “Kıyaslama ayarlarını aç” is a noun phrase, not “don't compare”.
    if (!/\b(?:kiyaslama|karsilastirma|yenileme) ayar\w*\b/.test(q) &&
        !/\b(?:gosterme|acma|kapatma|degistirme|yapma) (?:ayari|ayarlarini)\b/.test(q)) return {type:'no-action'};
  }
  const repeat=q.match(/^(?:aynisini|ayni seyi|bir oncekini) (.+?) (?:de )?(?:yap|uygula|goster|ac)$/)?.[1] ||
    q.match(/^(?:do the same|repeat that) (?:for|with) (.+)$/)?.[1];
  if(repeat) {
    const ticker=repeat.replace(/\s+(?:ya|ye|a|e|na|ne|icin|de|da)$/,'').trim();
    const options=[ticker,ticker.replace(/(?:ya|ye)$/,'')];
    const target=options.map(v=>parseQuickCommand(v,instruments)).find(x=>x.type==='read')?.instrument;
    return target?{type:'repeat-context',target}:{type:'clarify-repeat'};
  }
  if (/^(?:(?:bunu|bu grafigi|grafigi|bu veriyi|veriyi|son grafigi|ikisini|ikisini de) )?(?:yenile|tekrar yukle|yeniden yukle|verileri yenile|verileri tekrar al|bastan yukle)$|^(?:(?:please )?refresh|reload)(?: (?:it|this chart|both charts|the chart|data))?$/.test(q))
    return { type:'refresh-context' };
  if (/^(?:(?:bunu|bu gorseli|gorseli|resmi|bu resmi|bu grafigi) )?(?:yeniden tara|tekrar tara|yeniden okut|tekrar okut|bir daha tara|bir daha oku|tekrar oku)$|^(?:rescan|re read)(?: (?:it|this image|the image))?$/.test(q))
    return {type:'rescan-image'};
  if (/^(?:bir onceki mumu|onceki mumu|geri bir mum|bir mum geri)(?: (?:goster|git|don|al))?$|^(?:step back|previous candle|show previous candle)$/.test(q))
    return {type:'replay-context',move:-1};
  if (/^(?:bir sonraki mumu|sonraki mumu|ileriye bir mum|bir mum ileri)(?: (?:goster|git|al))?$|^(?:step forward|next candle|show next candle)$/.test(q))
    return {type:'replay-context',move:1};
  if (/^(?:son muma don|en yeni muma don|grafikte sona git|kapanmis son muma don|back to latest candle|go to latest candle)$/.test(q))
    return {type:'replay-context',move:0};
  if (/^(?:bunu|bu grafigi|grafigi|son grafigi|bu gorseli|gorseli|bu resmi|resmi) (?:kaydet|sakla)$/.test(q)) return {type:'clarify-save'};
  const interval=intervalCandidate;
  if (interval && /^(?:(?:simdi|sonra) )?(?:(?:bunu|grafigi|bu grafigi|zaman dilimini|sembolu|ikisini|ikisini de|karsilastirmayi|mumlari) )?(?:(?:h\d+|m\d+|[dw]\d+|(?:\d+|bir|dort|bes) ?(?:m|dk|h|saat\w*|dakika\w*|gun\w*|minute\w*|hour\w*)))(?: (?:e|a|ye|ya|u|i))?(?: (?:al|yap|gec|don|cevir|goster|ac|degistir|dusur|artir|bak|olsun|olarak ac|olarak goster|yapabilir misin|alir misin))?$/.test(q) ||
      interval && /^(?:switch|set|change)(?: (?:it|the chart|this chart|both))? to /.test(q) && !/[?]/.test(value)) return {type:'set-context-interval',interval};
  const peer = q.match(/^(?:(?:bunu|bu grafigi|bu sembolu|acik sembolu|acik grafigi) )(.+?) (?:kiyasla|karsilastir)(?: bakalim)?$/)?.[1] ||
    q.match(/^(?:compare (?:it|this chart|this|current symbol) (?:with|to)) (.+)$/)?.[1] ||
    (context.symbol && !/^(?:grafik\w*|grafig\w*|mumlar\w*|sonuclar\w*|gorsel\w*|resim\w*) /.test(q) &&
      parseQuickCommand(value,instruments).type!=='compare' && q.match(/^(.+?) (?:kiyasla|karsilastir)$/)?.[1]);
  if (peer) {
    const clean=peer.replace(/\b(?:ile|le|la|yle|yla)\b/g,' ').trim().replace(/\s+/g,' ');
    const targets=[clean,clean.replace(/(?:yla|yle|la|le)$/,'').trim()];
    const other=targets.map(v=>parseQuickCommand(v,instruments)).find(x=>x.type==='read')?.instrument;
    if (!other) return {type:'clarify-peer'};
    return {type:'compare-context',other,interval:interval && interval!=='unsupported'?interval:undefined,unsupported:interval==='unsupported'};
  }
  return null;
}

export function planContextualFollowup(value, context, instruments, isQuestion) {
  const pieces=String(value??'').split(/\s*[,;]?\s+(?:ve\s+)?(?:sonra|ardından|then|after that)\s+/iu);
  if (pieces.length!==2 || !isQuestion(pieces[1])) return null;
  const action=interpretContextual(pieces[0],context,instruments);
  if (!action || !['set-context-interval','refresh-context','compare-context','replay-context'].includes(action.type)) return null;
  const guard=interpretContextual(pieces[1],context,instruments);
  if (guard) return null;
  return {action,question:pieces[1].trim()};
}
