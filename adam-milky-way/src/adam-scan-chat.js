const norm=value=>String(value??'').toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD')
 .replace(/\p{M}/gu,'').replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ');
export function readAdamScanOrWorkspace(input){
 const text=norm(input).replace(/^(?:(?:bana|lutfen|adam|simdi) )+/,'');
 if(/\b(?:emir|alarm|sil|kapat|kur|gosterme|acma|tarama yapma|dont|not)\b/.test(text))return null;
 if(/^(?:calisma alani(?:ni)?(?: ayarlari(?:ni)?)?|calisma alani ayarlari)(?: (?:ac|goster|getir))?$/.test(text))return 'workspace';
 if(/^(?:chart analysis|analiz|grafigi analiz et|piyasayi oku|grafik ayrintilari(?:ni goster)?|grafik analizi|piyasa analizi(?:ni goster)?)$/.test(text))return 'analysis';
 if(/^(?:market scan results|market scan|piyasayi tara|piyasa tara|senaryo tara|tara|(?:senaryo |piyasa )?tarama sonuclari(?:ni)?(?: (?:goster|ver|getir))?|en iyi 10 senaryo(?:yu goster)?)$/.test(text))return 'scan';
 return null;
}
export function formatAdamScanSnapshot(report,{phrase=(en)=>en,price=String}={}){
 if(!report?.total)return phrase('No current scan results yet.','Henüz güncel tarama sonucu yok.');
 const c=report.coverage;
 const rows=[phrase('Market scan','Piyasa taraması')+(report.interval?' · '+report.interval+phrase(' min',' dk'):''),
   phrase(c.assessed+'/'+report.total+' markets assessed.',c.assessed+'/'+report.total+' piyasa değerlendirildi.'),
   phrase('Confirmed: ','Teyitli: ')+report.confirmed+' · '+phrase('Awaiting trigger: ','Tetik bekliyor: ')+report.waiting+
   ' · '+phrase('Data issues: ','Veri sorunu: ')+c.issues];
 if(c.pending)rows.push(phrase(c.pending+' pending; shortlist is provisional.',c.pending+' piyasa bekliyor; liste geçici.'));
 if(c.expiredAssessments)rows.push(phrase(c.expiredAssessments+' expired results are not ranked.',c.expiredAssessments+' eski sonuç sıralamaya alınmadı.'));
 if(!report.results.length)rows.push(phrase('No confirmed scenario in the assessed markets.','Değerlendirilen piyasalarda teyitli senaryo yok.'));
 for(const item of report.results) rows.push(item.symbol+' · '+(item.target>item.entry?'LONG':'SHORT')+' · '+phrase('Entry ','Giriş ')+price(item.entry,item.symbol)+
   ' · TP '+price(item.target,item.symbol)+' · SL '+price(item.stop,item.symbol));
 rows.push(phrase('Based on closed candles. No order was sent.','Kapanmış mumlara dayanır. Emir gönderilmedi.'));
 return rows.join('\n');
}
