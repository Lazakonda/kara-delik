import {withinRequestBudget} from './request-budget.js?v=99188';
import {makeJournalBackup,mergeJournalBackup,mergePaperBackup,parseJournalBackup} from './journal-backup.js?v=99343';
import {cleanTradeWatchItems,tradeWatchMax,tradeWatchHistoryMax} from './trade-watch.js?v=99895';

export function notificationCapability(value){
  return value?.enabled===true&&typeof value.publicKey==='string'&&/^B[A-Za-z0-9_-]{86}$/.test(value.publicKey)?
    {publicKey:value.publicKey}:null;
}

const maxPersonalResponseBytes=1_500_000;
async function readPersonalJson(response,signal){
  const reported=response.headers.get('Content-Length');
  if(reported!==null&&Number(reported)>maxPersonalResponseBytes){
    void response.body?.cancel().catch(()=>{});
    throw Error('service');
  }
  const reader=response.body?.getReader();
  if(!reader)throw Error('service');
  const decoder=new TextDecoder('utf-8',{fatal:true});
  let size=0,text='',finished=false;
  try{
    while(true){
      signal.throwIfAborted();
      const {done,value}=await reader.read();
      signal.throwIfAborted();
      if(done){finished=true;break;}
      size+=value.byteLength;
      if(size>maxPersonalResponseBytes)throw Error('service');
      text+=decoder.decode(value,{stream:true});
    }
    return JSON.parse(text+decoder.decode());
  }finally{
    if(!finished)void reader.cancel().catch(()=>{});
    reader.releaseLock();
  }
}

export function createPersonalClient(address,token,fetcher=globalThis.fetch){
  let base;
  try {base=new URL(address);}catch{throw Error('setup');}
  if(base.protocol!=='https:'||base.username||base.password||base.pathname!=='/'||base.search||base.hash||
      typeof token!=='string'||!/^[A-Za-z0-9._~-]{32,192}$/.test(token))throw Error('setup');
  async function request(path,{method='GET',payload,signal}={}){
    return withinRequestBudget([signal],10000,async active=>{
    const response=await fetcher(new URL('/api/v1/'+path,base),{
      method,headers:{Authorization:'Bearer '+token,...(payload!==undefined?{'Content-Type':'application/json'}:{})},
      body:payload===undefined?undefined:JSON.stringify(payload),
      signal:active,redirect:'error',credentials:'omit',
      cache:'no-store',referrerPolicy:'no-referrer',
    });
    if(!response.ok)throw Error(['401','403','404','409'].includes(String(response.status))?String(response.status):'service');
    if(response.status===204)return null;
    return readPersonalJson(response,active);
    });
  }
  return {
    watch:signal=>request('watch',{signal}),
    saveWatch:(payload,signal)=>request('watch',{method:'PUT',payload,signal}),
    feed:(symbol,interval,signal)=>request('feed?'+new URLSearchParams({symbol,interval}),{signal}),
    journal:signal=>request('journal',{signal}),
    saveJournal:(payload,signal)=>request('journal',{method:'PUT',payload,signal}),
    push:signal=>request('push',{signal}),
    addPush:(payload,signal)=>request('push',{method:'POST',payload,signal}),
    removePush:(payload,signal)=>request('push',{method:'DELETE',payload,signal}),
  };
}

function watchLane(row){const p=row.plan;return JSON.stringify([p.symbol,p.interval,p.source]);}
function validateWatchReply(payload){
  if(!Number.isSafeInteger(payload?.revision)||payload.revision<0)throw Error('service');
  return {revision:payload.revision,items:cleanTradeWatchItems(payload.items)};
}

export function mergePersonalWatches(remoteItems,localItems){
  const remote=cleanTradeWatchItems(remoteItems), local=cleanTradeWatchItems(localItems);
  const items=[...remote], keys=new Map(items.map((r,i)=>[r.key,i]));
  const live=new Set(items.filter(r=>!r.lastOutcome).map(watchLane));
  let changed=0,skipped=0,ongoing=live.size,history=items.filter(r=>r.lastOutcome).length;
  for(const row of local){
    if(keys.has(row.key)){
      const idx=keys.get(row.key), prior=items[idx];
      if(row.lastOutcome&&!prior.lastOutcome&&history<tradeWatchHistoryMax){
        items[idx]={...prior,lastOutcome:row.lastOutcome};
        live.delete(watchLane(row));ongoing--;history++;changed++;
      }
      continue;
    }
    if(row.lastOutcome?history>=tradeWatchHistoryMax:ongoing>=tradeWatchMax||live.has(watchLane(row))){
      skipped++;continue;
    }
    keys.set(row.key,items.length);items.push(row);changed++;
    if(row.lastOutcome)history++;else {live.add(watchLane(row));ongoing++;}
  }
  return {items,changed,skipped};
}

export async function syncPersonalWatches(client,localItems,signal){
  const remote=validateWatchReply(await client.watch(signal));
  const merged=mergePersonalWatches(remote.items,localItems);
  if(merged.changed)await client.saveWatch({revision:remote.revision,items:merged.items},signal);
  return {incoming:remote.items,uploaded:merged.changed,skipped:merged.skipped};
}

export async function syncPersonalJournal(client,backup,signal){
  const current=await client.journal(signal);
  if(!Number.isSafeInteger(current?.revision)||current.revision<0||
     (!current.journal&&current.revision!==0))throw Error('service');
  const remote=current.journal?parseJournalBackup(JSON.stringify(current.journal)):
    {entries:[],results:{},paper:[],paperResults:{}};
  const local=parseJournalBackup(JSON.stringify(backup));
  const journal=mergeJournalBackup(remote.entries,remote.results,local);
  const paper=mergePaperBackup(remote.paper,remote.paperResults,local.paper,local.paperResults);
  const uploaded=journal.added+paper.added+journal.restoredResults+paper.restoredResults;
  if(uploaded){
    const journalFile=makeJournalBackup(journal.entries,journal.results,undefined,paper.paper,paper.results);
    if(new TextEncoder().encode(JSON.stringify(journalFile)).length>1_020_000)throw Error('journal-size');
    await client.saveJournal({revision:current.revision,journal:journalFile},signal);
  }
  return {incoming:remote,uploaded,conflicts:journal.conflicts+paper.conflicts};
}

export function validatePersonalFeed(payload,symbol,interval,now=Date.now()/1000){
  if(payload?.source!=='MT5'||payload.symbol!==symbol||String(payload.interval)!==String(interval)||
     !['XAU/USD','XCU/USD'].includes(symbol)||![5,60,240].includes(Number(interval))||
     typeof payload.brokerSymbol!=='string'||!payload.brokerSymbol.toUpperCase().startsWith(symbol.replace('/',''))||payload.brokerSymbol.length>48||
     !Array.isArray(payload.series)||!payload.series.length||payload.series.length>300)throw Error('feed');
  let previous=0;
  const step=Number(interval)*60;
  for(const row of payload.series){
    if(!Array.isArray(row)||row.length!==5||!row.every(Number.isFinite)||!Number.isSafeInteger(row[0])||
       row[0]<=previous||row[0]+step>now||row[2]<Math.max(row[1],row[4])||row[3]>Math.min(row[1],row[4]))throw Error('feed');
    previous=row[0];
  }
  if(now-previous-step>Math.max(900,step*2.5))throw Error('404');
  return payload;
}

function drawFeed(canvas,series){
  const own=series.slice(-64),w=canvas.width,h=canvas.height;
  const values=own.flatMap(row=>[row[2],row[3]]);
  const lo=Math.min(...values), hi=Math.max(...values), span=(hi-lo)||Math.max(Math.abs(lo)*.01,1);
  const y=p=>14+(1-(p-lo)/span)*(h-28), dx=w/own.length;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  ctx.clearRect(0,0,w,h);
  for(let i=0;i<own.length;i++){
    const [,o,high,low,c]=own[i],x=dx*(i+.5);
    ctx.fillStyle=ctx.strokeStyle=c>=o?'#86edcf':'#ffc0bc';
    ctx.beginPath();ctx.moveTo(x,y(high));ctx.lineTo(x,y(low));ctx.stroke();
    ctx.fillRect(x-dx*.26,Math.min(y(o),y(c)),dx*.52,Math.max(2,Math.abs(y(o)-y(c))));
  }
}

export function mountPersonalWorkspace(anchor,{phrase,watchSnapshot,restoreWatch,journalSnapshot,restoreJournal,formatPrice,formatTime,workerUrl,fetcher}){
  if(!anchor)return ()=>{};
  const doc=anchor.ownerDocument, win=doc.defaultView;
  const el=(tag,cls)=>{const n=doc.createElement(tag);if(cls)n.className=cls;return n;};
  const panel=el('details','personal-workspace mission-disclosure');
  const title=el('summary','mission-summary'),body=el('div','personal-body');
  const scope=el('p'),setup=el('form'),base=el('input'),token=el('input'),main=el('div','personal-body');
  const baseLabel=el('label'), tokenLabel=el('label'),baseText=el('span'),tokenText=el('span');
  const connect=el('button'),disconnect=el('button'),status=el('p'), setupNote=el('p');
  const watch=el('button'),journal=el('button'),refresh=el('button'),notifications=el('button'),off=el('button'),notificationNote=el('small');
  const symbol=el('select'), interval=el('select'),price=el('p'),chart=el('canvas','personal-chart'),row=el('div','personal-actions');
  chart.width=640;chart.height=205;chart.hidden=true;chart.setAttribute('role','img');
  status.setAttribute('role','status');price.setAttribute('aria-live','off');
  base.type='url';base.required=true;base.placeholder='https://';base.autocomplete='off';
  token.type='password';token.required=true;token.autocomplete='off';
  baseLabel.append(baseText,base);tokenLabel.append(tokenText,token);
  connect.type='submit';
  for(const b of [disconnect,watch,journal,refresh,notifications,off])b.type='button';
  for(const value of ['XAU/USD','XCU/USD']){const o=el('option');o.value=value;o.textContent=value;symbol.append(o);}
  for(const [value,label] of [['5','M5'],['60','H1'],['240','H4']]){const o=el('option');o.value=value;o.textContent=label;interval.append(o);}
  setup.append(baseLabel,tokenLabel,connect,setupNote);
  row.append(symbol,interval,refresh,watch,journal,notifications,off);
  main.append(row,notificationNote,price,chart,disconnect);
  body.append(scope,setup,main,status);panel.append(title,body);anchor.append(panel);
  let client=null,context=null,busy=0,feedRequest=null,timer=null,connected=false,pushReady=null,pushCheck=false,pushAction=false;
  const pushSupported=()=>Boolean(win?.navigator.serviceWorker&&win.PushManager&&win.Notification);
  function labelPush(){
    notifications.disabled=pushCheck||pushAction||!pushReady||!pushSupported();
    off.disabled=pushAction||!pushSupported();
    notificationNote.hidden=Boolean(pushReady)&&pushSupported();
    notificationNote.textContent=!pushSupported()?phrase('This browser does not support these notifications.','Bu tarayıcı bildirimleri desteklemiyor.'):
      pushCheck?phrase('Checking whether the private server can send notifications…','Özel sunucuda bildirim desteği kontrol ediliyor…'):
      phrase('Notifications are unavailable on this server. No browser permission is requested.',
        'Bu sunucuda bildirim kullanılamıyor. Tarayıcı izni istenmez.');
  }
  async function checkPush(){
    if(!connected||!client||pushCheck||!pushSupported())return;
    const id=busy;
    pushCheck=true;labelPush();
    try{
      const config=notificationCapability(await client.push(context.signal));
      if(id===busy)pushReady=config;
    }catch{if(id===busy)pushReady=null;}
    finally{if(id===busy){pushCheck=false;labelPush();}}
  }
  const say=(en,tr)=>{status.textContent=phrase(en,tr);};
  function label(){
    title.textContent=phrase('Private connections','Özel bağlantılar');
    scope.textContent=phrase('Optional. An owner-run server and an open Windows MT5 terminal are needed for broker candles. No trades or broker passwords.',
      'İsteğe bağlı. Broker mumları için sana ait sunucu ve açık bir Windows MT5 terminali gerekli. Emir göndermez, broker şifresi istemez.');
    baseText.textContent=phrase('Your server URL','Sunucunun HTTPS adresi');
    tokenText.textContent=phrase('Personal connection key','Kişisel bağlantı anahtarı');
    setupNote.textContent=phrase('The key stays in this tab until reload. Connecting does not upload saved scenarios.',
      'Anahtar sayfa yenilenene kadar bu sekmede kalır. Bağlanınca takip kayıtların otomatik gönderilmez.');
    connect.textContent=phrase('Connect','Bağlan');disconnect.textContent=phrase('Disconnect this tab','Bu sekmenin bağlantısını kes');
    watch.textContent=phrase('Sync watched scenarios','Takiptekileri eşitle');
    journal.textContent=phrase('Send and sync journal notes','Günlük notlarını gönder ve eşitle');
    journal.hidden=!journalSnapshot||!restoreJournal;
    refresh.textContent=phrase('Read MT5 candles','MT5 mumlarını oku');
    notifications.textContent=phrase('Enable notifications on this device','Bu cihazda bildirim aç');
    off.textContent=phrase('Disable notifications on this device','Bu cihazda bildirimi kapat');
    symbol.setAttribute('aria-label',phrase('MT5 market','MT5 piyasası'));
    interval.setAttribute('aria-label',phrase('MT5 timeframe','MT5 zaman dilimi'));
    chart.setAttribute('aria-label',phrase('Closed MT5 candles','MT5 kapanmış mumları'));
    main.hidden=!connected;setup.hidden=connected;labelPush();
  }
  function reset(){
    context?.abort();context=null;feedRequest?.abort();feedRequest=null;
    clearTimeout(timer);timer=null;
    client=null;connected=false;pushReady=null;pushCheck=false;pushAction=false;price.textContent='';chart.hidden=true;token.value='';status.textContent='';
    ++busy;connect.disabled=watch.disabled=journal.disabled=refresh.disabled=notifications.disabled=off.disabled=false;
    label();
  }
  function error(e){
    if(e.message==='setup')say('Use your HTTPS server and personal connection key.','Kendi HTTPS sunucunu ve kişisel bağlantı anahtarını kullan.');
    else if(e.message==='401'||e.message==='403')say('The server rejected this key or website.','Sunucu bu anahtarı veya siteyi kabul etmedi.');
    else if(e.message==='journal-size')say('The journal is too large for this sync. Use the local journal backup.','Günlük eşitleme sınırını aşıyor. Yerel günlük yedeğini kullan.');
    else if(e.message==='409')say('Another device updated the list. Sync again; nothing was overwritten.','Başka bir cihaz listeyi değiştirdi. Tekrar eşitle; mevcut kayıtların üzerine yazılmadı.');
    else say('The private service could not complete this request. Local records were kept.','Özel servis isteği tamamlayamadı. Bu cihazdaki kayıtlar korundu.');
  }

  async function readFeed(){
    if(!client||!connected||!panel.open||doc.hidden)return;
    clearTimeout(timer);feedRequest?.abort();
    const req=feedRequest=new AbortController(), market=symbol.value, span=interval.value;
    refresh.disabled=true;
    try{
      const result=validatePersonalFeed(await client.feed(market,span,req.signal),market,span);
      if(feedRequest!==req||req.signal.aborted)return;
      const bar=result.series.at(-1);
      price.textContent='MT5 · '+result.brokerSymbol+' · '+formatTime(bar[0]+Number(span)*60)+' · '+
        phrase('Close: ','Kapanış: ')+formatPrice(bar[4],market,bar[4]);
      drawFeed(chart,result.series);chart.hidden=false;
    }catch(e){
      if(feedRequest!==req||req.signal.aborted)return;
      chart.hidden=true;
      price.textContent=e.message==='404'?phrase('No fresh MT5 candles. The public chart is unchanged.','Güncel MT5 mumu yok. Piyasa grafiği değişmedi.'):
        phrase('MT5 data could not be verified. The public chart is unchanged.','MT5 verisi doğrulanamadı. Piyasa grafiği değişmedi.');
    }finally{
      if(feedRequest===req){feedRequest=null;refresh.disabled=false;if(panel.open&&!doc.hidden)timer=setTimeout(readFeed,30000);}
    }
  }
  setup.addEventListener('submit',async event=>{
    event.preventDefault();const id=++busy;
    try{
      client=createPersonalClient(base.value.trim(),token.value.trim(),fetcher);
      token.value='';context?.abort();context=new AbortController();
      connect.disabled=true;await client.watch(context.signal);
      if(id!==busy)return;
      connected=true;label();
      say('Connected. Nothing uploaded yet.','Bağlandı. Henüz kayıt gönderilmedi.');
      void readFeed();void checkPush();
    }catch(e){if(id===busy){context?.abort();client=null;error(e);}}
    finally{if(id===busy)connect.disabled=false;}
  });
  disconnect.addEventListener('click',reset);
  watch.addEventListener('click',async()=>{
    if(!connected||watch.disabled)return;
    const id=busy;watch.disabled=true;
    try{
      const snapshot=watchSnapshot(), standard=snapshot.filter(row=>row.displayMode!=='adaptive');
      const result=await syncPersonalWatches(client,standard,context.signal);
      if(id!==busy)return;
      const local=restoreWatch(result.incoming);
      say('Sync: '+result.uploaded+' uploaded, '+local.added+' added here, '+(result.skipped+local.full)+' skipped, '+local.session+' session only.'+(snapshot.length>standard.length?' Adaptive watches stay on this device.':''),
        'Eşitleme: '+result.uploaded+' gönderildi, '+local.added+' bu cihaza eklendi, '+(result.skipped+local.full)+' atlandı, '+local.session+' yalnız bu oturumda.'+(snapshot.length>standard.length?' Uyarlamalı takipler bu cihazda kalır.':''));
    }catch(e){if(id===busy)error(e);}finally{if(id===busy)watch.disabled=false;}
  });
  journal.addEventListener('click',async()=>{
    if(!connected||journal.disabled||!journalSnapshot||!restoreJournal)return;
    const id=busy;journal.disabled=true;
    try{
      const result=await syncPersonalJournal(client,journalSnapshot(),context.signal);
      if(id!==busy)return;
      const added=restoreJournal(result.incoming);
      say('Journal: '+result.uploaded+' sent, '+added+' added here, '+result.conflicts+' conflicts kept on the server.',
        'Günlük: '+result.uploaded+' gönderildi, '+added+' bu cihaza eklendi, '+result.conflicts+' çakışmada sunucudaki kayıt korundu.');
    }catch(e){if(id===busy)error(e);}finally{if(id===busy)journal.disabled=false;}
  });
  refresh.addEventListener('click',()=>void readFeed());
  for(const select of [symbol,interval])select.addEventListener('change',()=>{
    chart.hidden=true;price.textContent='';void readFeed();
  });
  function updatePoll(){
    if(panel.open&&connected&&!doc.hidden){void readFeed();return;}
    clearTimeout(timer);timer=null;feedRequest?.abort();feedRequest=null;refresh.disabled=false;
  }
  panel.addEventListener('toggle',()=>{updatePoll();if(panel.open&&!pushReady)void checkPush();});
  doc.addEventListener('visibilitychange',updatePoll);
  notifications.addEventListener('click',async()=>{
    if(!connected||!pushReady||notifications.disabled||!pushSupported())return;
    const id=busy,sendClient=client,cfg=pushReady;
    pushAction=true;labelPush();
    try{
      // Request browser permission only from this user-initiated button.
      if(await win.Notification.requestPermission()!=='granted'||id!==busy){
        if(id===busy)say('Notification permission was not granted.','Bildirim izni verilmedi.');
        return;
      }
      const registration=await win.navigator.serviceWorker.register(workerUrl);
      const worker=registration.active?registration:await win.navigator.serviceWorker.ready;
      if(id!==busy)return;
      let subscription=await worker.pushManager.getSubscription(),created=false;
      if(!subscription){subscription=await worker.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:cfg.publicKey});created=true;}
      try{if(id!==busy)throw Error('disconnected');await sendClient.addPush({...subscription.toJSON(),locale:phrase('en','tr')},context.signal);}
      catch(e){if(created)await subscription.unsubscribe().catch(()=>{});throw e;}
      if(id===busy)say('Notifications enabled on this device.','Bu cihazda bildirim açıldı.');
    }catch(e){if(id===busy)error(e);}finally{if(id===busy){pushAction=false;labelPush();}}
  });
  off.addEventListener('click',async()=>{
    if(!connected||off.disabled||!win?.navigator.serviceWorker)return;
    const id=busy;
    pushAction=true;labelPush();
    try{
      const registration=await win.navigator.serviceWorker.getRegistration(new URL('.',workerUrl));
      const subscription=await registration?.pushManager.getSubscription();
      if(id!==busy)return;
      if(subscription){await client.removePush({endpoint:subscription.endpoint},context.signal);await subscription.unsubscribe();}
      if(id===busy)say('Notifications are off on this device.','Bu cihazda bildirim kapalı.');
    }catch(e){if(id===busy)error(e);}finally{if(id===busy){pushAction=false;labelPush();}}
  });
  label();
  return label;
}
