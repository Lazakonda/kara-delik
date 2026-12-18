const normalize=input=>input.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
 .replace(/[^a-z0-9]+/g,' ').trim();
export function isAdamImageReading(input){
 return typeof input==='string'&&input.length<=100&&
 /^(?:(?:bu )?(?:grafik )?gorseli (?:acikla|oku|anlat)|bu gorsel(?:de ne var| ne gosteriyor)|(?:describe|read|explain) (?:the |this )?(?:chart )?image)$/.test(normalize(input));
}
export function readAdamImageReading({active=false,busy=false,failed=false,bodies=0,wicks=0,structure=false,scale='none',cropped=false}={}){
 if(busy)return {kind:'busy'};
 if(!active)return {kind:'none'};
 if(failed||!Number.isSafeInteger(bodies)||bodies<=0||!Number.isSafeInteger(wicks)||wicks<0||wicks>bodies)return {kind:'unclear'};
 return {kind:'ready',bodies,wicks,structure:structure===true,scale:['manual','auto','checking'].includes(scale)?scale:'none',cropped:cropped===true};
}
export function formatAdamImageReading(facts,{phrase=(en,tr)=>tr}={}){
 if(facts.kind==='busy')return phrase('The local image is still being inspected. Ask again when it finishes.','Görsel incelemesi sürüyor. Tamamlanınca tekrar sor.');
 if(facts.kind==='none')return phrase('No chart image is open. In ADAM, use + → Open chart image for local review.',
  'Açık bir grafik görseli yok. ADAM’da + → Grafik görselini yükle ve incele yolunu kullan.');
 if(facts.kind!=='ready')return phrase('I could not read reliable candle traces in this image. Try a clearer image or select just the candles.',
  'Görselde güvenilir mum izleri okuyamadım. Daha net bir görsel dene ya da yalnız mumların olduğu alanı seç.');
 const scale={
  manual:phrase('The price scale was set manually.','Fiyat ölçeği elle ayarlandı.'),
  auto:phrase('The price scale was read from the image; it is not a live quote.','Fiyat ölçeği görselden okundu; canlı fiyat değil.'),
  checking:phrase('The price scale is still being checked.','Fiyat ölçeği hâlâ kontrol ediliyor.'),
  none:phrase('The price scale is unclear, so I’m not giving a level.','Fiyat ölçeği belirsiz, bu yüzden seviye vermiyorum.'),
 }[facts.scale];
 return [
  facts.structure?phrase('I can distinguish a candle pattern in the image.','Görselde bir mum yapısı seçilebiliyor.'):
   phrase('Some candle traces are visible, but the structure is unclear.','Mum izleri seçiliyor ama genel yapı belirsiz.'),
  facts.bodies+phrase(' candle bodies detected, ', ' mum gövdesi tespit edildi, ')+facts.wicks+
   phrase(' with visible wicks.',' tanesinde fitil izi var.'),
  scale,
  facts.cropped?phrase('This reading uses only the selected crop.','Bu okuma yalnızca seçtiğin alana ait.'):'',
  phrase('Local screenshot reading, not live market data.','Yerel ekran görüntüsü okuması; canlı piyasa verisi değil.')
 ].filter(Boolean).join('\n\n');
}
