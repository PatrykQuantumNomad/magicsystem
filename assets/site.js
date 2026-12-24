import { missing, bytes } from "./download.js";
import { detect, loadNative, loadGPU, previewBackend } from "./ai.js?v=lfm1";
import { score } from "./score.js";
import { validate } from "./geometry.js";
const $ = (s) => document.querySelector(s),
  chapters = [...document.querySelectorAll("section")];
const [back, next] = document.querySelectorAll(".arrows button");
let progress = 0,
  chapter = 0;
const music = score($("#sound"), () => Math.max(0, chapter - 1));
function update() {
  let y = scrollY;
  let i = chapters.findLastIndex((c) => c.offsetTop <= y);
  i = Math.max(0, Math.min(i, 4));
  progress =
    i +
    Math.max(
      0,
      Math.min(
        1,
        (y - chapters[i].offsetTop) /
          (chapters[i + 1].offsetTop - chapters[i].offsetTop),
      ),
    );
  const before = chapter;
  chapter = Math.round(progress);
  if (chapter !== before) music.arrive(chapter < before);
  chapters.forEach((section, index) => {
    const distance = Math.abs(index - progress);
    section.inert = index !== chapter;
    section.firstElementChild.style.opacity = Math.max(
      0,
      Math.min(1, 1.35 - distance * 3),
    );
  });
  document.body.dataset.scene = chapter;
  steps.forEach((a, i) =>
    a.setAttribute("aria-current", i === chapter ? "step" : "false"),
  );
  back.disabled = chapter === 0;
  next.disabled = chapter === 5;
}
const steps = chapters.map((el, i) => {
  const link = document.createElement("a");
  link.href = "#" + el.id;
  link.textContent = "0" + (i + 1);
  link.title = el.querySelector(".label").textContent;
  link.setAttribute("aria-label", link.title);
  $(".rail").append(link);
  return link;
});
$("#rates").onclick = () => $("#pricing").showModal();
if (location.hash === "#rates") $("#rates").click();
const projects = [
  [
    "Ask an AI assistant to investigate problems inside a Kubernetes cluster.",
    "https://github.com/TranslucentComputing/kubert-assistant-lite",
  ],
  [
    "Extract figures from financial reports and trace them back to the source.",
    "https://github.com/PatrykQuantumNomad/financial-data-extractor",
  ],
  [
    "Explore 14 chapters on building with agentic coding systems.",
    "https://patrykgolabek.dev/guides/claude-code/",
  ],
];
const choices = [...document.querySelectorAll("#projects button")];
choices.forEach(
  (b, i) =>
    (b.onclick = () => {
      choices.forEach((c) => c.setAttribute("aria-pressed", c === b));
      $("#detail").textContent = projects[i][0];
      $("#visit").href = projects[i][1];
      document.body.dataset.project = i;
    }),
);
choices[0].click();
back.onclick = () => chapters[chapter - 1]?.scrollIntoView();
next.onclick = () => chapters[chapter + 1]?.scrollIntoView();
addEventListener("scroll", update);
addEventListener("resize", update);
update();
$("#all").onclick = () => $("dialog").showModal();
$("#close").onclick = () => $("dialog").close();
const boot = $("#boot");
function assetReady(asset) {
  const meter = boot.querySelector("progress");
  meter.value += 1;
  boot.querySelector("span").textContent =
    meter.value === meter.max
      ? "Assembling sculpture…"
      : "Loading 3D assets · " + meter.value + " of " + meter.max;
  return asset;
}
import("./machine.js?v=gallery2")
  .then(assetReady)
  .then((m) => m.start($("canvas"), () => progress, assetReady))
  .then((sculpt) => {
    boot.remove();
    const form = $("#experiment"),
      input = $("input"),
      open = $("#imagine"),
      actions = $(".actions");
    const setup = $("#setup"),
      enable = $("#enable"),
      info = $("#explain"),
      bar = $("#setup progress"),
      cancelLoad = $("#cancel-load");
    const output = $("output"),
      ideas = [...document.querySelectorAll(".ideas button")];
    let request,
      loading,
      generate,
      mode,
      ai = false,
      source;
    const local = previewBackend();
    const hint = () =>
      ai
        ? source + " · Describe an object, then press Enter."
        : "Preset scenes and lettering · AI off";
    function enter(useAI) {
      ai = useAI;
      setup.close();
      actions.hidden = true;
      form.hidden = false;
      input.placeholder = ai ? "A castle on a cloud…" : "Enter a word";
      const options = ai
        ? ["Saturn", "Mushroom", "Tower", "Robot"]
        : ["Ocean", "Gravity", "Life", "Toronto"];
      ideas.forEach((el, i) => (el.textContent = options[i]));
      output.textContent = hint();
      input.focus({ preventScroll: true });
    }
    async function offer(failed = false) {
      enable.hidden = true;
      bar.hidden = true;
      info.textContent = "Checking this device…";
      const previous = mode;
      mode = await detect(failed && previous !== "gpu");
      if (!setup.open) return;
      const retry = failed && previous === "gpu";
      if (mode === "none") {
        info.textContent =
          "On-device AI is unavailable here. You can still animate four scenes or turn your words into particles.";
        return;
      }
      if (mode === "gpu") {
        const remaining = await missing()
          .then(bytes)
          .catch(() => null);
        if (!setup.open) return;
        const cached = remaining === 0;
        const amount =
          remaining === null || remaining > 210000000
            ? "about 217 MB"
            : Math.ceil(remaining / 1e6) + " MB of model files remaining";
        info.textContent =
          (failed ? "The model couldn’t start. " : "") +
          (cached
            ? "LFM2.5 is cached. Load it on your GPU to create a sculpture."
            : "LFM2.5 runs on your GPU. " +
              (remaining === null || remaining > 210000000
                ? "First download is " + amount + "."
                : amount + ".") +
              " Your browser can reuse saved files.") +
          " Prompts stay on this device.";
        enable.textContent = retry
          ? "Retry setup"
          : cached
            ? "Load saved model"
            : "Download AI model";
      } else {
        info.textContent =
          "Use your browser’s installed AI. Your prompts stay on this device.";
        enable.textContent = "Use built-in AI";
      }
      enable.hidden = false;
    }
    open.hidden = $("#quick").hidden = false;
    $("#quick").onclick = () => enter(false);
    function capture(share) {
      sculpt.capture(async (blob) => {
        if (!blob) return;
        const file = new File([blob], "magic-system.png", {
          type: "image/png",
        });
        if (share && navigator.canShare?.({ files: [file] })) {
          try {
            await navigator.share({ files: [file] });
            return;
          } catch (e) {
            if (e.name === "AbortError") return;
          }
        }
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      });
    }
    $("#save").onclick = () => capture(false);
    $("#share").onclick = () => capture(true);
    function reveal(text, parts) {
      sculpt(text, parts);
      $("#save").hidden = false;
      $("#share").hidden = !navigator.canShare;
    }
    open.onclick = async () => {
      if (!generate) {
        generate = await local;
        if (generate) source = "Local AI";
      }
      if (generate) return enter(true);
      setup.showModal();
      offer();
    };
    function stopLoading() {
      loading?.abort();
      loading = null;
      cancelLoad.hidden = true;
      document.body.classList.remove("loading-model");
    }
    cancelLoad.onclick = () => {
      stopLoading();
      offer();
    };
    $("#dismiss").onclick = () => setup.close();
    setup.onclose = stopLoading;
    $("#presets").onclick = () => {
      stopLoading();
      enter(false);
    };
    enable.onclick = async () => {
      const job = (loading = new AbortController());
      enable.hidden = true;
      cancelLoad.hidden = false;
      cancelLoad.textContent = "Cancel setup";
      bar.hidden = false;
      bar.removeAttribute("value");
      document.body.classList.add("loading-model");
      info.textContent = "Preparing AI on this device…";
      const gpu = mode === "gpu";
      try {
        const run = await (gpu ? loadGPU : loadNative)(
          AbortSignal.any([job.signal, AbortSignal.timeout(900000)]),
          (value, stage = "Loading model", loaded, total) => {
            if (job.signal.aborted) return;
            cancelLoad.textContent = total ? "Cancel download" : "Cancel setup";
            if (!Number.isFinite(value)) {
              bar.removeAttribute("value");
              info.textContent = stage;
              return;
            }
            bar.value = value;
            const amount = total
              ? " · " +
                (loaded / 1e6).toFixed(1) +
                " / " +
                (total / 1e6).toFixed(1) +
                " MB"
              : "";
            info.textContent =
              stage + " · " + Math.floor(value * 100) + "%" + amount;
          },
        );
        if (job.signal.aborted || !setup.open) return;
        generate = run;
        source = gpu ? "LFM2.5 · WebGPU" : "Browser AI";
        enter(true);
      } catch {
        if (!job.signal.aborted && setup.open) {
          cancelLoad.hidden = true;
          offer(true);
        }
      } finally {
        if (loading === job) {
          loading = null;
          document.body.classList.remove("loading-model");
        }
      }
    };
    function cancel() {
      request?.abort();
      request = null;
      music.thinking(false);
      form.removeAttribute("aria-busy");
    }
    async function show() {
      const text = input.value.trim();
      if (!text) {
        input.focus();
        return;
      }
      for (const b of ideas)
        b.setAttribute(
          "aria-pressed",
          b.textContent.toLowerCase() === text.toLowerCase(),
        );
      if (!ai) {
        reveal(text);
        music.arrive();
        output.textContent = ["ocean", "gravity", "life", "toronto"].includes(
          text.toLowerCase(),
        )
          ? "Preset scene · " + text
          : "Particle lettering · " + text;
        return;
      }
      cancel();
      const job = (request = new AbortController());
      form.setAttribute("aria-busy", "true");
      output.textContent = "Designing your sculpture…";
      music.thinking(true);
      try {
        const parts = validate(
          await generate(
            text,
            AbortSignal.any([job.signal, AbortSignal.timeout(120000)]),
          ),
        );
        if (job.signal.aborted) return;
        reveal(text, parts);
        music.reveal(parts.map((part) => part.slice(1)));
        output.textContent =
          "AI sculpture · " + parts.length + " parts · Drag to rotate";
      } catch {
        if (!job.signal.aborted)
          output.textContent =
            "Couldn’t build this shape. Try again or simplify the prompt.";
      } finally {
        if (request === job) cancel();
      }
    }
    input.oninput = () => {
      if (request) cancel();
      output.textContent = hint();
      for (const b of ideas) b.removeAttribute("aria-pressed");
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      if (input.value.trim()) {
        input.blur();
        show();
      } else input.focus();
    };
    $(".ideas").onclick = (e) => {
      if (e.target.tagName === "BUTTON") {
        input.value = e.target.textContent;
        show();
      }
    };
    $("#reset").onclick = () => {
      cancel();
      form.hidden = true;
      actions.hidden = false;
      sculpt("");
      $("#save").hidden = $("#share").hidden = true;
      input.value = "";
      output.textContent = hint();
      for (const b of ideas) b.removeAttribute("aria-pressed");
      open.focus({ preventScroll: true });
    };
    form.onkeydown = (e) => {
      if (e.key === "Escape") $("#reset").click();
    };
  })
  .catch((e) => {
    boot.remove();
    document.body.classList.add("fallback");
    $("#create p").textContent =
      "The sculpture studio needs WebGL. You can still explore the projects and contact Patryk.";
    $("#intro p").textContent = "Every intelligence begins with a signal.";
    $("#trace").hidden = true;
    console.warn(e);
    $("canvas").hidden = true;
    $("canvas").style.display = "none";
    $("#stage").style.background =
      "center / contain no-repeat url(assets/machine.webp)";
  });
