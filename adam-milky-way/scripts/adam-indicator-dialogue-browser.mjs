import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile('src/observatory.js','utf8');
function source(a,b){const start=app.indexOf(a),end=app.indexOf(b,start+a.length);assert(start>=0&&end>start);return app.slice(start,end);}
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form id=question-form><label>ADAM <input id=question-input></label><button>Gönder</button></form>
<output id=answer></output><button id=switch>Grafiği değiştir</button>
<div id=layers><button data-layer=fvg aria-pressed=false>FVG</button><button data-layer=sma20 aria-pressed=true>SMA20</button></div>
<select id=lens><option>240</option></select>
<script type=module>
import {readIndicatorDialogue,indicatorChoiceText} from '/src/adam-indicator-dialogue.js';
import {readAdamFvgFollowup,readAdamListedFvgFirstTouch,pinAdamFvgFollowup,recheckAdamFvgFollowup,formatAdamFvgFirstTouch} from '/src/adam-fvg-followup.js';
import {currentPinnedFvgRow,pinFvgRow} from '/src/adam-fvg-selection.js';
import {fvgEvidenceLabels} from '/src/adam-fvg-evidence.js';
import {readFvgInventory,isMultiFvgRequest,verifiedFvgInventory} from '/src/adam-fvg-inventory.js';
const priceText=String,timeLabel=String,parseFvgRowSelection=()=>null,isFvgRowWording=()=>false;
let english=false;
const byId=id=>document.getElementById(id),phrase=(en,tr)=>english?en:tr;
const view='bars',state='ready',source='biquote',chartBroker='',loadedInterval='240',replayEnd=null,chartOffset=0;
let bars=[[1]],analysis=null,treeHidden=false,controlMismatch=false;
const revealed=()=>bars,currentSymbol=()=>[tab];
let spotlight='',paired=false,custom=null,adamAverage=null,edits=0;
const pairWorkspace={isOpen:()=>paired};
let chartQuestion=null,tab='XAU/USD';
window.reveals=[];
const chartReadingDock={isOpen:()=>true,animateLayers:ids=>window.reveals.push(...ids),showResearchAction(action){if(action)throw Error('Unexpected chart action');}};
const currentAdamFvgReference=()=>null;
const adamFxActiveTab=()=>tab,chartTabOwner=()=>tab, adamLayerScope=()=>tab,layerSnapshot=()=>({key:tab,custom});
const objectTreeScope=()=>tab,objectTreeLayers={has:(_,id)=>id==='fvg'&&treeHidden};
const layerNames={fvg:['FVG','FVG'],sma20:['SMA20','SMA20']};
const control=id=>document.querySelector('[data-layer="'+id+'"]');
const activeAdamLayerControl=id=>{
 const actual=control(id).getAttribute('aria-pressed')==='true';
 return {actual,before:id==='fvg'&&controlMismatch?!actual:actual,scope:adamLayerScope(),owner:chartTabOwner(),ready:true,spotlight};
};
${source('function currentFvgList(request) {','function focusedBreakProofScope(')}
${source('function pinAdamListedFvgContact(list,index){','function adamFvgContactCandle(')}
${source('function currentAdamNamedLayerStatus(id){','function applyAdamLayerCommand(')}
const changeIndicators=action=>{edits++;control(action.id).setAttribute('aria-pressed','true');return {changed:true,text:layerNames[action.id][1]+' açıldı.'};};
const replyAdam=text=>{chartQuestion=null;byId('answer').textContent=text;};
const renderChartAnswer=()=>{
 const present=text=>{byId('answer').textContent=text;};
 ${source('  if(chartQuestion.fvgFollowup){','  if(chartQuestion.fvgInventory){')}
 ${source('  if(chartQuestion.fvgInventory){','  if(chartQuestion.chartIdentityAnswer){')}
 present(adamIndicatorDialogueReply(chartQuestion.indicatorDialogue).text);
};
${source('function adamCustomIsVisible(','function adamPresetControlsMatch(')}
${source('function currentAdamCustomSetup(){','function currentAdamNamedLayerStatus(')}
${source('function adamIndicatorDialogueOwner(){','function adamLayerScope() {')}
byId('question-form').addEventListener('submit',e=>{
 e.preventDefault();const rawMessage=byId('question-input').value;
 ${source('  const indicatorTalk=','  if(chartReadingDock?.isOpen()&&(submitted')}
 const input=rawMessage;
 ${source('  const fvgFollowup=','  if(chartReadingDock?.isOpen()&&isAdamHelp(input))')}
 ${source('  if(chartReadingDock?.isOpen()){\n    const index=parseFvgRowSelection(input);','  if(chartReadingDock?.isOpen()&&isAdamChartDataQuestion(input)){')}
 replyAdam('Eşleşmedi');
});
byId('switch').addEventListener('click',()=>{tab='EUR/USD';control('fvg').setAttribute('aria-pressed','false');});
window.emaFixture={
 language(value){english=value;},
 configure({type,periods,painted,focus='',pair=false}){
   custom=type?{type,periods}:null;adamAverage=painted?{painted}:null;spotlight=focus;paired=pair;
 },
 fvg({enabled=true,hidden=false,focus='',proof='',mismatch=false}){
   custom=null;adamAverage=null;paired=false;spotlight=focus;treeHidden=hidden;controlMismatch=mismatch;
   control('fvg').setAttribute('aria-pressed',String(enabled));
   const t=proof==='forming'?Math.floor(Date.now()/1000):100000;
   bars=[[t-28800,2,4,1,3],[t-14400,4,6,3,5],[t,7,8,6,7]];
   analysis={marks:proof?[['fvg',proof==='invalid'?7:6,'FVG',0,4]]:[]};
 },
 scope(q){if('tab' in q)tab=q.tab;if('pair' in q)paired=q.pair;renderChartAnswer();},
 far(){bars=bars.concat([[bars.at(-1)[0]+14400,4,7,4,6]]);},
 two({gap=false}={}){
   const t=100000,c=14400;
   bars=[[t,1,3,1,3],[t+c,2,7,2,7],[t+2*c,5,8,5,8],
     [t+(gap?4:3)*c,4,5,4,5],[t+(gap?5:4)*c,5,8,5,8],[t+(gap?6:5)*c,7,9,7,9]];
   analysis={marks:[['fvg',5,'FVG',0,3],['fvg',7,'FVG',3,5]]};paired=false;
 },
 edits:()=>edits
};
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('Content-Type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{res.setHeader('Content-Type','text/javascript').end(await readFile('.'+path));}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:800},isMobile:width===390,hasTouch:width===390});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  const send=async text=>{await page.getByLabel('ADAM').fill(text);await page.getByRole('button',{name:'Gönder'}).click();};
  const answer=()=>page.locator('#answer').textContent(),fvg=()=>page.locator('[data-layer=fvg]').getAttribute('aria-pressed');
  const inventoryInputs=["Grafikte neler açık?","Şu an hangi indikatörler aktif?","Grafikte şu anda hangi göstergeler açık?","Açık olan göstergeleri listele","Aktif indikatörleri göster","Grafikte açık olanları göster","Hangi göstergeler etkin?","Which indicators are active?","What indicators are on this chart?","Show active indicators"];
  const availableInputs=["Hangi indikatörleri ekleyebilirim?","Hangi göstergeleri kullanabilirim?","Eklenebilen göstergeleri göster","Tüm indikatörleri listeler misin?","Which indicators can I add?","List available indicators"];
  for(const english of [false,true]){
   await page.evaluate(en=>window.emaFixture.language(en),english);
   for(const input of inventoryInputs){
    await send(input);
    assert.match(await answer(),english?/^Currently on: SMA20/:/^Şu an açık: SMA20/,input);
    assert.doesNotMatch(await answer(),/FVG|EMA 20/,input);
   }
   for(const input of [...availableInputs,'Başka neler ekleyebilirim?','What else can I add?']){
    await send(input);
    assert.match(await answer(),english?/^Available indicators: FVG · SMA20/:/^Eklenebilen göstergeler: FVG · SMA20/,input);
    assert.doesNotMatch(await answer(),/Currently on|Şu an açık/,input);
   }
   assert.equal(await page.evaluate(()=>window.emaFixture.edits()),0);
   assert.equal(await fvg(),'false');
  }
  await page.evaluate(()=>window.emaFixture.language(false));
  await send('Şu an hangi indikatörler aktif?');
  await page.evaluate(()=>window.emaFixture.scope({tab:'BTC/USD'}));
  assert.match(await answer(),/Grafik veya göstergeler değişti/);
  assert.doesNotMatch(await answer(),/SMA20/);
  await page.evaluate(()=>window.emaFixture.scope({tab:'XAU/USD',pair:true}));
  await send('Grafikte neler açık?');assert.match(await answer(),/tekli mum grafiği/);
  await page.evaluate(()=>window.emaFixture.scope({pair:false}));
  assert.equal(await page.evaluate(()=>window.emaFixture.edits()),0);
  console.log(width+'px: 16 inventory questions and two follow-ups in both interface languages, no layer edits or stale list.');
  await send('ne var');assert.match(await answer(),/Şu an açık: SMA20/);assert.equal(await fvg(),'false');
  await send('indikatörü çiz');assert.match(await answer(),/hangisini ekleyeyim/);assert.equal(await fvg(),'false');
  await send('indikaötürleri ekrana ver');assert.match(await answer(),/hangisini ekleyeyim/);assert.equal(await fvg(),'false');
  await send('FVG');assert.match(await answer(),/FVG açıldı/);assert.equal(await fvg(),'true');
  await page.getByRole('button',{name:'Grafiği değiştir'}).click();
  await send('grafiğe yansıt');assert.match(await answer(),/Grafik değişti/);assert.equal(await fvg(),'false');
  const configure=q=>page.evaluate(x=>window.emaFixture.configure(x),q);
  const askList='Grafikte hangi göstergeler açık, EMA da var mı?';
  await send(askList);assert.match(await answer(),/Şu an açık: SMA20.*özel EMA ayarlı değil/s);
  await configure({type:'SMA',periods:[9],painted:[true]});
  await send(askList);assert.match(await answer(),/SMA 9.*özel EMA ayarlı değil/s);
  await configure({type:'EMA',periods:[9,21],painted:[true,true]});
  await send('Which indicators are active, and is EMA on?');
  assert.match(await answer(),/Şu an açık: SMA20 · EMA 9 \/ 21.*Görünür EMA: 9 \/ 21/s);
  await configure({type:'EMA',periods:[9,21],painted:[true,false]});
  await send(askList);assert.match(await answer(),/EMA 9 \/ 21 ayarlı, ancak çizginin görünür olduğunu doğrulayamadım/);
  assert.doesNotMatch(await answer(),/Şu an açık: [^\n]*EMA/);
  await configure({type:'EMA',periods:[9,21],painted:[true,true],focus:'fvg'});
  await send(askList);assert.match(await answer(),/EMA 9 \/ 21 ayarlı, ancak katman odağı nedeniyle gizli/);
  await configure({type:'EMA',periods:[9,21],painted:[true,true],pair:true});
  await send(askList);assert.match(await answer(),/tekli mum grafiği/);
  const why='Peki EMA niye görünmüyor?';
  await send(why);assert.match(await answer(),/tekli mum grafiği/);
  await configure({type:'SMA',periods:[50],painted:[true]});
  await send(why);assert.match(await answer(),/özel EMA ayarlı değil.*Ayarlı özel gösterge: SMA 50/);
  await configure({});await send(why);assert.match(await answer(),/özel EMA ayarlı değil/);
  await configure({type:'EMA',periods:[9,21],painted:[true,true],focus:'fvg'});
  await send('Why can’t I see the EMA?');
  assert.match(await answer(),/EMA 9 \/ 21 ayarlı, ancak katman odağı nedeniyle gizli/);
  await configure({type:'EMA',periods:[9,21],painted:[true,false]});
  await send(why);assert.match(await answer(),/çizginin görünür olduğunu doğrulayamadım/);
  await configure({type:'EMA',periods:[9,21],painted:[true,true]});
  await send(why);assert.match(await answer(),/^Görünür EMA: 9 \/ 21\.$/);
  await configure({type:'EMA',periods:[0],painted:[true]});
  await send(why);assert.match(await answer(),/EMA ayarını doğrulayamadım/);
  assert.equal(await page.evaluate(()=>window.emaFixture.edits()),1);
  assert.equal(await fvg(),'false');
  const fvgContext=q=>page.evaluate(x=>window.emaFixture.fvg(x),q);
  const visibility='FVG açık ama niye görünmüyor?';
  for(const [context,expect] of [
    [{enabled:false},/FVG katmanı kapalı/],
    [{hidden:true},/nesne ağacında gizli/],
    [{focus:'sma20'},/başka bir katman odakta/],
    [{},/FVG katmanı açık.*işareti doğrulayamadım/],
    [{proof:'invalid'},/işareti doğrulayamadım/],
    [{proof:'forming'},/işareti doğrulayamadım/],
    [{proof:'valid'},/bir FVG doğruladım, ancak ekranda göründüğünü doğrulayamıyorum/],
    [{mismatch:true},/katmanının durumunu doğrulayamadım/],
  ]){
   await fvgContext(context);await send(context.proof==='valid'?'Why can’t I see FVG on the chart?':visibility);
   assert.match(await answer(),expect);assert.equal(await fvg(),context.enabled===false?'false':'true');
   assert.equal(await page.evaluate(()=>window.emaFixture.edits()),1);
  }
  const contact='Son üç FVG’yi listele, hangileri dolmuş?';
  await fvgContext({proof:'valid'});await send(contact);
  assert.match(await answer(),/doğrulanmış uzak sınır teması yok.*Yüklenen mumlarda temas yok/s);
  await page.evaluate(()=>window.emaFixture.scope({tab:'BTC/USD'}));
  assert.match(await answer(),/Grafik bağlamı değişti/);
  await page.evaluate(()=>window.emaFixture.far());
  await send('Which of the last three FVGs have been filled?');
  assert.match(await answer(),/uzak sınıra ulaştığı FVG: 1.*mum kapanışı olduğunu kanıtlamaz.*Uzak sınıra ulaştı/s);
  await page.evaluate(()=>window.emaFixture.scope({pair:true}));
  assert.match(await answer(),/aktif tekli grafikte/i);
  await fvgContext({proof:'forming'});await send(contact);
  assert.match(await answer(),/kapanmış mum penceresini doğrulayamadım/);
  assert.equal(await page.evaluate(()=>window.emaFixture.edits()),1);
  const rowTwo='Listede 2. FVG’ye ilk ne zaman dokundu?';
  await send(rowTwo);assert.match(await answer(),/yeniden listele/);
  await page.evaluate(()=>window.emaFixture.two());
  await send(contact);
  await send(rowTwo);assert.match(await answer(),/Liste sırası 2.*İlk temas mumunun kapanışı: 157600.*mum sayısı: 1.*FVG 3 – 5/s);
  await send('When was FVG 1 first touched on the list?');assert.match(await answer(),/Liste sırası 1.*henüz kapanmış mum yüklenmedi/s);
  await send(contact);await page.evaluate(()=>window.emaFixture.scope({tab:'ETH/USD'}));
  await send(rowTwo);assert.match(await answer(),/yeniden listele/);
  await page.evaluate(()=>window.emaFixture.two({gap:true}));
  await send(contact);await send(rowTwo);
  assert.match(await answer(),/görülen ilk temas mumunun kapanışı: 172000.*kaç mum sonra olduğu kesin değil/s);
  assert.equal(await page.evaluate(()=>window.emaFixture.edits()),1);
  await configure({});
  const sma=page.locator('[data-layer=sma20]');
  await sma.evaluate(el=>el.setAttribute('aria-pressed','false'));
  await send('SMA 20’yi grafikte göster');assert.match(await answer(),/SMA20 açıldı/);
  assert.equal(await sma.getAttribute('aria-pressed'),'true');assert.equal(await page.evaluate(()=>window.emaFixture.edits()),2);
  await send('“SMA 20’yi grafikte göster”');assert.equal(await page.evaluate(()=>window.emaFixture.edits()),2);
  await send('SMA 20’yi grafikte göster ve emir ver');assert.equal(await page.evaluate(()=>window.emaFixture.edits()),2);
  assert.deepEqual(await page.evaluate(()=>window.reveals),['fvg','sma20']);
  const reveals=()=>page.evaluate(()=>window.reveals.slice(2));
  await fvgContext({enabled:false});
  await send('İndikatörü animasyonlu çiz');
  assert.match(await answer(),/hangisini ekleyeyim/);
  assert.deepEqual(await reveals(),[]);
  await send('FVG');
  for(const q of ['İndikatörü animasyonlu çiz','İndikatörü animasyonlu olarak çiz','Göstergeyi animasyonla çiz']){
   await send(q);assert.match(await answer(),/FVG açıldı/,q);
  }
  await send('SMA 20 animasyonlu çiz');
  await page.evaluate(()=>window.emaFixture.language(true));
  await send('Animate the selected indicator');
  const expected=['fvg','fvg','fvg','fvg','sma20','sma20'];
  assert.deepEqual(await reveals(),expected);
  await page.evaluate(()=>window.emaFixture.scope({tab:'BTC/USD'}));
  await send('Animate the selected indicator');assert.match(await answer(),/chart changed/i);
  await fvgContext({hidden:true});
  await send('Animate FVG');assert.match(await answer(),/hidden in the object tree/);
  await configure({pair:true});
  await send('SMA 20 animasyonlu çiz');assert.match(await answer(),/single candle chart/);
  await configure({type:'EMA',periods:[9],painted:[true]});
  await send('EMA 20 animasyonla çiz');assert.match(await answer(),/different custom indicator/);
  assert.deepEqual(await reveals(),expected);
  assert.equal(await page.evaluate(()=>window.emaFixture.edits()),2+expected.length);
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('ADAM indicator conversation at 320/390/1440: inventory, typo, selection, animation and stale-chart refusal.');
 console.log('Active indicator inventory and EMA visibility passed.');
 console.log('Read-only EMA visibility diagnosis passed.');
 console.log('Read-only FVG visibility diagnosis passed.');
 console.log('Read-only recent FVG contact summary passed.');
 console.log('Numbered FVG first touch from the verified list passed.');
}finally{await browser?.close();server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}

await import("./adam-fvg-focus-browser.mjs");
