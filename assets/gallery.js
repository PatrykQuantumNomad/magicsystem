import { score } from "./score.js";
const $ = (s) => document.querySelector(s);
let progress = 2;
const music = score($("#sound"), () => progress - 1);
$("#bio").onclick = () => $("#about").showModal();
$("#rates").onclick = () => $("#pricing").showModal();
function route() {
  if (location.hash === "#rates") $("#rates").click();
  if (location.hash === "#about") $("#bio").click();
  if (["#create", "#awake", "#build"].includes(location.hash))
    location.replace("playground.html" + location.hash);
}
route();
addEventListener("hashchange", route);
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
      progress = 3;
      $("#caption").hidden = false;
      $(".controls").hidden = true;
      music.arrive();
      if ($("#model").getBoundingClientRect().top < -50)
        window.scrollTo({
          top: 0,
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
    }),
);

$("#restore").onclick = () => {
  progress = 2;
  choices.forEach((c) => c.setAttribute("aria-pressed", "false"));
  $("#caption").hidden = true;
  $(".controls").hidden = $("#model").hidden;
  choices[Number(document.body.dataset.project)].focus({ preventScroll: true });
};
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

  .then(() => boot.remove())
  .catch((error) => {
    console.warn(error);
    boot.textContent = "3D unavailable. Select a project to read more.";
    $("#model").hidden = $(".controls").hidden = true;
    document.body.classList.add("fallback");
  });
