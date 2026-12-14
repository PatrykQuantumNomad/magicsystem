import { instructions, schema, decode } from "./prompt.js?v=lfm1";

const language = { expectedOutputs: [{ type: "text", languages: ["en"] }] };
const nativeOptions = {
  ...language,
  initialPrompts: [{ role: "system", content: instructions }],
};

export async function detect(skipNative = false) {
  if (!skipNative && globalThis.LanguageModel) {
    try {
      const state = await LanguageModel.availability(language);
      if (state === "available") return state;
    } catch {}
  }
  try {
    const gpu = await navigator.gpu?.requestAdapter();
    if (
      globalThis.caches &&
      gpu?.features.has("shader-f16") &&
      gpu.limits.maxStorageBufferBindingSize >= 268435456
    )
      return "gpu";
  } catch {}
  return "none";
}

export async function loadNative(signal, progress) {
  const session = await LanguageModel.create({
    ...nativeOptions,
    signal,
    monitor(m) {
      m.addEventListener("downloadprogress", (e) => progress(e.loaded));
    },
  });
  return async (prompt, signal) => {
    const fresh = await session.clone({ signal });
    try {
      return decode(
        await fresh.prompt(prompt, { signal, responseConstraint: schema }),
      );
    } finally {
      fresh.destroy();
    }
  };
}

export async function loadGPU(signal, progress) {
  progress(null, "Loading AI engine…");
  const worker = new Worker(new URL("./inference.js?v=lfm1", import.meta.url), {
    type: "module",
  });
  let n = 0;
  function call(data, signal) {
    const id = ++n;
    return new Promise((resolve, reject) => {
      const clean = () => {
        worker.removeEventListener("message", receive);
        worker.removeEventListener("error", fail);
        signal.removeEventListener("abort", stop);
      };
      function fail() {
        clean();
        reject(Error("Inference failed"));
      }
      function stop() {
        clean();
        if (data.type === "load") worker.terminate();
        else worker.postMessage({ type: "stop" });
        reject(signal.reason);
      }
      function receive({ data: msg }) {
        if (msg.type === "progress") {
          progress(msg.value, msg.detail, msg.loaded, msg.total);
          return;
        }
        if (msg.id !== undefined && msg.id !== id) return;
        if (msg.type === "error") return fail();
        clean();
        resolve(msg.parts);
      }
      if (signal.aborted) return stop();
      worker.addEventListener("message", receive);
      worker.addEventListener("error", fail);
      signal.addEventListener("abort", stop, { once: true });
      worker.postMessage({ ...data, id });
    });
  }
  try {
    await call({ type: "load" }, signal);
  } catch (e) {
    worker.terminate();
    throw e;
  }
  return (prompt, signal) => call({ type: "generate", prompt }, signal);
}

// Only the optional loopback preview has a local llama.cpp service.
export async function previewBackend() {
  if (!["127.0.0.1", "localhost"].includes(location.hostname)) return;
  try {
    const r = await fetch("/api/status");
    if (!r.ok || !(await r.json()).local) return;
    return async (prompt, signal) => {
      const res = await fetch("/api/sculpt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
        signal,
      });
      if (!res.ok) throw Error("Local generation failed");
      return (await res.json()).parts;
    };
  } catch {}
}
