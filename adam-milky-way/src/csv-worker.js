import { parseImportedCsv } from './csv-import.js?v=99239';
self.addEventListener('message', ({data:{buffer,interval,inputs,archive}}) => {
  try { self.postMessage({ok:true,value:parseImportedCsv(buffer,interval,inputs,archive)}); }
  catch (error) { self.postMessage({ok:false,code:error.message,row:error.row}); }
});
