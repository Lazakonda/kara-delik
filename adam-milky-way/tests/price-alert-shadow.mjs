import assert from 'node:assert/strict';
import {armPriceAlert, evaluatePriceAlert, resumePriceAlert, removePriceAlert} from '../src/price-alert-shadow.js';
const t=1800000000000,step=300000;
const identity={symbol:'XAU/USD',source:'biquote',interval:'5',basis:'indicative-mid'};
const specify={...identity,level:100,direction:'up',mode:'touch'};
const tick=(at,price,extra={})=>({...identity,at,price,kind:'quote',verified:true,...extra});
const start=()=>armPriceAlert(specify,t,tick(t-500,98));
let a=start();
assert.equal(evaluatePriceAlert(a,tick(t+1000,100,{symbol:'XAG/USD'}),t+1000).event,null);
assert.equal(evaluatePriceAlert(a,tick(t+1000,100,{basis:'bid'}),t+1000).event,null);
assert.equal(evaluatePriceAlert(a,tick(t+1000,100,{replay:true}),t+1000).event,null);
assert.equal(evaluatePriceAlert(a,tick(t+1000,100,{online:false}),t+1000).event,null);
assert.equal(evaluatePriceAlert(a,tick(t-2000,101),t+1000).event,null);
let reached=evaluatePriceAlert(a,tick(t+1000,100),t+1000);
assert.equal(reached.event?.price,100);
assert.equal(reached.alert.state,'fired');
assert.equal(evaluatePriceAlert(reached.alert,tick(t+2000,101),t+2000).event,null);
assert.equal(resumePriceAlert(reached.alert,t+3000).state,'fired');
const recovered=resumePriceAlert(start(),t+90000);
assert.equal(evaluatePriceAlert(recovered,tick(t+91000,101),t+91000).event,null,'no false crossing at first quote after resuming');
assert.equal(evaluatePriceAlert(start(),tick(t+50000,102),t+50000).event,null,'missed prices are not inferred');
a=armPriceAlert({...specify,direction:'down'},t,tick(t-500,101));
assert.equal(evaluatePriceAlert(a,tick(t+1000,99.9),t+1000).event?.direction,'down');
const k=Math.floor(t/step)*step, cl=(at,price,extra={})=>tick(at,price,{kind:'closed',accepted:true,...extra});
a=armPriceAlert({...specify,mode:'close'},k+1000,cl(k,98));
assert.equal(evaluatePriceAlert(a,tick(k+2000,101),k+2000).event,null);
assert.equal(evaluatePriceAlert(a,cl(k+step,101,{accepted:false}),k+step).event,null);
assert.equal(evaluatePriceAlert(a,cl(k+step,101,{discontinuous:true}),k+step).event,null);
assert.equal(evaluatePriceAlert(a,cl(k+step+1,101),k+step+1).event,null);
assert.equal(evaluatePriceAlert(a,cl(k+step,100),k+step).event,null,'touch exactly on level is not a close beyond it');
assert.equal(evaluatePriceAlert(a,cl(k+step,101),k+step).event?.mode,'close');
const midBar=armPriceAlert({...specify,mode:'close'},k+step-5000,cl(k,98));
assert.equal(evaluatePriceAlert(midBar,cl(k+step,101),k+step+65000).event?.mode,'close');
assert.equal(evaluatePriceAlert(midBar,cl(k+step,101),k+step+75001).event,null);

assert.equal(evaluatePriceAlert(removePriceAlert(a),cl(k+step,101),k+step).event,null);
assert.equal(armPriceAlert({...specify,source:'CSV'},t),null);
console.log('Price alerts: verified source/symbol/price basis, directional quote crossing, final closed candle, stale/replay/gap controls, resume and one-shot.');
const {createPriceAlertTone}=await import('../src/price-alert-tone.js');
let tones=0,unlocks=0;
class FakeAudio {
  state='suspended'; currentTime=2; destination={};
  async resume(){unlocks++;this.state='running';}
  createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}};}
  createOscillator(){return {frequency:{setValueAtTime(){}},connect(){},disconnect(){},start(){tones++;},stop(){this.onended();}};}
}
const sound=createPriceAlertTone({Context:FakeAudio});
assert.equal(sound.play(),false);
assert.equal(unlocks,0);
assert.equal(await sound.enable(),true);
assert.equal(sound.play(),true);
assert.equal(tones,1);
sound.mute();
assert.equal(sound.play(),false);
assert.equal(tones,1);
assert.equal(await createPriceAlertTone({Context:null}).enable(),false);
console.log('Sound calls the audio engine only after opt-in, and remains silent if muted or unsupported.');
