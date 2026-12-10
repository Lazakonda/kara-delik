import { makeJournalBackup,parseJournalBackup } from '../../src/journal-backup.js';
import { cleanTradeWatchItems } from '../../src/trade-watch.js';
import { createPersonalServer,readPersonalConfig } from './server.mjs';
import { createPushTransport } from './push-transport.mjs';
import { createPersonalPush } from './push-service.mjs';
import { loadPublicAlertFeed } from './public-alert-feed.mjs';
const cfg=readPersonalConfig();
try{
  let delivery=null;
  const {ADAM_VAPID_PUBLIC_KEY:publicKey,ADAM_VAPID_PRIVATE_KEY:privateKey,ADAM_VAPID_SUBJECT:subject}=process.env;
  if(publicKey||privateKey||subject){
    const webPush=await import('web-push');
    const send=createPushTransport({webPush,subject,publicKey,privateKey});
    delivery=createPersonalPush({runtimeDir:cfg.runtimeDir,publicKey,send,load:loadPublicAlertFeed});
  }
  const {server,host,port,readWatch}=await createPersonalServer({config:cfg,cleanTradeWatchItems,push:delivery?.controller,
    validateJournalBackup:journal=>{
      const valid=parseJournalBackup(JSON.stringify(journal));
      return makeJournalBackup(valid.entries,valid.results,'1970-01-01T00:00:00.000Z',valid.paper,valid.paperResults);
    }});
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,host,resolve);});
  delivery?.start(readWatch);
  // Do not log tokens, paths, market history or subscriptions.
  console.log('ADAM private service listening on loopback.');
  for(const signal of ['SIGTERM','SIGINT'])process.once(signal,()=>{delivery?.stop();server.close();});
}catch{
  console.error('ADAM private service could not start. Check its private runtime directory and environment.');
  process.exitCode=1;
}
