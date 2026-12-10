import { acceptHost } from "../../shared/js/demo-frame.js?v=20261210-analytics-v2";
import { cria } from "./demonstracao.js?v=20261210-analytics-v2";

const sup = document.querySelector(".ld-sup");
const controles = document.querySelector(".demo-controls");
const iniciar = controles.querySelector("button");
let controle;

const host = acceptHost((tipo, valor) => {
  if (tipo === "open") abre();
  if (tipo === "stop") para();
  if (tipo === "focus") controle?.foca();
  if (tipo === "layout") {
    const [largura, altura] = valor;
    document.body.style.setProperty("--host-width", largura + "px");
    sup.style.setProperty("--host-height", altura + "px");
  }
});

function para() {
  controle?.destroi();
  controle = null;
}

function fecha() {
  if (host) host.send("close");
  else {
    para();
    sup.replaceChildren();
    controles.hidden = false;
    iniciar.focus();
  }
}

function abre() {
  if (controle) return;
  controles.hidden = true;
  controle = cria({
    sup,
    inicio: location.hash.slice(1),
    en: document.documentElement.lang === "en",
    fecha,
    sinalizaFace: (face) => host?.send("face", face)
  });
}

if (host) {
  document.documentElement.dataset.embedded = "";
  host.send("ready");
} else {
  iniciar.addEventListener("click", abre);
  abre();
}
