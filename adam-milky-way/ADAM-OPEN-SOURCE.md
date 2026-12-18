# ADAM: open-source patterns

The product remains a static GitHub Pages app and uses its existing local analysis engine. No model weights, hosted inference, packages, accounts or AI keys are required by this change.

The browser-native JavaScript in `src/adam-plot-contract.js` was written for Samanyolu. It adapts two published patterns rather than embedding either Python agent runtime:

- [Qwen-Agent BaseTool — typed parameter validation](https://github.com/QwenLM/Qwen-Agent/blob/31a4d36d123688581a9e9744427272b33ce940e0/qwen_agent/tools/base.py); [Apache-2.0 license](https://github.com/QwenLM/Qwen-Agent/blob/31a4d36d123688581a9e9744427272b33ce940e0/LICENSE).
- [Hugging Face smolagents — registered tools and final-answer validation](https://github.com/huggingface/smolagents/blob/cc3bff97d2454bfaa40dd0f3fc1a9c47aac890e7/src/smolagents/agents.py); [Apache-2.0 license](https://github.com/huggingface/smolagents/blob/cc3bff97d2454bfaa40dd0f3fc1a9c47aac890e7/LICENSE).

Samanyolu's own chart decision supplies the prices and eligibility. The adapter verifies the symbol, interval and provider, exact entry/stop/target prices, and whether their distinct chart coordinates actually project inside the viewport. It does not parse chat as executable tool calls, recommend a trade independently, or place orders. If only a watch level exists, it is distinguished from a complete plan. If the price axis clips a line or the data changes before the viewport handoff, the response must not claim all three lines were drawn.
