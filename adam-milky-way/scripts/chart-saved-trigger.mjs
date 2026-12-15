import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(process.argv[2]||'src/observatory.js','utf8');
const cut=(a,b)=>{
 const from=source.indexOf(a),to=source.indexOf(b,from);
 assert(from>=0&&to>from);return source.slice(from,to);
};
const chartMarks=cut('    const savedConfirmed=', '    const band =')
  +cut('    visibleMarks.forEach(', '    const anchor =')
  +'\nreturn tracePoints;';
const execute=new Function('tracked','analysis','chartOffset','replayEnd','layers',`
 const firstVisible=0,fixed=null,source='CSV',showLayer=key=>layers.includes(key);
 const colors={levels:'#ABCDEF',trend:'#DEFABC'},tracePoints=[],right=220,progress=1,context={};
 const phrase=(_,tr)=>tr,chartLabel=x=>x,position=x=>x,priceY=y=>y;
 ${chartMarks}
`);
const scenario=(status,triggerTime,offset=0,layers=['levels','trend'])=>execute(
 {entry:{levels:[100,95,110]},status,position:9,result:{status,triggerTime}},
 {marks:[['levels',80,'Başka analiz'],['trend',90,'Trend']]},offset,12,layers);
const normalized=strokes=>strokes.map(p=>[p[1],p[4],Boolean(p[7]),Boolean(p[8])]);
for(const status of ['waiting','expired','ambiguous','gap','cancelled']){
 assert.deepEqual(normalized(scenario(status,null)),[[90,'Trend',false,false],[100,'Kayıtlı tetik',true,true]],status+' cannot present an entry or confirmed exits');
}
for(const status of ['active','target','stop','unresolved']){
 assert.deepEqual(normalized(scenario(status,123)),[[90,'Trend',false,false],[100,'Kayıtlı giriş',true,false],[95,'Kayıtlı stop',true,false],[110,'Kayıtlı hedef',true,false]]);
}
assert.deepEqual(normalized(scenario('active',123,1)),[],'panned history still hides analysis levels');
assert.deepEqual(normalized(scenario('waiting',null,0,['trend'])),[[90,'Trend',false,false]],'hidden level overlay respected');
console.log('Saved scenario chart distinguishes trigger from confirmed Entry, SL and TP; active levels retain text priority.');
