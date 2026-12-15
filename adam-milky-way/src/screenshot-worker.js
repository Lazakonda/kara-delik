import { detectCandles } from './screenshot-candles.js?v=99341';

self.onmessage = ({ data }) => {
  try {
    const { pixels, width, height, palette } = data;
    self.postMessage({ result: detectCandles(pixels, width, height, palette) });
  } catch {
    self.postMessage({ error: 'scan-worker' });
  }
};
