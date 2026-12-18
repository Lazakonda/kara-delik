const normalize=value=>String(value??'').toLocaleLowerCase('tr').replace(/ı/g,'i')
 .normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
const asks=new Set(['bu grafik icin ne hatirliyorsun','bu grafikte neyi hatirliyorsun','bu grafigin hafizasinda ne var',
  'hatirladigin grafik konusu ne','what do you remember about this chart','what chart topic is saved']);
export const isAdamScopedMemoryRead=value=>asks.has(normalize(value));

export function readAdamScopedMemory(scope,memory){
 if(!scope||typeof scope.symbol!=='string'||!scope.symbol||
    typeof scope.interval!=='string'||!/^\d{1,4}$/.test(scope.interval)||
    !['Kraken','biquote'].includes(scope.source))return {kind:'unavailable'};
 if(!memory?.enabled())return {kind:'off'};
 const topic=memory.get(scope);
 return topic==='fvg'||topic==='breaks'?{kind:'topic',topic}:{kind:'empty'};
}
export function formatAdamScopedMemory(result,{phrase=en=>en}={}){
 if(result.kind==='unavailable')return [phrase('A verified chart is needed to read a saved topic.',
   'Kayıtlı konuyu okumak için bağlamı doğrulanmış bir grafik gerekiyor.')];
 if(result.kind==='off')return [phrase('Chart memory is off on this device. Nothing changed.',
   'Grafik hafızası bu cihazda kapalı. Değişiklik yapılmadı.')];
 if(result.kind==='empty')return [phrase('No topic is saved for this chart.','Bu grafik için kayıtlı konu yok.')];
 return [phrase('Saved topic: ','Kayıtlı konu: ')+(result.topic==='fvg'?'FVG':phrase('Structure break','Yapı kırılımı')),
   phrase('Only the last topic is stored here for up to 7 days, not messages or prices.',
     'Bu tarayıcıda yalnız son konu, en fazla 7 gün saklanır. Mesajlar ve fiyatlar saklanmaz.')];
}
