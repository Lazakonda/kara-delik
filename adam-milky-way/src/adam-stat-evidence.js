const key=value=>String(value??'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD')
  .replace(/\p{M}/gu,'').replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ');
const requests=new Set(['sayima hangi mumlar girdi','bu istatistigi nasil hesapladin','bu istatistik nasil hesaplandi',
  'istatistikte kac ornek kullandin','istatistik orneklemi','how was this statistic calculated','which candles were counted']);
export const isAdamStatEvidence=value=>requests.has(key(value));
const count=n=>Number.isSafeInteger(n)&&n>=0?n:null;
export function formatAdamStatEvidence(prior,{phrase=en=>en,time=String}={}){
  const stats=prior?.measure;
  if(!stats||!['counts','streak'].includes(prior.kind))return null;
  const observed=count(prior.kind==='counts'?stats.checked:stats.valid);
  const first=stats.firstOpen,last=stats.lastClose;
  if(!observed||!Number.isFinite(first)||!Number.isFinite(last)||last<=first)return null;
  const lines=[
    phrase('Visible closed-candle sample: ','Görünür kapanmış mum örneklemi: ')+observed,
    phrase('From opening to last close (UTC): ','İlk açılıştan son kapanışa (UTC): ')+time(first)+' – '+time(last),
  ];
  if(prior.kind==='counts'){
    const limit=count(stats.limit),gaps=count(stats.gaps),invalid=count(stats.invalid),open=count(stats.open);
    if(!limit||observed>limit||[gaps,invalid,open].includes(null))return null;
    lines.push(phrase('Requested maximum: ','İstenen üst sınır: ')+limit,
      phrase('A close above, below or equal to its open was counted as up, down or flat.',
        'Kapanış açılışın üstündeyse yükseliş, altındaysa düşüş, eşitse yatay sayıldı.'),
      phrase('Time gaps / invalid / open: ','Zaman boşluğu / geçersiz / açık: ')+[gaps,invalid,open].join(' / '));
  }else{
    const streak=count(prior.length),resolved=count(stats.resolved),unresolved=count(stats.unresolved),breaks=count(stats.breaks);
    const awaiting=count(stats.awaiting??0);
    if(!streak||[resolved,unresolved,breaks,awaiting].includes(null)||resolved+unresolved>observed||awaiting>unresolved)return null;
    lines.push(phrase('Only the first threshold in a continuous red streak was counted.',
      'Kesintisiz kırmızı dizinin yalnızca ilk eşik noktası sayıldı.'),
      phrase('Streak threshold: ','Dizi eşiği: ')+streak,
      phrase('Next close observed / unverified: ','Sonraki kapanış gözlendi / doğrulanamadı: ')+resolved+' / '+unresolved,
      phrase('Gaps or unusable rows broke sequences: ','Diziyi kesen boşluk/geçersiz satır: ')+breaks);
    if(awaiting)lines.push(phrase('Of the unverified closes, still forming (not counted): ',
      'Doğrulanmayan kapanışlardan hâlâ oluşan (orana katılmadı): ')+awaiting);
  }
  return lines;
}
