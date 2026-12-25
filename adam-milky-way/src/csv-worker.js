import { parseImportedCsv } from './csv-import.js?v=99876';
self.addEventListener('message', ({data:{buffer,interval,inputs,archive,expectedSymbol}}) => {
  try { self.postMessage({ok:true,value:parseImportedCsv(buffer,interval,inputs,archive,expectedSymbol)}); }
  catch (error) { self.postMessage({ok:false,code:error.message,row:error.row}); }
});
