import { acceptHost } from "../shared/js/demo-frame.js?v=20261210-analytics-v2";

const root = document.documentElement;
function view() {
  return document.body.classList.contains("com-camada") ? "montador" : "partitura";
}

function show(target) {
  const montador = /^#templates(?:\/|$)/.test(location.hash);
  if (target === "montador" && !montador) location.hash = "templates";
  if (target === "partitura" && montador) location.hash = "";
}

const host = acceptHost((type, value) => {
  if (type === "format") root.classList.toggle("echo-quadro", value === "quadro");
  if (type === "view") show(value);
  if (type === "stop" || type === "focus") dispatchEvent(new Event("echo:" + type));
});

if (host) {
  addEventListener("play:estante", () => host.send("view", view()));
  addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    const overlays = document.querySelector("#camada:not([hidden]), #leitor:not([hidden]), #sov:not([hidden])");
    if (!overlays) host.send("close");
  });
  host.send("ready");
}
