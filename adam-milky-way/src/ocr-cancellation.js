// Scoped cancellation for Chromium versions without AbortSignal.any/timeout.
export function ocrCancellation(parent, delay) {
  const controller = new AbortController();
  let timer = null, expired = false;
  const cancel = () => controller.abort(parent.reason);
  if (parent?.aborted) cancel();
  else {
    parent?.addEventListener('abort',cancel,{once:true});
    if (Number.isFinite(delay)) timer=setTimeout(()=>{
      expired=true;
      controller.abort(new DOMException('OCR operation timed out','TimeoutError'));
    }, delay);
  }
  function dispose(){
    if(timer!==null)clearTimeout(timer);
    parent?.removeEventListener('abort',cancel);
  }
  controller.signal.addEventListener('abort',dispose,{once:true});
  return {signal:controller.signal,dispose,abort:()=>controller.abort(),get timedOut(){return expired;}};
}
