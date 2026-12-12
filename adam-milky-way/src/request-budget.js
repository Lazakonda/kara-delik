// A request owns its timer and subscriptions. No global browser APIs are patched.
export async function withinRequestBudget(parents, delay, operation) {
  const controller = new AbortController();
  const signals = [...new Set(parents.filter(Boolean))];
  const relay = signals.map(parent => [parent, () => controller.abort(parent.reason)]);
  let timer;
  let abort;
  try {
    for (const [parent, callback] of relay) {
      if (parent.aborted) { callback(); break; }
      parent.addEventListener('abort', callback, {once:true});
    }
    const {signal} = controller;
    signal.throwIfAborted();
    if (Number.isFinite(delay)) timer = setTimeout(() => {
      controller.abort(new DOMException('Request deadline exceeded', 'TimeoutError'));
    }, delay);
    return await Promise.race([
      new Promise((_, reject) => {
        abort = () => reject(signal.reason);
        signal.addEventListener('abort', abort, {once:true});
      }),
      (async () => {
        signal.throwIfAborted();
        return operation(signal);
      })(),
    ]);
  } finally {
    clearTimeout(timer);
    if (abort) controller.signal.removeEventListener('abort', abort);
    for (const [parent, callback] of relay) parent.removeEventListener('abort', callback);
  }
}
