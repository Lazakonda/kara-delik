// All distances are from the last closed candle to the nearest EDGE of
// a wick zone. Display-only measurements, independent of plan selection.
export function fxSelection(proof,scope){
  if(!scope||!proof)return proof;
  const levels=scope==='sub'&&proof.coincident?proof.localLevels:proof.levels.filter(z=>z.scope===scope);
  const event=proof.channels?.[scope];
  if(!event||levels?.length!==2)return null;
  return {...proof,...event,levels,selectedPart:scope,coincident:false,higher:scope==='main'?proof.higher:null};
}

export function fxReport(data,mode,{symbol,source,t,price,time}){
  const method=mode==='method',draw=mode==='draw',distances=mode==='distance';
  const summary=t('FX uses closed candles. Exact FxMatik equivalence is unverified.',
    'FX kapanmış mumlardan hesaplanır. FxMatik ile formül eşleşmesi doğrulanmadı.');
  const rules=[
    t('Local range uses 12–20 candles. Main uses up to 20 complete higher bars or a wider same-period range.',
      'Ara kanal 12–20 mumdan hesaplanır. Ana kanal için üst periyottan en fazla 20 tam mum veya aynı periyotta daha geniş bir aralık kullanılır.'),
    t('Touches must be at least three bars apart with a retreat between them. * marks a provisional extreme.',
      'Bağımsız temaslar arasında en az üç mum farkı ve fiyatta geri çekilme aranır. * tek temaslı geçici sınırı gösterir.'),
    t('A wick alone does not break the outer edge. A retest requires a later candle to touch that edge and close outside.',
      'Tek başına fitil kırılım sayılmaz. Geri test için sonraki bir mumun dış sınıra değip yine dışarıda kapanması gerekir.'),
    t('For up to 12 closes, a break of a repeated local level uses its pre-break range. A close back inside ends the hold.',
      'Çok temaslı ara sınır kırılırsa önceki aralık en fazla 12 kapanış boyunca izlenir. Kanala dönüş kapanışı bu takibi bitirir.')];
  if(!data)return {text:(method?summary+'\n':'')+t('I need a loaded chart and 13 consecutive closed candles with a measurable range.',
    'FX için yüklenmiş bir grafik, art arda kapanmış en az 13 geçerli mum ve ölçülebilir bir fiyat aralığı gerekiyor.'),details:rules.join('\n')};
  const last=data.close,step=data.interval*60;
  const heading=symbol+' · '+data.interval+t(' min',' dk')+' · '+t('Close ','Kapanış ')+price(last);
  const lines=method?[summary,...rules]:draw?[]:[heading];
  const details=[heading+' · '+source+' · '+time(data.cutoff)];
  const span=m=>m%1440===0?m/1440+t(' d',' g'):m%60===0?m/60+t(' h',' sa'):m+t(' min',' dk');
  const name=z=>z.role==='roof'?t('Roof','Çatı'):t('Floor','Zemin');
  const zone=z=>[...new Set([z.price,z.inner].sort((a,b)=>a-b).map(p=>price(p)))].join(' – ');
  const delta=z=>Math.max(Math.min(z.price,z.inner)-last,last-Math.max(z.price,z.inner),0);
  const levels=data.levels;
  if(distances){
    const nearest=Math.min(...levels.map(delta));
    const labels=levels.filter(z=>delta(z)===nearest).map(z=>
      (z.scope==='main'?t('Main','Ana'):t('Local','Ara'))+' '+name(z)+' '+zone(z));
    lines.push(t('Nearest · ','En yakın · ')+labels.join(' / '));
  }
  for(const scope of ['main','sub']){
    const pair=levels.filter(z=>z.scope===scope);
    if(pair.length!==2)continue;
    const [floor,roof]=pair,ev=data.channels[scope];
    const label=scope==='main'?t('Main','Ana'):t('Local','Ara');
    const title=draw?label+t(' channel (',' kanal (')+span(floor.minutes)+')':label+' · '+span(floor.minutes);
    const side=ev.side==='up'?roof:floor;
    const wick=ev.wickUp&&ev.wickDown?t('Both sides swept, close inside','İki sınır da fitille aşıldı, kapanış içeride'):
      ev.wickUp?t('Wick above roof, close inside','Fitil çatı üstünde, kapanış içeride'):
      ev.wickDown?t('Wick below floor, close inside','Fitil zemin altında, kapanış içeride'):'';
    const boundary=name(side);
    const provisional=ev.side&&!side.confirmed?t(' · provisional',' · geçici sınır'):'';
    const status=ev.phase==='broken'?boundary+t(' broken on close · waiting for retest',' kapanışla kırıldı · geri test bekleniyor'):
      ev.phase==='held'?boundary+t(' retested · held outside',' yeniden test edildi · kapanış dışarıda'):
      ev.phase==='returned'?boundary+t(' break · back inside',' kırılımı sonrası kanala döndü'):
      wick||(delta(roof)===0?t('Inside roof zone','Çatı bölgesinde'):delta(floor)===0?t('Inside floor zone','Zemin bölgesinde'):t('Inside channel','Kanal içinde'));
    const distance=z=>name(z)+' '+(delta(z)===0?t('in zone','bölgede'):price(delta(z))+' ('+
      (delta(z)/last*100).toLocaleString(t('en-US','tr-TR'),{maximumSignificantDigits:3})+'%)');
    const limits=pair.map(z=>name(z)+' '+(draw?price(z.price):zone(z))+(z.confirmed?'':' *')).join(' / ');
    const gap=pair.map(distance).join(' · ');
    const eventTimes=[[ev.breakAt,t('Break','Kırılım')],[ev.retestAt,t('Retest','Geri test')],[ev.returnAt,t('Return','Dönüş')]]
      .filter(([at])=>at).map(([at,key])=>key+' '+time(at)).join(' · ');
    if(!method){
      lines.push(title+' · '+status+provisional);
      if(mode==='retest'){
        if(eventTimes)lines.push(eventTimes);
        if(!ev.retestAt)lines.push(t('No confirmed retest in this window.','Bu aralıkta teyitli geri test yok.'));
      }
      else lines.push(distances?gap:limits);
    }
    details.push(title+' · '+floor.count+' × '+span(floor.minutes)+' · '+status+provisional,limits,t('Distance · ','Mesafe · ')+gap);
    if(ev.frozen)details.push(t('Pre-break local levels · close ','Kırılım öncesi ara seviyeler · kapanış ')+(ev.age+1)+'/12');
    if(eventTimes)details.push(eventTimes);
    for(const z of pair){
      const hits=z.wicks.map((at,i)=>at==null?'':price(z.tips[i])+' ('+time(at+step)+')').filter(Boolean);
      details.push(name(z)+' · '+z.touches+t(' touch(es) · last three wick closes',' temas · son üç temas mumunun kapanışı')+'\n'+hits.slice(-3).join(' → '));
    }
  }
  if(!method&&levels.some(z=>!z.confirmed))lines.push(t('* Single touch, provisional.','* Tek temaslı, geçici sınır.'));
  if(data.coincident)details.push(t('Both ranges overlap. Shown once.','İki kanal çakıştığı için tek katman gösteriliyor.'));
  if(data.fxEvents?.length){
    const recorded=data.fxEvents.filter(e=>e.label&&
      (e.scope==='market'?!data.selectedPart:levels.some(z=>z.scope===e.scope&&z.role===e.role)));
    if(recorded.length)details.push(t('Verified candle events · close','Teyitli mum olayları · kapanış')+'\n'+
      recorded.map(e=>e.label+' · '+time(e.time+step)+' · '+price(e.price)).join('\n'));
  }
  if(draw)details.push(t('● Pivot · △ ▽ break · ○ retest · × return. Markers use closed candles in view.',
    '● Temas · △ ▽ kırılım · ○ geri test · × dönüş. İşaretler görünür kapanmış mumları kullanır.'));
  if(!method&&!draw)details.push(...rules);
  return {text:lines.join('\n'),details:details.join('\n')};
}
