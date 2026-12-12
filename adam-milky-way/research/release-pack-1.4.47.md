# ADAM Milky Way · v1.4.47 · follow-up resilience

- The experimental OCR comparison can no longer lock its only retry button because TrOCR timed out. Örümcek can still rescan while the first remote job winds down; no duplicate remote model is launched. Late answers cannot overwrite the active display.
- The standalone and embedded Tesseract experiment share the verified, pinned local engine used by the terminal. Only the optional remote models still need their model downloads. The user's image is processed in the browser.
- Reproduced the original stuck button on the previous version. Chromium tests at 390 and 1440 px verify timeout, local retry, no overlapping remote work, eventual recovery, and reading the exact synthetic sample with external requests blocked. These are not results from the user's physical device.
