# Pinned, unmodified OCR assets

- `tesseract-core-lstm.wasm.js`: `tesseract.js-core@6.0.0`, original package Apache-2.0 license copied alongside. SHA-256 `775a35df6f2ae100e02609443e6bd5cafcd07983dd6175454ca4a432a7730687`.
- `eng.traineddata.gz`: `@tesseract.js-data/eng@1.0.0`, file `4.0.0_best_int/eng.traineddata.gz`. SHA-256 `45b4cb346724ac1774f1c36f42f182b887bcdb28ebe63e6fff90ac41f3fcff91`. Package metadata declares MIT; the original repository license at the pinned source revision and the upstream model's Apache-2.0 license are both preserved here. No model weights modified.
- Package sources: https://www.npmjs.com/package/tesseract.js-core/v/6.0.0 and https://www.npmjs.com/package/@tesseract.js-data/eng/v/1.0.0
- Model mirror: https://github.com/naptha/tessdata/tree/806cd9adc8c6e8abc11c782db1818c990576bebc and upstream https://github.com/tesseract-ocr/tessdata_best

Both assets load only on OCR demand. OCR verifies size and content hash before use. This folder contains no user image, no broker data and no secrets.
