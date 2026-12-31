import assert from 'node:assert/strict';
import {readGreyZoneQuestion,readAdamLayerCommand,readAdamLayerStatus,isAdamLayerStatusFollowup,readAdamLayerCheckSequence,asksForUnspecifiedSmaLayer,unspecifiedSmaDirection,readSmaChoice,canApplyAdamLayer,readLayerState} from '../src/adam-layer-command.js';
assert.deepEqual(readAdamLayerCommand('FVG’yi aç'),{id:'fvg',enabled:true});
assert.deepEqual(readAdamLayerCommand('Yapı katmanını kapat'),{id:'structure',enabled:false});
assert.deepEqual(readAdamLayerCommand('Turn off the liquidity layer'),{id:'liquidity',enabled:false});
assert.equal(readAdamLayerCommand('FVG’yi açma'),null);
assert.equal(readAdamLayerCommand('FVG’yi aç ve potansiyel emir ver'),null);
assert.equal(readAdamLayerCommand('SMA aç'),null);
assert(asksForUnspecifiedSmaLayer('SMA’yı aç'));
assert.equal(unspecifiedSmaDirection('SMA’yı kapat'),false);
assert.equal(readSmaChoice('20'),'sma20');
assert.equal(readSmaChoice('SMA 50'),'sma50');
assert.equal(readSmaChoice('50 emir'),null);
assert.deepEqual(readAdamLayerCommand('SMA20’yi aç'),{id:'sma20',enabled:true});
assert.deepEqual(readAdamLayerCommand('SMA 50 kapat'),{id:'sma50',enabled:false});
assert.deepEqual(readAdamLayerCommand('Turn on SMA20'),{id:'sma20',enabled:true});
assert.equal(readAdamLayerCommand('SMA20’yi aç ve emir ver'),null);
assert.equal(readLayerState({getAttribute:()=>'false'}),false);
assert.equal(readLayerState(null),null);
for(const [text,id] of [['FVG açık mı?','fvg'],['SMA 20 göstergesi açık mı?','sma20'],
 ['Fibonacci kapalı mı?','fib'],['Is the liquidity layer enabled?','liquidity'],['FVG durumu aktif mi?','gapLife']])
 assert.equal(readAdamLayerStatus(text),id,text);
for(const text of ['FVG aç','FVG açık mı ve aç','FVG açık mı EUR/USD','BOS ve FVG açık mı','EMA 9 açık mı?','FVG var mı?','SMA açık mı?'])
 assert.equal(readAdamLayerStatus(text),null,text);
assert.deepEqual(readAdamLayerCheckSequence('FVG aç, sonra FVG açık mı?'),{id:'fvg',enabled:true});
assert.deepEqual(readAdamLayerCheckSequence('SMA 20 kapat, ardından SMA 20 kapalı mı?'),{id:'sma20',enabled:false});
assert.deepEqual(readAdamLayerCheckSequence('Turn on FVG, then is FVG enabled?'),{id:'fvg',enabled:true});
for(const q of ['FVG aç, sonra Fibonacci açık mı?', 'FVG açma, sonra FVG açık mı?', 'FVG aç, sonra açık mı?',
 'FVG aç, sonra FVG açık mı ve emir ver', 'FVG aç, sonra FVG açık mı, sonra kapat', 'BTC aç, sonra FVG aç, sonra FVG açık mı?'])
 assert.equal(readAdamLayerCheckSequence(q),null,q);
for(const q of ['Peki şimdi açık mı?', 'Hâlâ açık mı?', 'Şu an kapalı mı?', 'Is it still on?', 'Açık mı?'])
 assert(isAdamLayerStatusFollowup(q),q);
for(const q of ['Peki FVG açık mı?', 'FVG aç', 'Şu an açık mı ve kapat', 'Grafik açık mı?', 'Emir açık mı?', 'Onu kapat'])
 assert(!isAdamLayerStatusFollowup(q),q);
// The native liquidity indicator always contains both sides. Explicit
// drawing aliases must not silently interpret side-only or quoted requests.
for(const q of ['EQH/EQL çiz','Likidite çiz','Eşit dip ve tepeleri göster','Grafiğe likidite bölgelerini çiz',
 'ADAM lütfen eşit tepe ve dipleri ekle','Likidite bölgelerini grafikte çizer misin?',
 'Draw liquidity zones','Show equal highs and lows','Please draw EQH/EQL on the chart'])
 assert.deepEqual(readAdamLayerCommand(q),{id:'liquidity',enabled:true},q);
for(const q of ['EQH/EQL kapat','Likidite bölgelerini gizle','Hide liquidity zones','Turn off equal highs and lows'])
 assert.deepEqual(readAdamLayerCommand(q),{id:'liquidity',enabled:false},q);
for(const q of ['EQH çiz','EQL çiz','Sadece EQH çiz','Sadece EQL göster','“EQH/EQL çiz”',
 'Likidite bölgelerini çizme','EQH/EQL çiz?','“Likidite aç”','Likidite aç?','EQH/EQL çiz ve FVG aç','Draw liquidity zones if possible',
 'Draw liquidity zones?','"draw liquidity zones"','EQH/EQL çiz, sonra FVG aç'])
 assert.equal(readAdamLayerCommand(q),null,q);
for(const q of ['EQH/EQL açık mı?','Likidite bölgeleri aktif mi?','Eşit dip ve tepeler kapalı mı?','Is the EQH/EQL layer on?','Is the liquidity zones layer enabled?'])
 assert.equal(readAdamLayerStatus(q),'liquidity',q);
assert.equal(readAdamLayerCheckSequence('“EQH/EQL çiz”, sonra EQH/EQL açık mı?'),null);
assert.deepEqual(readAdamLayerCheckSequence('EQH/EQL çiz, sonra EQH/EQL açık mı?'),{id:'liquidity',enabled:true});
const plan={id:'fvg',scope:'xau-biquote-60',before:false,enabled:true};
const current={scope:plan.scope,ready:true,spotlight:'',before:false,actual:false};
assert(canApplyAdamLayer(plan,current));
assert(!canApplyAdamLayer(plan,{...current,scope:'eth-kraken-60'}));
assert(!canApplyAdamLayer(plan,{...current,actual:true}));
assert(!canApplyAdamLayer(plan,{...current,spotlight:'mss'}));
assert(!canApplyAdamLayer({...plan,enabled:false},current));
assert(!canApplyAdamLayer({...plan,id:'sma'},current));
assert(canApplyAdamLayer({...plan,id:'sma20'},current));
console.log('Only supported local layer change, same chart scope, exact control and no spotlight side effect.');

// Chat shorthand is a preview, never a colour mutation or a side-only filter.
for(const q of ['gri','GRİ','Gri çiz','gri aç','Griyi çiz','Gri bantları göster',
 'gri bölgeleri çiz','grafikte gri alanları göster','ADAM gri bölgeyi çizer misin?', 'gri bandı aç',
 'Gri bölgeler','Grey zones','Show gray zones','Draw the grey zone on the chart','snipe','Snipe çiz','gri alanlar'])
 assert.deepEqual(readAdamLayerCommand(q),{id:'reaction',enabled:true},q);
for(const q of ['Gri kapat','Griyi gizle','Gri bölgeleri kaldır','Hide grey zones','Turn off the gray zones'])
 assert.deepEqual(readAdamLayerCommand(q),{id:'reaction',enabled:false},q);
for(const q of ['Gri?','gri çiz?','gri/çiz','gri yap','ızgara rengini gri yap','mumları gri çiz','gri çizme','gri açma','gri değil',
 '“gri”','"gri aç"','Gri çiz ve FX çiz','gri kapat, sonra FVG aç','grilik','gri bant rengi','EQH gri çiz','How are gray zones drawn?'])
 assert.equal(readAdamLayerCommand(q),null,q);
for(const q of ['gri açık mı?','Gri bölgeler aktif mi?','Is the grey zone layer on?'])
 assert.equal(readAdamLayerStatus(q),'reaction',q);
for(const [type,examples] of [
 ['shortcut',['gri kısayolu ne?', 'griyi çizmek için ne yazmam lazım?', 'gri komutu ne', 'Gri bölgeyi nasıl açarım?',
   'gri nasıl çizilir?', 'Gri bantları nasıl çizdiririm?', 'EQH/EQL kısayolu ne?', 'ADAM gri için ne yazayım?',
   'How do I draw grey zones?', 'What is the grey zone shortcut?', 'What is the command for EQH/EQL?', 'Gray zones shortcut']],
 ['method',['griyi nasıl çiziyor şuam','Gri bölge nasıl oluşuyor?', 'Gri nedir?', 'How are gray zones drawn?']],
 ['visibility',['gri neden yok','Gri bölgeler neden görünmüyor?','gri alanlar gözükmüyor','Why are grey zones missing?']],
 ['detail',['gri detay','Gri bölgeleri oku','Gri kaç mum önce oluştu?','gri kaç kez test edildi?', 'hangi gri bölge yeni?',
   'ADAM gri bölgeye kaç kere dokundu?', 'Gri bant kaç mumluk?', 'gri test sayısı', 'Gri ne zaman teyit edildi?',
   'En yeni gri bant hangisi?', 'Read the gray zones','Grey zone details', 'How old are the grey zones?',
   'Which gray zone is the newest?', 'How many times was the grey zone retested?']],
 [null,['gri detay ve çiz','“gri detay”','Gri renk detay','gri detay yok','gri detay verme','gri oku sonra FX aç',
   'gri detay\nchart','grey zone details please and sell','gri','gri çiz','gri yap','“gri neden yok”','Gri nedir ve FVG aç','gri neden yoksa sil']]
])for(const q of examples){
 assert.equal(readGreyZoneQuestion(q),type,q);
 if(type)assert.equal(readAdamLayerCommand(q),null,q);
}
for(const q of ['kısayolu yokmu bunu yazmanın','ne yazmam lazjm çizmesi için','ne yazmam lazım çizmesi için?',
 'Peki kısayolu var mı?', 'çizdirmek için ne yazmalıyım?', 'What should I type?', 'Is there a shortcut?']){
 assert.equal(readGreyZoneQuestion(q),null,q);
 assert.equal(readGreyZoneQuestion(q,true),'shortcut',q);
 assert.equal(readAdamLayerCommand(q),null,q);
}
for(const q of ['gri kısayolu yoksa sil','“gri kısayolu”','kısayolu yok mu ve çiz','gri/kısayolu','gri renk komutu ne?',
 'Gri komutu\nne?', 'Griyi çizme','kısayol değil', 'How do I draw grey zones and add EMA?', 'how do i draw eqh/eqh?'])
 assert.equal(readGreyZoneQuestion(q,true),null,q);
console.log('Grey-zone shorthand, Turkish and English help, context and colour/quote isolation passed.');

assert.deepEqual(readAdamLayerCommand('likidite aç'),{id:'liquidity',enabled:true});
