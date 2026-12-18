import {channelWatchView} from './channel-watch-view.js?v=99433';
const key=value=>String(value??'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i')
  .replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ');
export function readAdamChannelAttempts(value){
  const text=key(value);
  const tr=text.match(/^(?:son )?(?:([1-3]) )?(cati|zemin) deneme(?:si|sini|leri|lerini)?(?: (?:goster|listele))?$/);
  const en=text.match(/^(?:list )?(?:last )?(?:([1-3]) )?(roof|floor) (?:tests?|attempts?)$/);
  const m=tr??en;if(!m)return null;
  return {count:Number(m[1]??3),role:['cati','roof'].includes(m[2])?'roof':'floor'};
}
export function adamChannelAttempts(channel,request,{phrase=en=>en,price=String,time=String}={}){
  if(!channel?.snapshot||!Number.isFinite(channel.cutoff)||!['roof','floor'].includes(request?.role)||
    ![1,2,3].includes(request.count))return null;
  const view=channelWatchView(channel.snapshot,{cutoff:channel.cutoff,expanded:true});
  if(view.state==='unavailable')return null;
  const name=request.role==='roof'?phrase('Roof','Çatı'):phrase('Floor','Zemin');
  const boundary=view.lines.find(line=>line.role===request.role&&!line.historical);
  if(!boundary)return [phrase('No verified active band to list its tests.','Denemeleri listelenecek teyitli aktif bant yok.')];
  const rows=view.attempts.filter(attempt=>attempt.role===request.role)
    .sort((a,b)=>b.end-a.end||b.choseAt-a.choseAt).slice(0,request.count);
  const outcomes={
    touched:phrase('Touch','Temas'),
    rejected:phrase('Rejected','Geri dönüş'),
    'closed-break':phrase('Close beyond boundary','Sınır dışında kapanış'),
  };
  return [
    name+' '+price(boundary.price)+' · '+phrase('Verified tests: ','Doğrulanmış deneme: ')+view.counts[request.role],
    ...rows.map((r,i)=>(i+1)+') '+outcomes[r.outcome]+' · '+phrase('Test price: ','Deneme fiyatı: ')+price(r.price)+
      ' · '+phrase('Test time: ','Deneme saati: ')+time(r.choseAt)+
      (r.end!==r.choseAt?' · '+phrase('Last closed candle in test: ','Denemedeki son kapanış: ')+time(r.end):'')),
    rows.length?'':phrase('No verified test in the active band.','Aktif bantta doğrulanmış deneme yok.'),
    phrase('A close beyond the boundary does not confirm a retest or a new band.',
      'Sınır dışındaki kapanış, geri test veya yeni bant teyidi sayılmaz.'),
  ].filter(Boolean);
}
