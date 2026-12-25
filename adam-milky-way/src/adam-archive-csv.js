export function readAdamArchiveCsv(text,normalize){
 if(typeof text!=='string'||text.length>130)return null;
 // Do not turn a question or a quotation into archive consent after folding punctuation.
 const ambiguous=/[?？﹖؟"'“”„‟‘’‚‛«»‹›「」『』\x60]/u.test(text);
 const t=normalize(text).replace(/^(?:(?:adam|lutfen|simdi) )+/,'').replace(/ lutfen$/,'');
 if(/^(?:csv(?: dosyasini)? (?:ice aktar|arsive aktar|arsive al|yukle)|arsive csv (?:aktar|yukle|ekle)|import (?:candle )?csv)$/.test(t))return 'select';
 if(/^(?:(?:secili |bu )?csv(?: dosyasini)? (?:onizle|on izle|kontrol et)|preview (?:the |selected )?csv)$/.test(t))return 'preview';
 if(/^(?:csv (?:onizlemesini|aktarimini) iptal et|cancel csv preview)$/.test(t))return ambiguous?'clarify':'cancel';
 if(/^(?:(?:bu |secili )?csv (?:aktarimini|ice aktarimini) onayla|bu csv yi arsive kaydet|confirm csv import)$/.test(t))return ambiguous?'clarify':'apply';
 return null;
}

export function checkAdamArchivePlan(record,now,previewAt=null){
 if(!record?.plan||record.busy||record.plan.batchConflicts||record.plan.changed)return 'conflict';
 if(!record.plan.newBars)return 'unchanged';
 if(previewAt!==null&&(!Number.isFinite(previewAt)||now<previewAt||now-previewAt>180000))return 'expired';
 return 'ready';
}
