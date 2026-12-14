import { CreateMLCEngine, prebuiltAppConfig } from "./vendor/webllm.js";
import {
  compactPrompt,
  describe,
  compactSchema,
  layout,
} from "./prompt.js?v=lfm1";
import { model, base, library, download } from "./download.js";
const record = prebuiltAppConfig.model_list.find((m) => m.model_id === model);
const appConfig = {
  model_list: [
    {
      ...record,
      model: base,
      model_lib: library,
    },
  ],
};
let engine;
self.onmessage = async ({ data }) => {
  try {
    if (data.type === "load") {
      await download((loaded, total) =>
        postMessage({
          type: "progress",
          value: loaded / total,
          detail: "Downloading AI files",
          loaded,
          total,
        }),
      );
      postMessage({ type: "progress", detail: "Preparing GPU…" });
      engine = await CreateMLCEngine(model, {
        appConfig,
        initProgressCallback: (report) =>
          postMessage({
            type: "progress",
            value: report.progress,
            detail: report.text.startsWith("Fetching")
              ? "Downloading weights"
              : report.text.startsWith("Loading model")
                ? "Loading from cache"
                : "Starting GPU",
          }),
      });
      postMessage({ type: "ready" });
    } else if (data.type === "stop") engine?.interruptGenerate();
    else {
      const completion = await engine.chat.completions.create({
        messages: [
          { role: "system", content: compactPrompt },
          { role: "user", content: describe(data.prompt) },
        ],
        temperature: 0.32,
        max_tokens: 1200,
        response_format: {
          type: "json_object",
          schema: JSON.stringify(compactSchema),
        },
      });
      postMessage({
        type: "result",
        id: data.id,
        parts: layout(
          JSON.parse(completion.choices[0].message.content).parts,
          data.prompt,
        ),
      });
    }
  } catch (e) {
    postMessage({ type: "error", id: data.id, error: e.message });
  }
};
