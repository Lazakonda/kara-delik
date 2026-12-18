import {channelWatchView,channelWatchMilestones} from './channel-watch-view.js?v=99433';
const key=value=>String(value??'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i')
  .replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ');
const requests=new Set(['kanal gecisini ozetle','kanal gecislerini ozetle','kanal ozeti','cati zemin ozeti',
  'kanal gecisi ne durumda','summarize channel transition','channel transition summary','channel summary']);
export const isAdamChannelSummary=value=>requests.has(key(value));
export function adamChannelSummary(channel,{phrase=(en)=>en,price=String,time=String}={}){
  if(!channel?.snapshot||!Number.isFinite(channel.cutoff))return null;
  const {snapshot,cutoff}=channel;
  const {counts,lines,state}=channelWatchView(snapshot,{cutoff});
  if(state==='unavailable')return null;
  const roof=lines.find(x=>x.role==='roof'&&!x.historical);
  const floor=lines.find(x=>x.role==='floor'&&!x.historical);
  const labels={
    active:phrase('Confirmed channel','Teyitli kanal'),
    'watching-break':phrase('Close outside the band; retest pending','Bant dışında kapanış var; geri test bekleniyor'),
    forming:phrase('Previous channel ended; new band unconfirmed','Önceki kanal bitti; yeni bant henüz teyit edilmedi'),
    'returned-old':phrase('Price returned to the previous band','Fiyat önceki banda döndü'),
    'no-band':phrase('No verified band','Doğrulanmış bant yok'),
  };
  const milestones={
    break:phrase('Close outside prior band','Eski kanal dışında kapanış'),
    retest:phrase('Retest held','Geri test tuttu'),
    accepted:phrase('New band confirmed','Yeni kanal teyit edildi'),
    returned:phrase('Return to prior band','Eski kanala dönüş'),
  };
  return [labels[state],
    roof&&floor?[phrase('Roof','Çatı')+' '+price(roof.price)+' · '+phrase('Tests','Deneme')+' '+counts.roof,
      phrase('Floor','Zemin')+' '+price(floor.price)+' · '+phrase('Tests','Deneme')+' '+counts.floor].join(' | '):'',
    ...channelWatchMilestones(snapshot,cutoff).map(m=>milestones[m.id]+' · '+time(m.at)),
    phrase('Closed candles through: ','Son değerlendirilen kapanış: ')+time(cutoff),
    phrase('This summary did not change the chart or create an order.','Özet grafiği değiştirmedi; emir oluşturmadı.'),
  ].filter(Boolean);
}
