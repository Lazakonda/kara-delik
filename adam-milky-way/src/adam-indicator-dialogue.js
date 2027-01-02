import {readAdamLayerCommand} from './adam-layer-command.js?v=100072';

const normalize = input => {
  const raw=String(input??'').trim();
  if(!/^[\p{L}\p{M}0-9 \t]+[!.?]?$/u.test(raw))return '';
  return raw.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/\p{M}/gu,'')
    .replace(/[!.?]$/,'').replace(/\s+/g,' ').replace(/^(?:(?:adam|lutfen|bana|peki) )+/,'')
    .replace(/\b(?:indikaotur|indkator|indiktor|indikatuer|indikatir|indikatur)/g,'indikator')
    .replace(/\b(?:goseter|gostr)\b/g,'goster').replace(/\b(?:yansiit|yansitr)\b/g,'yansit')
    .replace(/\bgrfaik(tek[i]?|te|e)?\b/g,(_,suffix)=>suffix?('grafik'+suffix).replace(/ke$/,'ge'):'grafik').trim();
};
// Both regular and animated requests use the same period and overlay checks.
function namedAverageDisplay(text,question){
  const match=/^(?:grafikte |grafige |ekrana )?(ema|sma|bb|bollinger) ?(\d{1,3})(?: ve (\d{1,3}))?(?: (?:yi|i|ni|u|yu|nu))? (?:grafikte |grafige |ekrana )?(goster|ciz|yansit|ekle|ver|gosterir misin|cizer misin|yansitir misin|ekler misin|verir misin)$/.exec(text);
  if(!match||question&&!match[4].endsWith(' misin'))return null;
  const periods=[Number(match[2]),...(match[3]?[Number(match[3])]:[])].sort((a,b)=>a-b);
  const type=match[1]==='bollinger'?'BB':match[1].toUpperCase();
  if(!periods.every(n=>n>=2&&n<=200)||new Set(periods).size!==periods.length||type==='BB'&&periods.length!==1)return null;
  if(type==='SMA'&&periods.length===1&&[20,50].includes(periods[0]))return {kind:'select',id:'sma'+periods[0]};
  return {kind:'select',spec:{type,periods}};
}
// Require a complete, positive request. Never strip animation words from
// arbitrary messages: a question, negation or second action must not replay
// the last choice. Only the dialogue owner can resolve a generic choice.
function animatedIndicator(text,question){
  if(text.length>160||!/^[a-z0-9 ]+$/.test(text))return null;
  const tr=/^(?:grafikte |grafige |ekrana )?(.+?) (?:grafikte |grafige |ekrana )?(?:tekrar |yeniden )?(?:animasyonlu(?: olarak)?|animasyonla) (?:grafikte |grafige |ekrana )?(ciz|goster|yansit|cizsene|(?:cizer|cizebilir|gosterir|gosterebilir|yansitir) ?misin)$/.exec(text);
  const en=/^(?:please )?(?:animate (?:the )?(.+)|(?:draw|show|plot) (?:the )?(.+) with animation)$/.exec(text);
  if((!tr&&!en)||(question&&!tr?.[2].endsWith('misin')))return null;
  const name=tr?.[1]??en[1]??en[2];
  if(/^(?:indikatoru?|gosterge(?:yi)?|(?:selected )?indicator)$/.test(name))return {kind:'choose'};
  const average=namedAverageDisplay(name+' ciz',false);
  if(average)return average;
  // Reuse native names, but leave zones and execution levels to their own routes.
  const layer=readAdamLayerCommand(name+' aç');
  if(layer?.enabled&&!['levels','reaction','liquidity'].includes(layer.id))return {kind:'select',id:layer.id};
  return null;
}
// An inventory request must consume the whole sentence. In particular,
// "show active indicators" is a question, not permission to enable layers.
const indicatorNoun='(?:gosterge|indikator)(?:ler)?i?';
const activeWord='(?:acik|aktif|etkin|kurulu)';
const listVerb='(?:say|listele|goster|listeler misin|gosterir misin|gosterebilir misin|sayabilir misin)';
const currentQuestions=[
  new RegExp('^hangi '+indicatorNoun+' var$'),
  new RegExp('^(?:neler|hangileri|hangi '+indicatorNoun+') (?:su ?an(?:da)? )?'+activeWord+'$'),
  new RegExp('^'+activeWord+' (?:olan )?'+indicatorNoun+'(?: '+listVerb+')?$'),
  new RegExp('^'+activeWord+' olanlari '+listVerb+'$'),
  /^(?:which|what) indicators are (?:currently )?(?:(?:active|enabled)(?: on (?:this|my|the) chart)?|on)(?: right now)?$/,
  /^(?:which|what) indicators (?:are on (?:this|my|the) chart|do i have (?:enabled|active))$/,
  /^(?:show(?: me)?|list) (?:the )?(?:active indicators|enabled indicators|indicators on (?:this|my|the) chart)$/
];
const catalogQuestions=[
  new RegExp('^(?:grafige )?hangi '+indicatorNoun+' (?:ekleyebilirim|acabilirim|kullanabilirim|mevcut)$'),
  new RegExp('^(?:eklenebilen|ekleyebilecegim|kullanilabilir|mevcut|tum|butun) '+indicatorNoun+'(?: (?:neler|var|'+listVerb+'))?$'),
  new RegExp('^'+indicatorNoun+' neler(?: var)?$'),
  /^(?:which|what) indicators (?:are available|can i (?:add|use))(?: (?:to|on) (?:my|this|the) chart)?$/,
  /^(?:(?:show(?: me)?|list) (?:the )?(?:all )?available indicators|list all indicators)$/
];
function readInventory(text,context){
  if(!text)return null;
  // Strip conversational scaffolding for list questions only, never edits.
  const query=text.replace(/^please /,'').replace(/ (?:lutfen|please)$/,'')
    .replace(/^su ?an(?:da)? /,'').replace(/^(?:bu )?(?:grafikte(?:ki)?|grafigimde) /,'')
    .replace(/^su ?an(?:da)? /,'');
  if(currentQuestions.some(pattern=>pattern.test(query)))return {kind:'current'};
  if(catalogQuestions.some(pattern=>pattern.test(query)))return {kind:'catalog'};
  if(context&&/^(?:baska (?:ne|neler) ekleyebilirim|what else can i add)$/.test(query))return {kind:'catalog'};
  return null;
}
export function readIndicatorDialogue(input,context=false){
  // A comma is accepted only for this exact two-part, read-only question.
  const query=normalize(String(input??'').replace(/, *(?=(?:and is |ve )?ema\b)/iu,' '));
  if(/^(?:(?:grafikte )?hangi (?:gostergeler|indikatorler) (?:acik|aktif) (?:ve )?ema (?:da )?(?:var mi|acik mi|aktif mi)|which indicators are (?:active|on) (?:and )?is ema on)$/.test(query))
    return {kind:'current-ema'};
  const text=normalize(input);
  const why=normalize(String(input??'').replace(/\bcan['’]t\b/giu,'can not').replace(/\bisn['’]t\b/giu,'is not'));
  if(/^(?:(?:grafikte )?(?:ema (?:niye|neden) (?:grafikte )?|(?:niye|neden) ema (?:grafikte )?)go(?:runmuyor|zukmuyor)|why (?:can not i see (?:the )?ema|is (?:the )?ema not visible|is not (?:the )?ema visible))$/.test(why))
    return {kind:'ema-visibility'};
  if(/^(?:(?:grafikte )?(?:fvg (?:acik ama )?(?:niye|neden) (?:grafikte )?|(?:niye|neden) fvg (?:grafikte )?)go(?:runmuyor|zukmuyor)|why (?:can not i see (?:the )?fvg(?: on the chart)?|is (?:the )?fvg not visible|is not (?:the )?fvg visible))$/.test(why))
    return {kind:'fvg-visibility'};
  const inventory=readInventory(text,context);
  if(inventory)return inventory;
  if(/^(?:ne var|neler var|su\s?an (?:ne var|neler var|olanlar)|su\s?an acik olanlar|acik olanlari goster|neler acik|hangileri acik|aktif olanlar|su an hangileri var)$/.test(text))return {kind:'current'};
  const raw=String(input??'').trim(),question=raw.endsWith('?');
  // Accept apostrophes only in suffixes immediately following a period.
  const display=/['’]/.test(raw)?normalize(raw.replace(/(\d)['’](yi|i|ni|u|yu|nu)(?=\s)/giu,'$1 $2')):text;
  const averageDisplay=namedAverageDisplay(display,question);
  if(averageDisplay)return averageDisplay;
  const animated=animatedIndicator(display,question);
  if(animated)return animated;
  if(context&&/^(?:neler|ne var ki|olanlar|mevcut olanlar|listele)$/.test(text))return {kind:'current'};
  if(question&&!text.endsWith(' misin'))return null;
  if(/^(?:indikatoru|gostergeyi) ciz$/.test(text))return {kind:'choose'};
  const action='(?:goster|ekle|ac|ver|yansit|ciz|cizsin|bakalim|gosterir misin|gosterebilir misin|ekler misin|ekleyebilir misin|cizer misin|yansitir misin)';
  if(new RegExp('^(?:grafikte |grafige |ekrana )?'+indicatorNoun+' (?:grafikte |grafige |ekrana )?'+action+'$').test(text)||
     context&&new RegExp('^(?:(?:grafikte|grafige|ekrana) )?'+action+'$').test(text))return {kind:'choose'};
  if(!question&&(context||/ (?:ekle|yansit|ekrana ver)$/.test(text))){
    const name=text.replace(/^(?:grafikte|grafige|ekrana) /,'')
      .replace(/ (?:grafikte |grafige |ekrana )?(?:goster|ekle|yansit|ciz|cizsin|ver|ac|bakalim)$/,'');
    if(context&&/^(?:rsi|atr)(?: ?\d{1,3})?$/.test(name))return {kind:'read-only',name:name.toUpperCase()};
    const layer=readAdamLayerCommand(name+' aç');
    if(layer&&layer.id!=='levels'&&layer.id!=='reaction')return {kind:'select',id:layer.id};
    const average=/^(ema|sma|bb|bollinger) ?(\d{1,3})(?: ve (\d{1,3}))?$/.exec(name);
    if(average){
      const periods=[Number(average[2]),...(average[3]?[Number(average[3])]:[])].sort((a,b)=>a-b);
      const type=average[1]==='bollinger'?'BB':average[1].toUpperCase();
      if(periods.every(n=>n>=2&&n<=200)&&new Set(periods).size===periods.length&&(type!=='BB'||periods.length===1))
        return {kind:'select',spec:{type,periods}};
    }
    if(context&&/^(?:ema|sma|bb|bollinger)$/.test(name))return {kind:'period',name:name.toUpperCase()==='BOLLINGER'?'BB':name.toUpperCase()};
  }
  return null;
}

export function indicatorChoiceText(mode,count,phrase){
  if(mode==='catalog')return phrase('Name an indicator to add it to the chart.','Grafiğe eklemek istediğinin adını yaz.');
  if(mode==='current')return count?
    phrase('Want to add another? Tell me its name.','Bunlara bir tane daha ekleyelim mi? Adını yazman yeterli.'):
    phrase('Pick an indicator to start.','Başlamak için bir gösterge seçebilirsin.');
  if(count===1)return phrase('One indicator is already on. What would you like to add?',
    'Bir gösterge zaten açık. Yanına hangisini ekleyeyim?');
  return count>1?
    phrase('What should I add alongside the indicators already on the chart?','Açık göstergelerin yanına ne ekleyeyim?'):
    phrase('Which indicator would you like on the chart?','Grafikte ilk hangi göstergeyi görmek istersin?');
}
