export function readAdamChartTab(text,normalize){
 if(typeof text!=='string'||text.length>155)return null;
 const t=normalize(text).replace(/^(?:(?:adam|lutfen|simdi) )+/,'').replace(/ lutfen$/,'');
 if(/^(?:(?:grafik )?sekmelerini (?:listele|goster)|(?:acik )?grafik sekmeleri|list chart tabs)$/.test(t))return {kind:'list'};
 const row=/^(?:(?:grafik )?sekme (\d{1,2}) (gec|kapat)|(\d{1,2})(?: inci| nci| uncu| ncu)? sekme(?:ye|yi) (gec|kapat))$/.exec(t);
 if(row){
   const index=Number(row[1]??row[3]);
   if(/[-−+]\s*\d/u.test(text)||index<1||index>8)return {kind:'invalid'};
   return {kind:(row[2]??row[4])==='gec'?'select':'close',index};
 }
 const add=/^yeni (?:grafik )?sekme(?:de)? (.{1,85}) ac$/.exec(t);
 return add?{kind:'add',query:add[1]+' ac'}:null;
}
