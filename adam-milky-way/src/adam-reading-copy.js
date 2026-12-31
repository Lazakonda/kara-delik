// Bilingual, compact chart reading. Every displayed boundary is derived
// from candles before the test, and every timestamp denotes a close.
import {rsiText} from './adam-rsi-display.js?v=99988';
const period=(m,t)=>m%1440===0?m/1440+t('d',' gün'):m%60===0?m/60+t('h',' sa'):m+t('m',' dk');
const arrow=d=>d===1?'↑':d===-1?'↓':d===0?'→':'—';
const events={
  'gap-up':['The whole candle is above the prior high.','Mumun tamamı önceki tepenin üstünde.'],
  'gap-down':['The whole candle is below the prior low.','Mumun tamamı önceki dibin altında.'],
  'break-up':['Closed above the prior high.','Önceki 20 mumun tepesinin üstünde kapandı.'],
  'break-down':['Closed below the prior low.','Önceki 20 mumun dibinin altında kapandı.'],
  'wick-up':['Upper wick crossed the high. The close is back inside.','Üst fitil tepeyi aştı, kapanış bant içinde.'],
  'wick-down':['Lower wick crossed the low. The close is back inside.','Alt fitil dibi aştı, kapanış bant içinde.'],
  both:['Both edges crossed. The order is unknown.','İki sınır da aşıldı. Hangisinin önce geçildiği belirsiz.'],
  back:['Opened outside and closed inside the range.','Bant dışında açılıp içeride kapandı.'],
  edge:['Closed on the edge. No close beyond it.','Kapanış sınırda. Kırılım teyidi yok.'],
  inside:['Closed inside the prior range.','Kapanış önceki 20 mumun bandında.'],
  flat:['No price range.','Fiyat aralığı oluşmadı.']
};
const biasLabels={
  mixed:['Conflicting directions','Yönler çelişiyor'],up:['Upward bias','Yukarı eğilim'],
  down:['Downward bias','Aşağı eğilim'],neutral:['No clear direction','Belirgin yön yok'],
  limited:['Only one directional reading','Tek yön bulgusu']
};
const phase={
  waiting:['waiting for a retest','geri test bekleniyor'],held:['retest held','geri test tuttu'],
  reclaimed:['reclaimed on close','kapanışla geri alındı'],edge:['closed on the level','sınırda kapandı'],
  lost:['closed back through the level','kırılım korunmadı']
};

export function describeReading(scan,{price,time,t,interval}){
  const r=scan.reading;
  if(!r||!scan.context)return null;
  const ctx=scan.context,{band,frames,candle:c,recent:b}=r;
  const fmt=v=>v.toFixed(2).replace('.',t('.',','));
  const pct=v=>v==null?'—':t(Math.round(100*v)+'%','%'+Math.round(100*v));
  const sign=v=>v>0?'+':'';
  const stamp=v=>time(v);
  const event=t(...events[r.event]);
  const trend=t(...biasLabels[r.bias]);
  const direction=[period(Number(interval),t)+' '+arrow(r.trend),...frames.map(f=>period(f.minutes,t)+' '+arrow(f.trend)),
    t('Swings ','Yapı ')+arrow(ctx.structure),r.counterBreak?t('Break ','Kırılım ')+arrow(ctx.breakSide):''].filter(Boolean).join(' · ');
  const status=trend+' · '+direction;
  const edge=t('Prior 20 · ','Önceki 20 mum · ')+price(band.low)+' – '+price(band.high);
  const body=c.body==null?t('No candle range','Mum aralığı sıfır'):
    (c.open===c.close?t('Doji','Doji'):c.close>c.open?t('Bullish','Yükseliş mumu'):t('Bearish','Düşüş mumu'))+
      t(' · body ',' · gövde ')+pct(c.body)+t(' · close from low ',' · dipten kapanış ')+pct(c.position);
  const pressure=t('5 bars ','5 mum ')+(r.moveAtr===null?sign(r.move)+price(r.move):sign(r.moveAtr)+fmt(r.moveAtr)+' ATR');
  const rsi='RSI14 '+rsiText(ctx.rsi,t);
  const action=b?(b.direction>0?t('Upper break ','Üst kırılım '):t('Lower break ','Alt kırılım '))+price(b.level)+' · '+t(...phase[b.phase])+(b.ended&&b.ended<r.at?' · '+stamp(b.ended):''):
    t('No close outside in the last ','Son ')+Math.min(6,ctx.run-20)+t(' tests.',' mumda bant dışı kapanış yok.');
  const live=b&&!['lost','edge'].includes(b.phase);
  const check=live?price(b.level)+(b.direction>0?
    t(' · A close below would undo the break.',' altında kapanış kırılımı bozar.'):
    t(' · A close above would undo the break.',' üstünde kapanış kırılımı bozar.')):
    band.low===band.high?t('No distinct boundaries.','Ayrı alt ve üst sınır yok.'):
    t('Watch for a close outside ','Bant dışı kapanış için sınırlar · ')+price(band.low)+' – '+price(band.high);
  const details=[
    t('Last close ','Son kapanış ')+price(c.close)+' · '+stamp(r.at),
    edge+' · '+event,
    t('Low set at ','Dibin kapanış saati ')+stamp(band.lowAt+Number(interval)*60),
    t('High set at ','Tepenin kapanış saati ')+stamp(band.highAt+Number(interval)*60),
    (b?t('Level crossed ','Kırılan seviye ')+price(b.level):action)+(b?' · '+stamp(b.at):''),
    b?.tested?t('Level revisited · ','Seviye tekrar görüldü · ')+stamp(b.tested):'',
    b?.ended?t('Close back at or through the edge · ','Sınıra dönüş · ')+stamp(b.ended):'',
    check,
    body,
    c.body===null?'':t('Upper wick ','Üst fitil ')+pct(c.upper)+t(' · lower wick ',' · alt fitil ')+pct(c.lower),
    c.relative===null?'':t('True range / prior ATR14 · ','Gerçek aralık / önceki ATR14 · ')+fmt(c.relative),
    pressure+(r.travel===null?'':t(' · net change / total movement ',' · net değişim / toplam hareket ')+pct(r.travel)),
    t('Trend · ','Eğilim · ')+direction,
    t('The first close outside its preceding 20 bars sets the level for up to six candles. Only a later touch can count as a retest.',
      'Son altı mumda, önceki 20 mumun dışına çıkan ilk kapanışın kırdığı sınırı izlerim. Geri test için sonraki bir mumun bu sınıra değmesi gerekir.'),
    ...frames.map(f=>period(f.minutes,t)+' · '+stamp(f.at)+' · SMA20 '+price(f.sma)+' '+arrow(f.trend))
  ];
  for(const [points,name] of [[ctx.highs,t('Highs','Tepeler')],[ctx.lows,t('Lows','Dipler')]]){
    if(points.length===2)details.push(name+' · '+points.map(([at,p])=>price(p)+' ('+stamp(at+Number(interval)*60)+')').join(' → '));
  }
  details.push(t('Trend uses the change in SMA20 over four bars and the close. A pivot needs two bars on each side. Only complete higher bars count.',
    'Eğilim, SMA20’nin dört mumdaki değişimi ve kapanışla ölçülür. Dönüş için iki yanda ikişer mum gerekir. Üst periyotta yalnız tam mumlar sayılır.'));
  return {status,trend,direction,body,pressure,rsi,action,event,edge,check,live,details:details.filter(Boolean)};
}

export function readingAnswer(scan,reading,evidence,heading,source,mode,{price,time,t}){
  const r=scan.reading,{body,status,pressure,rsi,action,event,edge,check,live}=reading;
  const close=t('Close ','Kapanış ')+price(r.candle.close);
  const metrics=[close,pressure,rsi].join(' · ');
  const reason=r.recent?action:edge;
  const strength=r.travel==null?t('No close-to-close movement','Kapanışlar değişmedi'):
    t('Net change / path ','Net hareket / toplam yol ')+t(Math.round(r.travel*100)+'%','%'+Math.round(r.travel*100));
  let lines=[status,event,reason,metrics];
  if(live)lines.push(check);
  if(mode==='break'){
    const b=r.recent;
    lines=[event,edge,action,b?t('Break · ','Kırılım · ')+time(b.at):'',
      b?.tested?t('Retest · ','Geri test · ')+time(b.tested):'',
      b?.ended===r.at?t('Return · ','Dönüş · ')+time(b.ended):'',live?check:'',close];
  }
  if(mode==='candle'){
    const move=r.move===0?t('No net move','Net değişim yok'):r.move>0?t('Positive net move','Net hareket yukarı'):t('Negative net move','Net hareket aşağı');
    lines=[body,event,metrics,move+t(' · Order flow unknown',' · Emir akışı bilinmiyor'),status];
  }
  if(mode==='trend')lines=[status,evidence.summary.split(' · ')[0],metrics,strength,check];
  if((mode==='trend'||!mode)&&!r.frames.length)lines.push(t('Too few full higher bars.','Üst periyotta yeterli tam mum yok.'));
  if(mode==='levels')lines=[edge,event,action,live?check:'',...evidence.fx.slice(0,2)];
  if(mode==='zones')lines.push(...(evidence.fx.length?evidence.fx:[t('No measurable FX zone.','Ölçülebilir FX bölgesi yok.')]));
  else if(!mode){
    const relevant=evidence.fx.find(row=>!/ · (?:kanal içinde|inside)$/.test(row));
    if(relevant)lines.push(relevant);
  }
  const details=[source+' · '+t('Closed bars','Kapanmış mumlar')+' · '+scan.context.run,...reading.details,evidence.details[2],
    ...evidence.details.slice(3).filter(s=>!reading.details.some(row=>row.startsWith(s)))];
  return {text:[heading,...lines].filter(Boolean).join('\n'),details:details.filter(Boolean).join('\n')};
}
