/* Apresentação editorial do foróptero e das prévias. */
const fig = document.querySelector("[data-cl]");
const janela = fig?.querySelector("[data-cl-trechos]");
const legenda = fig?.querySelector("[data-cl-legenda]");
const olho = fig?.querySelector(".cl__olho");
const gaveta = fig?.querySelector("[data-cl-menu]");
const status = fig?.querySelector("[data-cl-status]");
const reduz = matchMedia("(prefers-reduced-motion: reduce)");
const en = document.documentElement.lang.toLowerCase().startsWith("en");
const originais = [...(janela?.children || [])].map((p) => ({
  par: p.querySelector(".cl__par").textContent,
  texto: p.querySelector(".cl__frase").textContent
}));
let atual = 0, timer = 0, visivel = false, troca = false;
let grupos = [];

function pinta(k) {
  for (const grupo of grupos) {
    grupo.forEach((p, i) => {
      p.classList.toggle("is-sai", i === atual && i !== k);
      p.classList.toggle("is-on", i === k);
    });
  }
  atual = k;
}

function trechos(itens) {
  for (const pai of [janela, legenda]) {
    pai.replaceChildren(...itens.map(({ par, texto }, i) => {
      const item = document.createElement("p");
      item.className = "cl__trecho";
      item.classList.toggle("is-on", i === 0);
      for (const [classe, valor] of [["cl__par", par], ["cl__frase", texto]]) {
        const span = document.createElement("span");
        span.className = classe;
        span.textContent = valor;
        item.append(span);
      }
      return item;
    }));
  }
  grupos = [Array.from(janela.children), Array.from(legenda.children)];
  atual = 0;
}

function roda() {
  clearInterval(timer);
  if (!visivel || document.hidden || reduz.matches || troca) return;
  timer = setInterval(() => {
    pinta((atual + 1) % grupos[0].length);
    olho.animate([{ scale: "1 1" }, { scale: "1 .14", offset: .43 }, { scale: "1 1" }],
      { duration: 300, easing: "ease-in-out" });
  }, 4200);
}

export async function preparaLentes(id, carga) {
  if (!fig) return;
  troca = true;
  roda();
  fig.dataset.estado = "troca";
  fig.setAttribute("aria-busy", "true");
  status.textContent = en ? "Changing lenses" : "Trocando as lentes";
  const animacoes = [];
  const animar = (el, quadros, duracao) => {
    if (reduz.matches) return Promise.resolve();
    const anim = el.animate(quadros, { duration: duracao, easing: "cubic-bezier(.45,0,.28,1)", fill: "forwards" });
    animacoes.push(anim);
    return anim.finished;
  };
  const aros = [...fig.querySelectorAll(".cl__aro")];
  const lentes = [janela, olho];
  try {
    const [dados] = await Promise.all([
      carga,
      ...aros.map((aro, i) => animar(aro, [
        { rotate: "0deg", opacity: 0 },
        { rotate: (i === 0 ? "94deg" : "-94deg"), opacity: .9 }
      ], 400)),
      ...lentes.map((el) => animar(el, [{ scale: "1 1" }, { scale: "1 .05", opacity: .12 }], 400))
    ]);
    trechos(dados || originais);
    fig.querySelectorAll("[data-cl-caso]").forEach((botao) => {
      if (botao.dataset.clCaso === id) botao.setAttribute("aria-current", "true");
      else botao.removeAttribute("aria-current");
    });
    await Promise.all([
      ...aros.map((aro, i) => animar(aro, [
        { rotate: (i === 0 ? "94deg" : "-94deg"), opacity: .9 },
        { rotate: (i === 0 ? "180deg" : "-180deg"), opacity: 0 }
      ], 440)),
      ...lentes.map((el) => animar(el, [{ scale: "1 .05", opacity: .12 }, { scale: "1 1", opacity: 1 }], 440))
    ]);
  } finally {
    animacoes.forEach((anim) => anim.cancel());
    troca = false;
    fig.dataset.estado = "repouso";
    fig.removeAttribute("aria-busy");
    status.textContent = "";
    roda();
  }
}

/* Gaveta das rodadas: fechada, só a chamada; a escolha fecha a gaveta e
   abre a esteira (arco-demonstracoes.js). A altura muda: o painel recompõe
   as fileiras da retícula (arco-home.js, "arco:medida"). */
const remede = () => gaveta.dispatchEvent(new CustomEvent("arco:medida", { bubbles: true }));
export function fechaGaveta() {
  const faixa = gaveta?.querySelector(".cl-gav__faixa");
  if (!faixa) return;
  gaveta.querySelector(".cl-gav__corpo").hidden = true;
  faixa.setAttribute("aria-expanded", "false");
  remede();
}

if (fig && originais.length) {
  trechos(originais);
  const faixa = gaveta.querySelector(".cl-gav__faixa");
  const corpo = gaveta.querySelector(".cl-gav__corpo");
  gaveta.hidden = false;
  faixa.addEventListener("click", () => {
    const abre = corpo.hidden;
    corpo.hidden = !abre;
    faixa.setAttribute("aria-expanded", String(abre));
    remede();
  });
  gaveta.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && !corpo.hidden) {
      fechaGaveta();
      faixa.focus();
    }
  });
  const filtros = [...gaveta.querySelectorAll("[data-cl-f]")];
  const itens = [...gaveta.querySelectorAll(".cl-ix li")];
  filtros.forEach((filtro) => filtro.addEventListener("click", () => {
    filtros.forEach((f) => f.setAttribute("aria-pressed", String(f === filtro)));
    itens.forEach((li) => { li.hidden = filtro.dataset.clF !== "todas" && li.dataset.f !== filtro.dataset.clF; });
    remede();
  }));
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; roda(); }).observe(janela);
  } else {
    visivel = true;
    roda();
  }
  document.addEventListener("visibilitychange", roda);
  reduz.addEventListener("change", roda);
}
