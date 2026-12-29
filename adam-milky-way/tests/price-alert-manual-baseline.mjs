import assert from 'node:assert/strict';
import {mountPriceAlertPanel} from '../src/price-alert-panel.js';

// Small DOM fixture uses the actual form and panel evaluator, not a duplicate
// of its crossing logic. The clock and provider samples are fully synthetic.
class Element {
  constructor(tag,doc){this.tag=tag;this.ownerDocument=doc;this.children=[];this.value='';this.textContent='';this.events=new Map();}
  append(...children){this.children.push(...children);}
  replaceChildren(...children){this.children=children;}
  before(){}
  setAttribute(){}
  addEventListener(name,fn){this.events.set(name,fn);}
  focus(){}
}
const doc={createElement(tag){return new Element(tag,doc);}};
const find=(node,tag)=>node.tag===tag?node:node.children.map(child=>find(child,tag)).find(Boolean);
const t=1800000000000, originalNow=Date.now;
let clock=t;Date.now=()=>clock;
try{
  const scope={key:'gold',symbol:'XAU/USD',source:'biquote',interval:'5',ready:true};
  function setup(){
    const panel=mountPriceAlertPanel(doc.createElement('main'),{phrase:en=>en,tone:{mute(){},enable(){return false;},play(){return false;}}});
    panel.update(scope,{language:'en'});
    const form=find(panel.element,'form'),input=form.children[0].children[1],mode=form.children[1].children[1],
      direction=form.children[2].children[1],sound=form.children[3].children[1];
    const arm=()=>{input.value='101';mode.value='touch';direction.value='up';sound.checked=false;
      form.events.get('submit')({preventDefault(){}});};
    const feed=(price,token,advance=100)=>{clock+=advance;panel.feed({...scope,kind:'quote',basis:'mid',verified:true,at:clock,price},token);};
    return {panel,arm,feed,status:()=>panel.readStatus(scope,true).kind};
  }
  const token={}, nextToken={};
  const same=setup();same.feed(100,token);same.arm();same.feed(101,token);
  assert.equal(same.status(),'fired','A manual touch alarm must detect the first genuinely new crossing when a fresh same-stream baseline is known.');
  const stale=setup();stale.feed(100,token);clock+=16000;stale.arm();stale.feed(102,token);
  assert.equal(stale.status(),'armed','a stale quote does not establish a baseline');
  stale.feed(100,token);stale.feed(101,token);assert.equal(stale.status(),'fired');
  const reconnect=setup();reconnect.feed(100,token);reconnect.arm();reconnect.panel.forgetQuoteReference(scope.key);
  reconnect.feed(102,nextToken);assert.equal(reconnect.status(),'armed','a new stream must re-establish the baseline');
  reconnect.feed(100,nextToken);reconnect.feed(101,nextToken);assert.equal(reconnect.status(),'fired');
  const none=setup();none.feed(100,token);none.panel.forgetQuoteReference(scope.key);none.arm();
  none.feed(102,nextToken);assert.equal(none.status(),'armed','a disconnected reference is not reused');
  const unknown=setup();unknown.feed(100,undefined);unknown.arm();unknown.feed(102,token);
  assert.equal(unknown.status(),'armed','unidentified stream cannot seed a crossing');
}finally{Date.now=originalNow;}
console.log('Manual touch alert uses a fresh same-stream quote, never an old, disconnected or unidentified baseline.');
