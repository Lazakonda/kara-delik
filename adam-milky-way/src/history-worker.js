import { findHistory } from './history.js?v=63';

self.addEventListener('message', ({ data }) => {
  try {
    self.postMessage({ result: findHistory(data.series, data.reference, data.options) });
  } catch {
    self.postMessage({ error: true });
  }
});

