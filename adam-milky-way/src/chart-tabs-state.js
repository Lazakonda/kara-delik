// State only. The view commits a move only after the existing chart API selects its context.
const scopes=x=>Boolean(x&&typeof x.symbol==='string'&&x.symbol.length&&/^\d{1,6}$/.test(String(x.interval)));
const copy=x=>({symbol:x.symbol,interval:String(x.interval),type:typeof x.type==='string'?x.type:'candles'});
export function createChartTabs(initial,{limit=8}={}){
 if(!scopes(initial)||!Number.isSafeInteger(limit)||limit<1)throw new TypeError('A valid first chart is required');
 let serial=1,active='chart-1',tabs=[{id:active,view:copy(initial)}];
 const get=id=>tabs.find(tab=>tab.id===id);
 const sync=scope=>{if(!scopes(scope))return false;get(active).view=copy(scope);return true;};
 const list=()=>tabs.map(tab=>({id:tab.id,active:tab.id===active,...tab.view}));
 function add(scope,initialScope=scope){
  if(tabs.length>=limit||!scopes(scope)||!scopes(initialScope))return null;
  sync(scope);
  const id='chart-'+(++serial);tabs=[...tabs,{id,view:copy(initialScope)}];active=id;return id;
 }
 function stage(id){
  const tab=get(id);if(!tab)return null;
  return {from:active,to:id,view:copy(tab.view)};
 }
 function commit(move,actual){
  const target=get(move?.to);
  if(!target||move.from!==active||!scopes(actual))return false;
  const expected=target.view;
  if(!move.view||Object.keys(expected).some(k=>move.view[k]!==expected[k]||copy(actual)[k]!==expected[k]))return false;
  active=target.id;return true;
 }
 function close(id){
  if(tabs.length===1||id===active||!get(id))return false;
  tabs=tabs.filter(tab=>tab.id!==id);return true;
 }
 return {list,sync,add,stage,commit,close};
}
