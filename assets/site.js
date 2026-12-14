import { detect, loadNative, loadGPU, previewBackend } from "./ai.js";
import { score } from "./score.js";
import { validate } from "./geometry.js";
const $ = (s) => document.querySelector(s),
  chapters = [...document.querySelectorAll("section")];
const [back, next] = document.querySelectorAll(".arrows button");
let progress = 0,
  chapter = 0;
const music = score($("#sound"), () => chapter);
function update() {
  let y = scrollY;
  let i = chapters.findLastIndex((c) => c.offsetTop <= y);
  i = Math.max(0, Math.min(i, 3));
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
    section.firstElementChild.style.opacity = Math.max(
      0,
      Math.min(1, 1.35 - distance * 3),
    );
  });
  $(".rail b").textContent = "0" + (chapter + 1);
  $(".track div").style.width = (progress + 1) * 20 + "%";
  back.disabled = chapter === 0;
  next.disabled = chapter === 4;
}
back.onclick = () => chapters[chapter - 1]?.scrollIntoView();
next.onclick = () => chapters[chapter + 1]?.scrollIntoView();
addEventListener("scroll", update);
addEventListener("resize", update);
update();
$("#all").onclick = () => $("dialog").showModal();
$("#close").onclick = () => $("dialog").close();
import("./machine.js")
  .then((m) => m.start($("canvas"), () => progress))
  .then((sculpt) => {
    const form = $("#experiment"),
      input = $("input"),
      open = $("#imagine"),
      actions = $(".actions");
    const setup = $("#setup"),
      enable = $("#enable"),
      info = $("#explain"),
      bar = $("progress");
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
      const gpu = mode === "gpu";
      info.textContent =
        (failed ? "The model couldn’t start. " : "") +
        (gpu
          ? "Qwen runs on your GPU. Its first download is about 2.3 GB from Hugging Face. Your browser can cache it for later. Prompts stay on this device."
          : mode === "available"
            ? "Use your browser’s built-in AI. Your prompts stay on this device."
            : "Your browser needs to download its built-in AI model. This may use several GB. Prompts stay on this device.");
      enable.textContent = retry
        ? "Retry Qwen"
        : gpu
          ? "Load Qwen · 2.3 GB"
          : mode === "available"
            ? "Use built-in AI"
            : "Load browser AI";
      enable.hidden = false;
    }
    open.hidden = false;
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
      document.body.classList.remove("loading-model");
    }
    $("#dismiss").onclick = () => setup.close();
    setup.onclose = stopLoading;
    $("#presets").onclick = () => {
      stopLoading();
      enter(false);
    };
    enable.onclick = async () => {
      const job = (loading = new AbortController());
      enable.hidden = true;
      bar.hidden = false;
      bar.removeAttribute("value");
      document.body.classList.add("loading-model");
      info.textContent = "Preparing AI on this device…";
      const gpu = mode === "gpu";
      try {
        const run = await (gpu ? loadGPU : loadNative)(
          AbortSignal.any([job.signal, AbortSignal.timeout(900000)]),
          (value, stage = "Loading model") => {
            if (job.signal.aborted) return;
            bar.value = value;
            info.textContent =
              value >= 1
                ? "Starting the model…"
                : stage + " · " + Math.floor(value * 100) + "%";
          },
        );
        if (job.signal.aborted || !setup.open) return;
        generate = run;
        source = gpu ? "Qwen · WebGPU" : "Browser AI";
        enter(true);
      } catch {
        if (!job.signal.aborted && setup.open) offer(true);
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
        sculpt(text);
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
        sculpt(text, parts);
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
    console.warn(e);
    $("canvas").hidden = true;
    $("canvas").style.display = "none";
    $("#stage").style.background =
      "center / contain no-repeat url(assets/machine.webp)";
  });
