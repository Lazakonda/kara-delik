import {selectScenarioEvidence} from './scenario-selection.js?v=99172';
globalThis.onmessage=({data})=>{
  try{
    const {series,options,candidates}=data??{};
    if(!Array.isArray(series)||series.length>12000)throw Error('size');
    globalThis.postMessage({ok:true,result:selectScenarioEvidence(series,candidates,options)});
  }catch{globalThis.postMessage({ok:false});}
};
