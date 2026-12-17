// Only unlock during a user gesture. A blocked/unavailable device gets visual status.
export function createPriceAlertTone({Context=globalThis.AudioContext??globalThis.webkitAudioContext}={}){
  let enabled=false,ctx=null,generation=0;
  async function enable(){
    if(typeof Context!=='function')return false;
    const token=++generation;
    try{
      ctx??=new Context();
      if(ctx.state!=='running')await ctx.resume();
      if(token!==generation)return false;
      enabled=ctx.state==='running';
      return enabled;
    }catch{if(token===generation)enabled=false;return false;}
  }
  function play(){
    if(!enabled||ctx?.state!=='running')return false;
    try{
      const t=ctx.currentTime, gain=ctx.createGain(), tone=ctx.createOscillator();
      tone.type='sine';tone.frequency.setValueAtTime(720,t);
      gain.gain.setValueAtTime(.001,t);
      gain.gain.exponentialRampToValueAtTime(.12,t+.025);
      gain.gain.exponentialRampToValueAtTime(.001,t+.28);
      tone.connect(gain);gain.connect(ctx.destination);
      tone.onended=()=>{tone.disconnect();gain.disconnect();};
      tone.start(t);tone.stop(t+.3);
      return true;
    }catch{return false;}
  }
  return {enable,play,mute(){generation++;enabled=false;}};
}
