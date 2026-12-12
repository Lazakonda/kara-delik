# OCR worker provenance

`worker.min.js` is the unchanged browser worker from [tesseract.js 6.0.1](https://www.npmjs.com/package/tesseract.js/v/6.0.1), Apache-2.0. The package license and bundled notices are provided alongside it. SHA-256: `38645599043239c0eb6db08a6504a92dcdc292200535f3e9339cd77c4443b842`.

The app does not upload chart screenshots. It lazily fetches two public assets from exact-version npm mirrors (unpkg first, then the official project's pinned GitHub revisions). The app checks both length and SHA-256 before creating the worker or interpreting these bytes. Verified bytes are reused within the tab.

| Asset | npm version | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| Non-SIMD LSTM core script | [tesseract.js-core 6.0.0](https://www.npmjs.com/package/tesseract.js-core/v/6.0.0), Apache-2.0 | 3954181 | `775a35df6f2ae100e02609443e6bd5cafcd07983dd6175454ca4a432a7730687` |
| Gzip English model, `4.0.0_best_int` | [@tesseract.js-data/eng 1.0.0](https://www.npmjs.com/package/@tesseract.js-data/eng/v/1.0.0) | 2952873 | `45b4cb346724ac1774f1c36f42f182b887bcdb28ebe63e6fff90ac41f3fcff91` |

Cold-cache automatic OCR requires a working mirror. Candle geometry and manual calibration do not.
