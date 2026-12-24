// Local preview with a private, grammar-constrained llama.cpp subprocess.
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { homedir } from "node:os";
import { extname } from "node:path";

const port = Number(process.env.PORT || 8326);
const cache = homedir() + "/.cache/magic-system";
const key = randomUUID();
const engine = spawn(
  process.env.LLAMA_SERVER || cache + "/llama-b13171/llama-server",
  [
    "-m",
    process.env.SCULPT_MODEL || cache + "/qwen3.gguf",
    "-c",
    "4096",
    "-np",
    "1",
    "--host",
    "127.0.0.1",
    "--port",
    "18326",
    "--sleep-idle-seconds",
    "300",
    "--log-disable",
  ],
  { env: { ...process.env, LLAMA_API_KEY: key }, stdio: "inherit" },
);
engine.on("error", () => {
  console.error("Install llama.cpp and the sculpture model first.");
  process.exit(1);
});
engine.on("exit", (code) => process.exit(code || 0));
for (const signal of ["SIGTERM", "SIGINT"])
  process.on(signal, () => engine.kill());
process.on("exit", () => engine.kill());

const system = `You are a 3D artist making recognizable, bold sculptures in a front view. Interpret the user's description as a subject. First describe the silhouette and relative proportions in one sentence, then output 5 to 14 parts. Center is [x,y,z]. Size is [width,height,depth]. Use integers. X right, Y UP, Z toward viewer. Width, height, depth are FULL sizes, not radii. Angle rotates counterclockwise around Z. Use about 20 units of space. Overlap connecting parts slightly. Cylinder and cone stand vertically; cone points UP. Ring lies in the XY plane. Ball is an ellipsoid. Left pieces have negative X and right pieces positive X. For each part think of its bottom and top edges, then use the midpoint for centerY. Symmetric parts must be mirrored. Include key identifying features even when the user does not mention them. Make a strong, recognizable silhouette with symmetry and distinctive details. Use meaningful proportions. No ground plane. Use very thin flattened balls for wings and leaves. Use long narrow shapes for stems, arms, legs and poles. Keep everything physically connected.
Example: a snowman
[
{"name": "base", "shape": "ball", "center": [0, -5, 0], "size": [10, 10, 10], "angle": 0},
{"name": "torso", "shape": "ball", "center": [0, 2, 0], "size": [8, 8, 8], "angle": 0},
{"name": "head", "shape": "ball", "center": [0, 8, 0], "size": [6, 6, 6], "angle": 0},
{"name": "left eye", "shape": "ball", "center": [-1, 9, 3], "size": [1, 1, 1], "angle": 0},
{"name": "right eye", "shape": "ball", "center": [1, 9, 3], "size": [1, 1, 1], "angle": 0},
{"name": "carrot nose", "shape": "cone", "center": [0, 8, 3], "size": [2, 4, 2], "angle": -90},
{"name": "hat brim", "shape": "cylinder", "center": [0, 11, 0], "size": [8, 1, 8], "angle": 0},
{"name": "top hat", "shape": "cylinder", "center": [0, 13, 0], "size": [5, 4, 5], "angle": 0}
]
Example: two handled trophy
[
{"name": "base", "shape": "cylinder", "center": [0, -8, 0], "size": [10, 2, 10], "angle": 0},
{"name": "stem", "shape": "cylinder", "center": [0, -4, 0], "size": [3, 6, 3], "angle": 0},
{"name": "cup", "shape": "ball", "center": [0, 3, 0], "size": [12, 11, 10], "angle": 0},
{"name": "rim", "shape": "cylinder", "center": [0, 8, 0], "size": [14, 1, 11], "angle": 0},
{"name": "left handle", "shape": "ring", "center": [-6, 4, 0], "size": [6, 7, 1], "angle": -15},
{"name": "right handle", "shape": "ring", "center": [6, 4, 0], "size": [6, 7, 1], "angle": 15}
]
Example: Saturn
[
{"name": "planet", "shape": "ball", "center": [0, 0, 0], "size": [12, 12, 12], "angle": 0},
{"name": "outer ring", "shape": "ring", "center": [0, 0, 0], "size": [23, 5, 1], "angle": 20},
{"name": "inner ring", "shape": "ring", "center": [0, 0, 0], "size": [20, 4, 1], "angle": 20}
]`;
const grammar = String.raw`root ::= "Layout: " [a-zA-Z0-9 .,;:()-]{16,170} "\n[\n" part ",\n" part ",\n" part (",\n" part){0,11} "\n]"
part ::= "{\"name\": \"" [a-zA-Z ]{1,22} "\", \"shape\": " shape ", \"center\": [" n ", " n ", " n "], \"size\": [" size ", " size ", " size "], \"angle\": " angle "}"
shape ::= "\"ball\"" | "\"cone\"" | "\"cylinder\"" | "\"box\"" | "\"ring\""
n ::= "0" | "-"? [1-9] [0-9]?
size ::= [1-9] [0-9]?
angle ::= "0" | "-"? [1-9] [0-9]? [0-9]?`;
let busy = false;
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".glb": "model/gltf-binary",
  ".obj": "text/plain",
  ".txt": "text/plain",
};
createServer(async (req, res) => {
  const send = (code, data) => {
    if (!res.destroyed)
      res
        .writeHead(code, {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        })
        .end(JSON.stringify(data));
  };
  if (!["localhost:" + port, "127.0.0.1:" + port].includes(req.headers.host))
    return send(403, {});
  const path = req.url.split("?")[0];
  if (path === "/api/status" && req.method === "GET")
    return send(200, { local: true });
  if (path === "/api/sculpt" && req.method === "POST") {
    if (
      req.headers.origin !== "http://" + req.headers.host ||
      req.headers["content-type"] !== "application/json"
    )
      return send(403, {});
    if (busy) return send(429, {});
    busy = true;
    const abort = new AbortController();
    res.on("close", () => abort.abort());
    try {
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 1024) return send(413, {});
      }
      let prompt;
      try {
        prompt = JSON.parse(body).prompt;
      } catch {
        return send(400, {});
      }
      if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 140)
        return send(400, {});
      const response = await fetch(
        "http://127.0.0.1:18326/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: "Bearer " + key,
            "Content-Type": "application/json",
          },
          signal: AbortSignal.any([abort.signal, AbortSignal.timeout(45000)]),
          body: JSON.stringify({
            messages: [
              { role: "system", content: system },
              {
                role: "user",
                content:
                  "Sculpt this object: " +
                  prompt +
                  ". Plan your layout and build it. Include all signature features.",
              },
            ],
            grammar,
            temperature: 0.32,
            max_tokens: 1200,
          }),
        },
      );
      if (!response.ok) return send(503, {});
      const result = await response.json();
      const answer = result.choices[0].message.content;
      const parts = JSON.parse(answer.slice(answer.indexOf("["))).map(
        ({ name, shape, center, size, angle }) => [
          name,
          shape,
          ...center,
          ...size,
          angle,
        ],
      );
      send(200, { parts });
    } catch {
      send(503, {});
    } finally {
      busy = false;
    }
    return;
  }
  if (req.method !== "GET" && req.method !== "HEAD") return send(405, {});
  const file = path === "/" ? "/index.html" : path;
  if (
    file !== "/index.html" &&
    file !== "/playground.html" &&
    !/^\/assets\/(vendor\/)?[\w-]+\.[\w]+$/.test(file)
  )
    return send(404, {});
  try {
    const bytes = await readFile(new URL("." + file, import.meta.url));
    res
      .writeHead(200, {
        "Content-Type": mime[extname(file)] || "application/octet-stream",
        "Cache-Control": "no-cache",
      })
      .end(bytes);
  } catch {
    send(404, {});
  }
}).listen(port, "127.0.0.1", () =>
  console.log("Magic System · http://127.0.0.1:" + port),
);
