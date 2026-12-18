import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const take=(from,to)=>{
 const a=source.indexOf(from),b=source.indexOf(to,a+from.length);
 assert(a>=0&&b>a,from);return source.slice(a,b);
};
const html=`<!doctype html><html lang=tr><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><label>ADAM <input id=message></label><button>Gönder</button></form><p id=answer role=status></p>
<script type=module>
import {readAdamFvgFollowup,pinAdamFvgFollowup,recheckAdamFvgFollowup,formatAdamFvgFirstTouch} from '/src/adam-fvg-followup.js';
import {readAdamBreakExplanation,formatAdamBreakExplanation,recheckAdamFocusedBreak,pinAdamFocusedBreak} from '/src/adam-break-selection.js';
import {adamTermExplanations} from '/src/adam-chart-action.js';
const phrase=(_,tr)=>tr,priceText=String,timeLabel=String;
const answer=document.getElementById('answer'),present=(text,state)=>{answer.textContent=text;answer.dataset.state=state;};
const chartReadingDock={isOpen:()=>true,showResearchAction(){}};
const bar=(t,lo,hi)=>[t,lo,hi,lo,hi];
const bars=[bar(0,1,3),bar(60,2,7),bar(120,5,8),bar(180,5,9),bar(240,3,9)];
const revealed=()=>bars,loadedInterval='1',source='biquote';
let symbol='XAU/USD',chartQuestion=null;
const currentSymbol=()=>[symbol],adamFvgFollowupScope=()=>symbol;
const breakout={kind:'BOS',side:'up',level:10,previousClose:9,close:11,closedAt:240};
const currentFocusedBreakProof=pin=>recheckAdamFocusedBreak(pin,symbol,[breakout]);
const currentAdamBreakInventory=()=>null,currentPinnedAdamBreak=()=>null,pinAdamBreakRow=()=>null;
const fvgEvidenceLabels=()=>[],adamFvgContactCandle=()=>null;
window.seed=kind=>{symbol='XAU/USD';chartQuestion=kind==='fvg'?
 {focusedFvg:pinAdamFvgFollowup(symbol,['fvg',5,'FVG',0,3],bars,60)}:
 kind==='break'?{focusedBreakProof:pinAdamFocusedBreak(symbol,180,breakout)}:null;};
window.changeMarket=()=>{symbol='EUR/USD';};
${take('function currentAdamFvgReference(){','function getAdamDraftIntent(input){')}
function renderChartAnswer(){
 ${take('  if(chartQuestion.termExplanations?.length){','  if(chartQuestion.breakChoice){')}
 ${take('  if(chartQuestion.breakExplanation){','  if(chartQuestion.breakPick){')}
 ${take('  if(chartQuestion.fvgFollowup){','  if(chartQuestion.fvgInventory){')}
}
document.querySelector('form').addEventListener('submit',event=>{
 event.preventDefault();
 const input=document.getElementById('message').value;
 ${take('  const fvgFollowup=','  if(chartReadingDock?.isOpen()&&isAdamHelp(input))')}
 ${take('  const breakExplanation=','  const breakRow=')}
 ${take('  const termExplanations=','  const earlyGuard=')}
 chartQuestion=null;present('Bu bağlam için özel takip sorusu yok.','unmatched');
});
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}
 catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:720},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5500);
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor();
  const ask=async (query,answer,state='ready')=>{
   await page.getByLabel('ADAM').fill(query);await page.getByRole('button',{name:'Gönder'}).click();
   assert.match(await page.locator('#answer').textContent(),answer,query);
   assert.equal(await page.locator('#answer').getAttribute('data-state'),state);
  };
  await ask('Peki, doldu mu?',/özel takip sorusu yok/,'unmatched');
  await ask('FVG tamamen doldu mu?',/Önce bu grafikte/,'blocked');
  await page.evaluate(()=>window.seed('fvg'));
  await ask('Peki, doldu mu?',/uzak sınırına ulaştı[\s\S]*XAU\/USD/);
  await ask('Peki ya ilk temas hangi mumda oldu?',/İlk temas mumunun kapanışı: 240/);
  await ask('Ona değdi mi?',/fitil bu FVG’ye temas etti/);
  await page.evaluate(()=>window.changeMarket());
  await ask('Doldu mu?',/Aynı FVG’yi bu grafikte doğrulayamadım/,'blocked');
  await page.evaluate(()=>window.seed('break'));
  await ask('Fitil mi, kapanış mı?',/Teyit kapanışı: 11/);
  await ask('Peki hangi mumda oldu?',/BOS · Yukarı · 240/);
  await page.evaluate(()=>window.changeMarket());
  await ask('Kapanış teyitli mi?',/Kırılımları yeniden listele/,'blocked');
  await page.evaluate(()=>window.seed('fvg'));
  await ask('Mum gölgesi nasıl okunur?',/Mum fitili:.*en yüksek veya en düşük/);
  await ask('Üst bant neye denir?',/Çatı \/ Zemin: Kanalın üst ve alt sınırları/);
  await ask('Yeniden test ne işe yarar?',/Geri test: Fiyatın kırılan seviyeye yeniden dönüp/);
  await ask('FVG doldu mu ve emir aç',/özel takip sorusu yok/,'unmatched');
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('ADAM glossary and natural FVG/break follow-ups: real submit and answer handlers, 320/390/1440, pinned scope and missing context verified.');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
