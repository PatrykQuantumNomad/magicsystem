import { CreateMLCEngine, prebuiltAppConfig } from "./vendor/webllm.js";
import { instructions, schema, decode } from "./prompt.js";
const model = "Qwen3-4B-q4f16_1-MLC";
const record = prebuiltAppConfig.model_list.find((m) => m.model_id === model);
const appConfig = {
  model_list: [
    {
      ...record,
      model:
        record.model + "/resolve/a5c9fab855e3ccbdfed2e7e69683d75f30332161/",
      model_lib: new URL("./vendor/qwen.wasm", import.meta.url).href,
    },
  ],
};
let engine;
self.onmessage = async ({ data }) => {
  try {
    if (data.type === "load") {
      engine = await CreateMLCEngine(model, {
        appConfig,
        initProgressCallback: (report) =>
          postMessage({
            type: "progress",
            value: report.progress,
            detail: report.text,
          }),
      });
      postMessage({ type: "ready" });
    } else if (data.type === "stop") engine?.interruptGenerate();
    else {
      const completion = await engine.chat.completions.create({
        messages: [
          { role: "system", content: instructions },
          { role: "user", content: data.prompt },
        ],
        temperature: 0.32,
        max_tokens: 1200,
        extra_body: { enable_thinking: false },
        response_format: {
          type: "json_object",
          schema: JSON.stringify(schema),
        },
      });
      postMessage({
        type: "result",
        id: data.id,
        parts: decode(completion.choices[0].message.content),
      });
    }
  } catch (e) {
    postMessage({ type: "error", id: data.id, error: e.message });
  }
};
