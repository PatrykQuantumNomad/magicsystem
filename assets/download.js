// Sizes (decoded bytes) from the pinned MLC revision. Reuse WebLLM's Cache
// Storage keys so cancellation only discards the unfinished shards.
export const model = "LFM2.5-350M-q4f16_1-MLC";
export const base =
  "https://huggingface.co/mlc-ai/" +
  model +
  "/resolve/12f2e8e6e3d39b8b60bd330fea1230b02bd20335/";
export const library = new URL("./vendor/lfm.wasm", import.meta.url).href;
const shards = [
  33554432, 32827520, 32170368, 32170496, 30400768, 30400768, 7966720,
];
const files = [
  ["config", base + "mlc-chat-config.json", 2512],
  ["wasm", library, 6073665],
  ["model", base + "tokenizer.json", 4733389],
  ["model", base + "tensor-cache.json", 72034],
  ...shards.map((size, i) => [
    "model",
    base + "params_shard_" + i + ".bin",
    size,
  ]),
];
export async function missing() {
  const pending = [];
  for (const [scope, url, size] of files) {
    const store = await caches.open("webllm/" + scope);
    if (!(await store.match(url))) pending.push({ store, url, size });
  }
  return pending;
}
export const bytes = (items) => items.reduce((n, item) => n + item.size, 0);
export async function download(progress) {
  const queue = await missing(),
    total = bytes(queue);
  if (!total) return;
  let loaded = 0,
    last = 0;
  progress(0, total);
  async function next() {
    while (queue.length) {
      const { store, url, size } = queue.shift();
      const response = await fetch(url);
      if (!response.ok || !response.body) throw Error("Model file unavailable");
      let received = 0;
      const body = response.body.pipeThrough(
        new TransformStream({
          transform(chunk, controller) {
            received += chunk.byteLength;
            loaded += chunk.byteLength;
            if (performance.now() - last > 100 || loaded === total) {
              progress(loaded, total);
              last = performance.now();
            }
            controller.enqueue(chunk);
          },
          flush() {
            if (received !== size) throw Error("Incomplete model file");
          },
        }),
      );
      await store.put(
        url,
        new Response(body, {
          headers: {
            "Content-Type":
              response.headers.get("Content-Type") ||
              "application/octet-stream",
          },
        }),
      );
    }
  }
  await Promise.all([next(), next(), next()]);
}
