# Magic System

## GitHub Pages

The root of `main` publishes to https://magicsystem.ai/. Run `python3 -m http.server` and visit http://localhost:8000 to preview the static site. No API key or server-side inference is required.

Choose **Create with AI**. The page checks the browser Prompt API first. If unavailable, it checks WebGPU and shader-f16 support and offers Qwen3 4B. Only an explicit load starts model setup. The browser downloads approximately 2.3 GB from Hugging Face and can reuse its cache on subsequent visits to the same origin. Memory limits, private browsing, and storage eviction can affect availability. Prompts stay on the device. Choose **Try presets without AI** to skip downloads.

`assets/inference.js` runs WebLLM 0.2.89 in a module worker. The model revision is pinned there. The minified ES module in `assets/vendor/webllm.js` comes from @mlc-ai/web-llm/lib/index.js and `qwen.wasm` is the [MLC WebGPU model library](https://github.com/mlc-ai/binary-mlc-llm-libs/blob/main/web-llm-models/v0_2_87/base/Qwen3-4B-q4f16_1_cs1k-webgpu.wasm). No model weights are checked in. Both browser paths use a shared prompt and JSON schema, followed by geometry validation. Output is stylized and may omit or misplace features.

## Optional local llama.cpp preview

On Apple Silicon with Node 24, run `sh setup-local.sh` once to install llama.cpp and Qwen3 4B Instruct 2507 (Q4_K_M, about 2.5 GB) in `~/.cache/magic-system`. Run `node server.mjs` and open http://127.0.0.1:8326. Other systems can supply `LLAMA_SERVER` and `SCULPT_MODEL` as absolute paths to compatible executables and weights. Stop with Ctrl+C.

The preview accepts one prompt at a time at `/api/sculpt`. It runs llama.cpp on loopback port 18326 with an ephemeral key. Inference stays local. The model describes named primitives and their transforms under a grammar. The browser validates those dimensions and samples 3,400 points from the surfaces. Small gaps are closed along each axis. Expect stylized approximations. The model can misplace or omit features.

Only the loopback preview probes for the development server. The published site never calls it.

## Rendering and sound

`assets/site.js` handles navigation and requests. `assets/score.js` synthesizes a chapter-specific score, gestures, and a melody from each generated part’s dimensions and position. Sound starts on request and mutes when the tab is hidden. The real-time model in `assets/machine.js` uses Three.js 0.180.0 and GLTFLoader bundled as a local ES module. The flange comes from Sculta. Rebuild it with

```sh
npx -y -p sculta-3d@0.4.7 sculta eval assets/ring.sculta --smooth 30 -o assets/ring.glb
```

The still fallback is a transparent WebP capture of the opening pose. Font and Three.js licenses live in `assets/vendor`.

## Sculpture and word experiment

The opening face uses the [MediaPipe canonical face mesh](https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/modules/face_geometry/data/canonical_face_model.obj), distributed under Apache 2.0. The original OBJ is in `assets/vendor/face.obj` beside the license. At runtime the renderer splits the mesh into ceramic triangles, adds a dark backing, and animates the fragments.

In preset mode, Ocean, Gravity, Life, and Toronto use local procedural shapes. Other words are rasterized locally and sampled into 3D points. The network is a visual analogy. Preset mode uses no inference service.
