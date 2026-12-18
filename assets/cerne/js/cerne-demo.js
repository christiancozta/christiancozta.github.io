import { acceptHost } from "../../shared/js/demo-frame.js?v=20261217-seletor";
import { PADRAO } from "./cerne-casos.js?v=20261217-linha6";

const sup = document.querySelector(".ld-sup");
const controles = document.querySelector(".demo-controls");
const casos = controles.querySelector("select");
const iniciar = controles.querySelector("button");
const en = document.documentElement.lang === "en";
const params = new URLSearchParams(location.search);
const pedido = params.get("caso");
casos.value = [...casos.options].some((opcao) => opcao.value === pedido) ? pedido : PADRAO;
const chave = "arco.cerne.rodada";
let controle;
let execucao = 0;

function layout(largura = innerWidth, altura = innerHeight, celula = largura / 8) {
  const raiz = document.documentElement;
  raiz.toggleAttribute("data-compact", largura <= 900);
  raiz.style.setProperty("--host-width", largura + "px");
  raiz.style.setProperty("--host-height", altura + "px");
  sup.style.setProperty("--cell", celula + "px");
}

function para() {
  ++execucao;
  controle?.destroi();
  controle = null;
}

function fecha() {
  para();
  if (host) host.send("close");
  else {
    sup.replaceChildren();
    iniciar.focus();
  }
}

async function prepara(id) {
  const motor = await import("./cerne-historicos.js?v=20261217-seletor");
  return { motor, dados: await motor.carrega(id) };
}

/* na esteira do ARCO, volta ao seletor de rodadas no estado em que ficou */
function volta() {
  para();
  host.send("back");
}

function executa(id, { motor, dados }) {
  controle = motor.cria({ raiz: sup, sup, en, inicio: 0, dados, fecha, volta: host ? volta : null });
}

function falha() {
  if (host) host.send("error");
  else sup.textContent = en ? "The demonstration could not be loaded." : "Não foi possível carregar a demonstração.";
}

async function abreAvulso() {
  para();
  sup.replaceChildren();
  const id = casos.value;
  const versao = execucao;
  try {
    const recursos = await prepara(id);
    if (versao === execucao) executa(id, recursos);
  } catch {
    if (versao === execucao) falha();
  }
}

const host = acceptHost((tipo, valor) => {
  if (tipo === "layout") layout(...valor);
  if (tipo === "open" && recursos && !controle) executa(casos.value, recursos);
  if (tipo === "stop") para();
  if (tipo === "focus") controle?.foca();
});
let recursos;

document.addEventListener("ld:estado", ({ detail }) => {
  if (detail?.cap !== "cerne") return;
  try { sessionStorage.setItem(chave, JSON.stringify({ k: detail.fim ? 0 : detail.k })); } catch {}
});

layout();
if (host) {
  document.documentElement.dataset.embedded = "";
  prepara(casos.value).then((carga) => { recursos = carga; host.send("ready"); }, falha);
} else {
  controles.hidden = false;
  casos.addEventListener("change", abreAvulso);
  iniciar.addEventListener("click", abreAvulso);
  addEventListener("resize", () => layout(), { passive: true });
  abreAvulso();
}
