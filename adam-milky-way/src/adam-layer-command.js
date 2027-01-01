const key=value=>String(value??'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD')
 .replace(/\p{M}/gu,'').replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ');
export const adamCatalogIndicatorAliases=Object.freeze({
 fib:['fibonacci','fibo'],fvg:['fvg','fair value gap'],ob:['emir blogu','order block','orderblock','ob'],
 structure:['yapi','structure'],breaks:['bos choch','bos','choch'],liquidity:['likidite','liquidity'],
 levels:['giris sl tp katmani','entry sl tp layer'],
 smt:['smt'],density:['fiyat temaslari','temaslar','price touches','touches'],
 channelWatch:['kanal gecisleri','kanallar','channel transitions','channels'],
 sma20:['sma20','sma20 kapanmis mumlar','sma20 closed candles'],sma50:['sma50','sma50 kapanmis mumlar','sma50 closed candles'],
 sweep:['likidite supurmesi','supurme','liquidity sweep','sweeps','sweep'],
 mss:['mss','yapi degisimi mss','market structure shift'],
 gapLife:['fvg durumu','fvg status'],ote:['ote bolgesi','ote zone','ote'],
 sessions:['seanslar ny','seanslar','sessions ny','sessions'],
 gann:['gann fani','gann fan'],prior:['onceki ny araligi','ny araligi','prior ny range','ny range']
});
const aliases=new Map(Object.entries(adamCatalogIndicatorAliases).flatMap(([id,list])=>list.map(name=>[name,id])));
function indicatorId(name){
 const endings=[' katmanini',' katmani',' yi',' i',' ni','yi','ni','nu','ri','i','u'];
 return [name,...endings.filter(x=>name.endsWith(x)).map(x=>name.slice(0,-x.length))]
  .map(x=>aliases.get(x)).find(Boolean);
}
// EQH and EQL are a single native layer, not two independent filters.
// Accept complete affirmative requests only; do not normalize away quotes,
// negation, a second action, or an ambiguous question.
// These name the same single reaction overlay, not a second filter or a
// request to put an arrow on a particular candle.
const areaTR='gri (?:donus )?(?:alan(?:i|lar(?:i(?:ni)?)?)?|bolge(?:yi|ler(?:i(?:ni)?)?)?)';
const areaEN='gr[ae]y (?:reaction )?(?:areas?|zones?)';
const withArrows='(?:(?:videodaki )?'+areaTR+' (?:ve oklar(?:i)?|oklarla|oklariyla)|'+areaEN+' (?:and|with) arrows)';
const greyName='(?:'+withArrows+'|'+areaTR+'|'+areaEN+'|snipe(?: bolgesi| zone)?|gri(?:yi|ler(?:i)?| (?:bant(?:lar(?:i(?:ni)?)?)?|bandi))?)';
const reactionPair=new RegExp('^'+withArrows+'$');
const arrowTR='(?:(?:(?:neden |niye )?ok(?:lar)?|ok(?:lar)? (?:neden|niye)) (?:yok|cikmadi|gelmedi|gorunmuyor|gozukmuyor|olusmadi)|(?:neden|niye) ok (?:vermedi|cizmedi|cikarmadi))';
const arrowEN='(?:why (?:is there no (?:reversal |reaction )?arrow|no arrow|did no arrow appear)|where is the arrow)';
// Presence and contact are questions, never requests to add an arrow.
// Keep bare forms separate: only the immediately preceding reaction turn
// on the same chart may supply their missing subject.
const arrowStatusTR='ok (?:var mi|geldi mi|cikti mi|olustu mu|verdi mi)';
const contactTR='(?:(?:degdi|dokundu|temas etti) m[iu]|temas var mi|girdi mi)';
const askReactionTR=new RegExp('^(?:(?:fiyat )?(?:griye|gri (?:alana|bolgeye|banda)|snipe bolgesine) '+
 '(?:'+contactTR+'|(?:degdi|dokundu|temas etti)(?: ama)? '+arrowTR+')|'+
 '(?:gri|snipe|snipe bolgesi|gri (?:alanda|bolgede|bantta)|'+areaTR+') (?:'+arrowTR+'|test edildi mi|temas var mi|'+arrowStatusTR+')|'+
 '(?:grafikte )?(?:'+areaTR+'|snipe bolgesi) var mi)$');
const askReactionEN=new RegExp('^(?:(?:why (?:is there )?no|where is the) (?:gr[ae]y|snipe) (?:zone |area )?arrow|'+
 arrowEN+' (?:in|on|at|for) (?:the )?'+areaEN+'|(?:was|has) (?:the )?'+areaEN+' (?:been )?(?:tested|touched)|'+
 'did (?:the )?price (?:touch|test|enter) (?:the )?'+areaEN+'|did (?:the )?'+areaEN+' get (?:tested|touched)|'+
 'is there a gr[ae]y (?:reaction )?(?:area|zone|arrow)|did (?:a|the) gr[ae]y arrow appear)$');
const arrowFollowup=new RegExp('^(?:'+arrowTR+'|'+arrowEN+'|'+arrowStatusTR+'|'+contactTR+'|test edildi mi|'+
 'was it (?:tested|touched)|did (?:an|the) arrow appear|is there an arrow)$');
const liquidityName='(?:'+greyName+'|eqh (?:ve |and )?eql|eql (?:ve |and )?eqh|likidite(?: bolgeleri(?:ni)?)?|esit (?:dip ve tepe|tepe ve dip)(?:leri(?:ni)?|ler)|liquidity(?: zones)?|equal (?:highs and lows|lows and highs))';
const isLiquidityName=name=>new RegExp('^'+liquidityName+'$').test(name);
// Shortcut questions only describe the existing layer; they never toggle it.
const greyShortcutName='(?:'+greyName+'|eqh (?:ve |and )?eql|eql (?:ve |and )?eqh)';
const greyShortcutTR=new RegExp('^(?:grafikte )?'+greyShortcutName+' (?:'+
  '(?:icin )?(?:kisa ?yolu|komutu)(?: ne| nedir| (?:var ?mi|yok ?mu))?|'+
  'nasil (?:cizilir|cizerim|cizdiririm|acarim|acilir|gosteririm)|'+
  '(?:(?:cizmek|cizdirmek|acmak|gostermek) )?icin ne yaz(?:ayim|maliyim|mam (?:laz[ij]m|gerekiyor))'+
  ')$');
const greyShortcutEN=new RegExp('^(?:(?:how (?:can|do) i (?:show|draw|enable|turn on)|what (?:do|should) i type to (?:show|draw)|what is the (?:shortcut|command) for) (?:the )?'+
  greyShortcutName+'|(?:what is the )?'+greyShortcutName+' (?:shortcut|command))$');
// A bare follow-up needs the immediately preceding turn on this same chart.
const greyShortcutFollowup=/^(?:(?:bunun |bunu yazmanin )?kisa ?yolu(?: ne| nedir| (?:var ?mi|yok ?mu))?(?: bunu yazmanin)?|(?:bunu )?(?:(?:cizmesi|cizmek|cizdirmek) icin )?ne yaz(?:ayim|maliyim|mam (?:laz[ij]m|gerekiyor))(?: cizmesi icin)?|is there a shortcut|what is the shortcut|what (?:do|should) i type)$/;
// The wick point can fit at a chart edge even when the arrow cannot.
// A colour alone is not a layer name. Require an explicit area or the
// immediately preceding reaction turn on this exact chart.
const markerAreaTR=/^(?:gri (?:donus )?(?:alan(?:lar)?da|bolge(?:ler)?de|bantta)(?:ki)?|gride(?:ki)?|snipe(?: bolgesinde(?:ki)?)?) /;
const markerAreaEN=/ (?:in|on|at) (?:the )?(?:gr[ae]y (?:reaction )?(?:areas?|zones?)|snipe zone)(?= mean$|$)/;
const pointTR='(?:(?:kirmizi(?: ve mavi)?|mavi(?: ve kirmizi)?) )?(?:fitil )?nokta(?:lar)?';
const pointEN='(?:(?:the|a) )?(?:(?:red(?: and blue)?|blue(?: and red)?) )?(?:wick )?dots?';
const markerQuestionTR=new RegExp('^(?:'+pointTR+' (?:ne|ne demek|nedir|ne anlama geliyor|neyi gosteriyor|neyi ifade ediyor)|'+
 '(?:(?:neden|niye) )?'+pointTR+' var (?:ama )?(?:(?:neden|niye) )?ok (?:yok|gorunmuyor|gozukmuyor|cikmadi)(?: neden| niye)?)$');
const markerQuestionEN=new RegExp('^(?:what (?:does|do) '+pointEN+' mean|why is there '+pointEN+' (?:but no|without an) arrow)$');
function asksAboutMarker(text,followup){
 const tr=text.replace(markerAreaTR,'');
 if((tr!==text||followup)&&markerQuestionTR.test(tr))return true;
 const en=text.replace(markerAreaEN,'');
 return (en!==text||followup)&&markerQuestionEN.test(en);
}
export function readGreyZoneQuestion(value,sameGreyTurn=false,sameReaction=false){
 const input=String(value??'').trim();
 if(input.length>120)return null;
 const raw=input.replace(/,[ \t]*(?=neden |niye |why )/i,' ').replace(/\b(EQH|EQL)[ \t]*\/[ \t]*(EQL|EQH)\b/i,'$1 $2');
 if(!/^[\p{L}\p{M} \t]+[.?]?$/u.test(raw))return null;
 const text=key(raw).replace(/^(?:adam |peki )+/,'');
 if(/^(?:why are liquidity zones (?:missing|not visible)|where are the liquidity zones)$/.test(text))return 'visibility';
 if(/^(?:(?:show|read) )?(?:the )?liquidity (?:zone )?details$/.test(text))return 'detail';
 if(asksAboutMarker(text,sameGreyTurn===true&&sameReaction===true))return 'marker';
 if(askReactionTR.test(text)||askReactionEN.test(text)||
    (sameGreyTurn===true&&sameReaction===true&&arrowFollowup.test(text)))return 'detail';
 if(greyShortcutTR.test(text)||greyShortcutEN.test(text)||
    (sameGreyTurn===true&&greyShortcutFollowup.test(text)))return 'shortcut';
 if(new RegExp('^'+greyName+' (?:nasil (?:ciziliyor|ciziyorsun|ciziyor|olusuyor|hesaplaniyor)|ne demek|nedir|mantigi ne)(?: su ?a[nm])?$').test(text)||
   /^(?:how are gr[ae]y zones drawn|what are gr[ae]y zones)$/.test(text))return 'method';
 if(new RegExp('^(?:grafikte )?(?:eqh eql|eql eqh|likidite|'+greyName+') (?:niye |neden )?(?:yok|gorunmuyor|gozukmuyor|cizilmedi)$').test(text)||
    /^(?:why are gr[ae]y zones (?:missing|not visible)|where are the gr[ae]y zones)$/.test(text))return 'visibility';
 // Specific read-only follow-ups, never infer changes from colour words.
 const zone='(?:eqh eql|eql eqh|likidite|'+greyName+'|griye|gri (?:bolgeye|banda|alana))';
 if(new RegExp('^(?:grafikteki |grafikte )?'+zone+' (?:detay(?:i|lar|lari|larini goster)?|bilgi|oku|anlat|kac (?:mum|bar) (?:once (?:olustu|teyit edildi)|oldu)|kac (?:mumluk|barlik)|ne zaman (?:olustu|teyit edildi)|kac (?:kez|kere|defa) (?:test edildi|denendi|dokundu|degdi)|test sayisi|yasi(?: ne)?)$').test(text)||
   /^(?:hangi gri (?:bolge|bant|alan) (?:yeni|en yeni|daha yeni)|en yeni gri (?:bolge|bant|alan) hangisi)$/.test(text)||
   /^(?:(?:show |read )?(?:the )?gr[ae]y zone (?:details|age|retests)|read (?:the )?gr[ae]y zones|how old (?:is (?:the )?gr[ae]y zone|are (?:the )?gr[ae]y zones)|which gr[ae]y zone is (?:the )?newest|how many times was (?:the )?gr[ae]y zone (?:tested|retested))$/.test(text))return 'detail';
 return null;
}
export function readLiquidityLayerCommand(value){
 const raw=String(value??'').trim();
 if(!/^[\p{L}\p{M}0-9 /\t]+[.!?]?$/u.test(raw))return null;
 const text=key(raw.replace(/\t/g,' ')).replace(/^(?:(?:adam|lutfen|bana|please) )+/,'');
 if(raw.includes('/')&&new RegExp('(?:^| )'+greyName+'(?: |$)').test(text))return null;
 // Standalone shorthand proposes the same scoped change. It never
 // toggles an active layer or treats a colour setting as a command.
 if(/^[\p{L}\p{M} \t]+[.!]?$/u.test(raw)&&(reactionPair.test(text)||
    /^(?:gri|snipe|gri (?:donus )?(?:alanlar|alan|bolge|bolgeler)|gr[ae]y (?:reaction )?(?:zones|areas))$/.test(text)))
   return {id:'reaction',enabled:true};
 const tr=new RegExp('^(?:grafikte |grafige |ekrana )?'+liquidityName+' (?:grafikte |grafige |ekrana )?(ciz|goster|ekle|isaretle|yansit|ac|cizer misin|gosterir misin|ekler misin|kapat|gizle|kaldir)$').exec(text);
 const en=new RegExp('^(draw|show|add|turn on|hide|remove|turn off) (?:the )?'+liquidityName+'(?: layer)?(?: on the chart)?$').exec(text);
 const action=(tr??en)?.[1];
 if(!action||raw.endsWith('?')&&!action.endsWith(' misin'))return null;
 const id=new RegExp('(?:^| )'+greyName+'(?: |$)').test(text)?'reaction':'liquidity';
 return {id,enabled:!['kapat','gizle','kaldir','hide','remove','turn off'].includes(action)};
}
export function readAdamLayerStatus(value){
 const text=key(value).replace(/\bsma (20|50)\b/g,'sma$1').replace(/^(?:(?:adam|lutfen|bana|please) )+/,'');
 const tr=/^(?:grafikte )?(.+?)(?: gostergesi| indikatoru)? (?:acik|kapali|aktif) mi$/.exec(text);
 const en=/^is (?:the )?(.+?)(?: indicator| layer)? (?:on|off|enabled|active)$/.exec(text);
 const name=(tr??en)?.[1];
 if(name&&new RegExp('^'+greyName+'$').test(name))return 'reaction';
 return name?(isLiquidityName(name)?'liquidity':indicatorId(name)??null):null;
}
export function isAdamLayerStatusFollowup(value){
 const text=key(value).replace(/^(?:(?:adam|lutfen|bana|please) )+/,'');
 return /^(?:(?:peki )?(?:simdi |su an |hala )?(?:o |bu )?(?:acik|kapali|aktif) mi|(?:and )?is it (?:still |now )?(?:on|off|active|enabled))$/.test(text);
}
export function readAdamLayerCheckSequence(value){
 const text=key(value);
 const pieces=text.split(/ (?:ve )?(?:sonra|ardindan|then) /);
 if(pieces.length!==2)return null;
 if(readLiquidityLayerCommand(pieces[0])&&!/^[\p{L}\p{M}0-9 /, \t]+[.!?]?$/u.test(String(value??'').trim()))return null;
 const edit=readAdamLayerCommand(pieces[0]),check=readAdamLayerStatus(pieces[1]);
 return edit&&check===edit.id?edit:null;
}
export function readAdamIndicatorFavorite(value){
 const text=key(value).replace(/\bsma (20|50)\b/g,'sma$1').replace(/^(?:(?:adam|lutfen) )+/,'');
 if(/^(?:(?:favori (?:gostergeleri|indikatorleri)|gosterge favorilerini|indikator favorilerini) (?:goster|listele)|list favorite indicators)$/.test(text))
   return {kind:'list'};
 const tr=/^(.+?) favori(?:ye|lere|lerime) ekle$/.exec(text);
 const remove=/^(.+?) favori(?:den|lerden|lerimden) cikar$/.exec(text);
 const en=/^(add|remove) (.+?) (to|from) (?:my )?(?:indicator )?favorites$/.exec(text);
 const name=(tr??remove)?.[1]??(en&&(en[1]==='add')===(en[3]==='to')?en[2]:null);
 if(!name)return null;
 const id=indicatorId(name);
 return id?{kind:'edit',id,enabled:Boolean(tr||en?.[1]==='add')}:null;
}
const presetAliases=new Map([
 ['sade','basic'],['basic','basic'],['yapi ve likidite','structure'],['yapi','structure'],
 ['structure and liquidity','structure'],['structure','structure'],['ict inceleme','ict'],['ict','ict'],
 ['ict review','ict'],['gann fibonacci','gann'],['gann ve fibonacci','gann'],
 ['gann and fibonacci','gann'],['gann','gann']
]);
export function readAdamIndicatorPreset(value){
 const text=key(value).replace(/^(?:(?:adam|lutfen) )+/,'');
 const tr=/^(.+?) (?:gosterge |indikator )?set(?:ini|i)? (?:uygula|ac|sec)$/.exec(text);
 const en=/^(?:apply|select) (?:the )?(.+?) (?:indicator )?(?:preset|set)$/.exec(text);
 return presetAliases.get((tr??en)?.[1])??null;
}
export function isAdamCustomSetupQuestion(value){
 const text=key(value).replace(/^(?:(?:adam|lutfen|bana|please) )+/,'');
 return /^(?:(?:mevcut )?ozel (?:gosterge(?:nin)?|indikator(?:un)?) (?:ayarlari(?:m)?|donemi|donemleri|periyodu|periyotlari|turu) (?:ne|nedir|kac|hangisi)|(?:mevcut )?ozel (?:gosterge|indikator) (?:acik mi|var mi)|(?:what (?:is|are) (?:the )?)?(?:current )?custom indicator (?:settings|periods?|type)|is (?:a|the) custom indicator (?:on|enabled))$/.test(text);
}
export function readAdamCustomPeriods(value){
 const raw=String(value??'').trim();
 if(!/^[\p{L}\p{M}0-9 \t]+[.!?]?$/u.test(raw))return null;
 const text=key(raw.replace(/\t/g,' ')).replace(/^(?:(?:adam|lutfen) )+/,'');
 const tr=/^(?:mevcut )?ozel (?:gostergenin|gosterge|indikatorun|indikator) (?:donemini|donemlerini|donem) (\d+)(?: ve (\d+))? yap$/.exec(text);
 const en=/^set (?:the )?(?:current )?custom indicator periods? to (\d+)(?: and (\d+))?$/.exec(text);
 const match=tr??en;
 return match?[Number(match[1]),...(match[2]?[Number(match[2])]:[])]:null;
}
export function readAdamLayerCommand(value){
 const liquidity=readLiquidityLayerCommand(value);
 if(liquidity)return liquidity;
 if(readLiquidityLayerCommand(key(value)))return null;
 const text=key(value).replace(/\bsma (20|50)\b/g,'sma$1').replace(/^(?:(?:adam|lutfen) )+/,'');
 const channel='kanal gecisleri(?:ni| ni)?';
 const show='(?:ciz|goster|isaretle|cizer misin|gosterir misin)';
 if(new RegExp('^(?:grafikte |grafige )?'+channel+' (?:grafikte |grafige )?'+show+'(?: grafikte| grafige)?$').test(text))
   return {id:'channelWatch',enabled:true};
 const tr=/^(?:grafikte )?(.+?) (ac|kapat)$/.exec(text);
 const en=/^turn (on|off) (?:the )?(.+)$/.exec(text);
 if(tr){
   const id=indicatorId(tr[1]);
   if(id)return {id,enabled:tr[2]==='ac'};
 }
 if(en){
   const id=aliases.get(en[2])??aliases.get(en[2].replace(/ layer$/,''));
   if(id)return {id,enabled:en[1]==='on'};
 }
 return null;
}
export function unspecifiedSmaDirection(value){
 const text=key(value),tr=text.match(/^sma(?: yi| katmanini)? (ac|kapat)$/);
 const en=text.match(/^turn (on|off) (?:the )?sma(?: layer)?$/);
 return tr?tr[1]==='ac':en?en[1]==='on':null;
}
export const asksForUnspecifiedSmaLayer=value=>unspecifiedSmaDirection(value)!==null;
export function readSmaChoice(value){
 const result=key(value).match(/^(?:sma ?)?(20|50)$/);
 return result?'sma'+result[1]:null;
}
export function readLayerState(button){
 const value=button?.getAttribute?.('aria-pressed');
 return value==='true'?true:value==='false'?false:null;
}
export function canApplyAdamLayer(plan,current){
 if(!plan||!current||typeof plan.before!=='boolean'||typeof plan.enabled!=='boolean'||plan.before===plan.enabled||
   (plan.id!=='reaction'&&!Object.hasOwn(adamCatalogIndicatorAliases,plan.id)))return false;
 return current.ready===true&&!current.spotlight&&current.scope===plan.scope&&current.before===plan.before&&current.actual===plan.before;
}
