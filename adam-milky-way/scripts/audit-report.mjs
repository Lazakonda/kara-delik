import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import path from 'node:path';
assert(process.argv[2],'Pass a private receipt directory.');
const dir=path.resolve(process.argv[2]);
const index=readdirSync(dir).filter(name=>/^round-\d{3}\.json$/.test(name)).sort();
let releases={};
try{releases=JSON.parse(readFileSync(path.join(dir,'release-notes.json'),'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
const all=index.map(name=>JSON.parse(readFileSync(path.join(dir,name),'utf8')));
const completed=all.filter(row=>row.status==='passed'&&row.entries?.length===2&&row.entries.every(x=>x.passed));
const byDate=value=>typeof value==='string'?value.replace('T',' ').replace(/\.\d+Z$/,' UTC'):'—';
const escape=value=>String(value??'—').replace(/[\r\n]+/g,' ').replaceAll('|','\\|');
const output=[
 '# ADAM Milky Way · 100 tur günlüğü',
 '',
 '**Tamamlanan tur: '+completed.length+' / 100.** Oluşturulma: '+byDate(new Date().toISOString())+'.',
 '',
 'Her tur önce gerçek Chromium’da örnek şifre, doğru/yanlış giriş ve sürüm geçişiyle başlar. Ardından bütün depo testleri çalışır: Samanyolu/boşta sahne, Örümcek/görsel okumaları, grafik/veri ve senaryolar, Günlük/yedekleme, özel bağlantılar ve diğer arayüz kuralları.',
 'Bu, tarayıcı ve otomatik yazılım doğrulamasıdır; gerçek kullanıcı hesabı, aracı kurum, özel bildirim teslimi veya yatırım başarısı kanıtı değildir. Her tur ayrı çalıştırmadır; her turda sürüm çıkarmak veya değişiklik yapmak zorunlu tutulmaz.',
 '',
 '| Tur | Sürüm | Başlangıç | Bitiş | Giriş | Tam paket | Sonuç ve değişiklik |',
 '|---|---|---|---|---|---|---|',
];
const seen=new Set();
for(const row of all){
  const browser=row.entries?.find(x=>x.name==='entry-browser'), suite=row.entries?.find(x=>x.name==='whole-regression');
  const size=browser?.short?.match(/\b(\d+)px/);
  const verified=suite?.short?.match(/(\d+) JavaScript modules and (\d+) test files/);
  const change=!seen.has(row.version)?releases[row.version]??'Kayıtlı sürümde doğrulama başladı.':'Bu turda sürüm değişmedi.';
  const issues=[browser,suite].filter(x=>x&&!x.passed).map(x=>x.name==='entry-browser'?'Giriş aşaması geçmedi':'Tam paket geçmedi');
  const result=row.status==='passed'?'Geçti. '+change:'Bekliyor. '+issues.join(' / ')+'. Bu tur tamamlanmış sayılmaz.';
  output.push('| '+[row.lap,row.version,byDate(row.start),byDate(row.end),
    browser?.passed?('Geçti'+(size?' · '+size[1]+' px':'')):browser?'Durdu':'—',
    suite?.passed?('Geçti'+(verified?' · '+verified[1]+' modül / '+verified[2]+' test dosyası':'')):suite?'Durdu':'Çalışmadı',
    result].map(escape).join(' | ')+' |');
  if(row.status==='passed')seen.add(row.version);
}
let interrupted=[];
try{interrupted=readFileSync(path.join(dir,'attempts.ndjson'),'utf8').split('\n').filter(Boolean)
  .map(line=>JSON.parse(line)).filter(row=>row.status==='blocked');}
catch(e){if(e.code!=='ENOENT')throw e;}
if(interrupted.length){
  output.push('','## Tamamlanmayan denemeler');
  for(const row of interrupted){
    const stage=row.entries?.find(x=>!x.passed);
    output.push('- Tur '+row.lap+' · '+row.version+' · '+byDate(row.end)+': '+
      (stage?.name==='entry-browser'?'tarayıcı giriş kontrolü':'tam test paketi')+
      ' durdu; tamamlanan tur sayısına eklenmedi.');
  }
}
if(releases.setup)output.push('','**Hazırlık notu:** '+releases.setup);
console.log(output.join('\n'));
