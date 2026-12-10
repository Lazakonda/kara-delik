import { strict as assert } from 'node:assert';
import { freezeTradePlan, pinnedTradeView } from '../src/trade-follow.js';
import { confirmedChartDecision as decide } from '../src/confirmed-chart-levels.js';

const scopes=[
  ['Bitcoin 5 dk','BTC/USD','Kraken',5,100,6],
  ['Altın 5 dk','XAU/USD','biquote',5,2800,12],
  ['Bakır OTC 5 dk','XCU/USD','biquote',5,4.2,12],
  ['Euro 1 sa','EUR/USD','biquote',60,1.04,24],
  ['Bitcoin 4 sa','BTC/USD','Kraken',240,84000,48],
];
const baseline=process.env.ADAM_AUDIT_BASELINE?
  (await import(new URL('../../v98/src/confirmed-chart-levels.js',import.meta.url))).confirmedChartLevels:null;
const readLabels={waiting:'Tetik henüz yok', 'not-confirmed':'Temiz kapanış teyidi yok',
  feed:'Güncel/asıl kaynak şartı karşılanmadı',window:'Giriş aralığı doldu',
  reverted:'Fiyat tetiğin içine geri kapandı',risk:'Masraf sonrası getiri yetersiz',
  technical:'Teknik Entry/TP/SL',supported:'Geçmiş test destekli Entry/TP/SL',invalid:'Geçersiz plan veya okuma'};
const lines=[];
for(const [scope,symbol,source,interval,mid,horizon] of scopes){
  for(const direction of [1,-1]){
    const at=1800010000, step=interval*60, unit=mid/100;
    const P=n=>mid+direction*n*unit;
    const plan=freezeTradePlan(symbol,interval,{source,closedAt:at,direction,mode:'breakout',entry:P(0),stop:P(-2),target:P(6)},horizon);
    const context={symbol,interval,source,state:'ready'};
    function bar(i,open,close,max,min){
      return [at+i*step,P(open),Math.max(P(max),P(min)),Math.min(P(max),P(min)),P(close)];
    }
    const trigger=bar(0,-.3,1,1.4,-.7), follow=bar(1,1,1.4,1.6,.6);
    const last=bar(2,1.4,1.35,1.6,.9);
    const read=(bars,t=at+step+1,extra={})=>pinnedTradeView(plan,{...context,...extra},bars,{now:t});
    const active=read([trigger]);
    const key='breakout:'+direction;
    const report={state:'selected',selectedKey:key,symbol,source,interval,cutoff:at,costBps:0,rows:[{...plan,key,eligible:true,
      later:{rate:.88,lastClose:at,meanNet:1.55,interval95:[.81,.95]}}]};
    const rounds=[
      ['Açık mum, fiyat tetiği aşsa da','not-confirmed',read([trigger],at+step-1)],
      ['Yalnız fitil tetiği geçti','not-confirmed',read([bar(0,-.3,-.1,1.6,-.9)])],
      ['Kapanış doğrulandı, tarihsel destek yok','technical',active],
      ['Kapanış ve aynı kaynaklı tarihsel destek','supported',active,report],
      ['Başka kaynağın geçmiş testi destek sayılmaz','technical',active,{...report,source:source==='Kraken'?'biquote':'Kraken'}],
      ['Teyit sonrası hedefe dokunuldu','not-confirmed',read([trigger,bar(1,1,3,6.4,.5)],at+2*step+1)],
      ['Teyitten sonra mum boşluğu','not-confirmed',read([trigger,last],at+3*step+1)],
      ['Fiyat tetiğin içine geri kapandı','reverted',read([trigger,bar(1,1,-.15,1.3,-.6)],at+2*step+1)],
      ['Mumlar güncel, giriş fırsatı eskidi','window',read([trigger,follow,last],at+3*step+1)],
      ['Maliyet sonrası hedef mesafesi riski karşılamıyor','risk',active,null,1000],
    ];
    for(const [caseName,expected,reading,witness=null,cost=0] of rounds){
      const trial=lines.length+1, actual=decide(plan,reading,witness,cost);
      assert.equal(actual.reason,expected,'Tur '+trial+' '+scope+' '+caseName);
      if(expected==='technical'||expected==='supported'){
        assert.equal(actual.levels.entry,trigger[4]);assert.equal(actual.levels.target,plan.target);
        assert.equal(actual.levels.stop,plan.stop);assert.equal(actual.levels.supported,expected==='supported');
      }else assert.equal(actual.levels,null);
      const old=baseline?baseline(plan,reading,witness,cost):undefined;
      if(baseline){
        const note=old&&!actual.levels?'v98 eski girişi gösteriyordu; v99 kaldırıyor.':'Beklenen davranış korundu.';
        lines.push([trial,scope,direction>0?'Yukarı':'Aşağı',caseName,readLabels[actual.reason],note]);
      }else lines.push(trial);
    }
  }
}
assert.equal(lines.length,100);
if(baseline){
  console.log('# ADAM Milky Way: pozisyon akışı için 100 deneme');
  console.log('\nHer satır farklı piyasa/yön/durum birleşimidir. Fiyatlar örnektir; piyasa testi, getiri tahmini ve emir değil.');
  console.log('\n| Tur | Örnek kapsam | Yön | Denenen durum | v99 sonucu | v98 karşılaştırması |\n|---:|---|---|---|---|---|');
  for(const row of lines)console.log('| '+row.join(' | ')+' |');
  console.log('\n**Ek akış kontrolü:** Tarama kartı ve grafik aynı masraf, fiyat ve teyit kurallarını kullanıyor. Ek bir test, tarihsel destek iyi olsa bile teyit kapanışı çok uzağa kaçtıysa taramanın planı hazır göstermediğini doğruluyor.');
}else console.log('100 distinct position rounds passed: five scopes, both sides, ten market paths per scope and side.');
