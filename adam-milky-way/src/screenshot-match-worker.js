import {checkCandidateContext,matchImageSources} from './screenshot-match.js?v=99148';
globalThis.onmessage=({data})=>{
  try{
    const {observed,evidence,feeds,seconds}=data??{};
    if(observed?.length!==16||!Array.isArray(feeds)||feeds.length>3||
      feeds.some(f=>!Array.isArray(f?.candles)||f.candles.length>160000)||![60,300,3600,14400].includes(seconds))
      throw Error('match-input');
    globalThis.postMessage({ok:true,result:checkCandidateContext(matchImageSources(observed,feeds,seconds),evidence,feeds,seconds)});
  }catch{globalThis.postMessage({ok:false});}
};
