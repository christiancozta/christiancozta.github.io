/* Apresentação editorial do foróptero e das prévias. */
import { carregaRegistro } from "./cerne-casos.js?v=20261217-linha6";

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
    fig.querySelectorAll(".cl-ix > li").forEach((li) => {
      const linha = li.querySelector(".cl-ix__i");
      if (li.querySelector(`[data-cl-caso="${id}"]`)) linha.setAttribute("aria-current", "true");
      else linha.removeAttribute("aria-current");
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

/* Gaveta das rodadas: fechada, só a chamada. Aberta, a lista em páginas
   (1 a 5, sem rolagem interna; a primeira leva o caso 00, da jornada) e,
   em cada caso, a gaveta do cerne-mesa: processo, rodada, extensão, ementa,
   "Reproduzir a rodada" e "Ler o ato". A escolha fecha a gaveta e abre a
   esteira (arco-demonstracoes.js); "Voltar ao seletor", na esteira, reabre
   a gaveta no estado em que ficou. A altura muda: o painel recompõe as
   fileiras da retícula (arco-home.js, "arco:medida"). */
const remede = () => gaveta?.dispatchEvent(new CustomEvent("arco:medida", { bubbles: true }));
const POR_PAGINA = 10;
let linhaAberta = null;

/* Gavetas de consulta sob a das rodadas ("Versões" e "Compare"): uma
   faixa e um corpo por gaveta. Abrir uma fecha as outras e a das
   rodadas, e vice-versa. Depois da primeira abertura, o quadro aparece
   pronto ("ja" desliga o desenho). */
const consultas = [...(fig?.querySelectorAll("[data-cl-ver]") || [])];
function fechaConsulta(v) {
  const corpo = v.querySelector(".cl-ver__corpo");
  if (corpo.hidden) return false;
  corpo.hidden = true;
  v.querySelector(".cl-ver__faixa").setAttribute("aria-expanded", "false");
  v.classList.add("ja");
  return true;
}
const fechaConsultas = (exceto) => consultas.filter((v) => v !== exceto).map(fechaConsulta).some(Boolean);

export function fechaGaveta() {
  const faixa = gaveta?.querySelector(".cl-gav__faixa");
  if (!faixa) return;
  gaveta.querySelector(".cl-gav__corpo").hidden = true;
  faixa.setAttribute("aria-expanded", "false");
  remede();
}

/* reabre a gaveta como estava (aba, página e caso aberto) e devolve onde pôr o foco */
export function abreGaveta() {
  const faixa = gaveta?.querySelector(".cl-gav__faixa");
  if (!faixa) return null;
  fechaConsultas();
  gaveta.querySelector(".cl-gav__corpo").hidden = false;
  faixa.setAttribute("aria-expanded", "true");
  remede();
  return linhaAberta?.querySelector(".cl-ix__rodar") || linhaAberta?.querySelector(".cl-ix__i") || faixa;
}

function fechaLinha() {
  if (!linhaAberta) return;
  linhaAberta.querySelector(".cl-ix__i").setAttribute("aria-expanded", "false");
  linhaAberta.querySelector(".cl-ix__x").hidden = true;
  linhaAberta = null;
}

function abreLinha(li) {
  if (linhaAberta === li) { fechaLinha(); remede(); return; }
  fechaLinha();
  li.querySelector(".cl-ix__i").setAttribute("aria-expanded", "true");
  li.querySelector(".cl-ix__x").hidden = false;
  linhaAberta = li;
  remede();
}

/* ---------- o ato como documento ---------- */
const TXT_DOC = en
  ? { k: "Ruling examined", tudo: "Show all", pags: "Pages", fecha: "Close the ruling", ant: "Previous pages", prox: "Next pages",
      de: " of ", par: "paragraphs", perg: "Questions", neste: "in this paragraph", texto: "Text of the ruling", falha: "The ruling could not be loaded." }
  : { k: "Ato examinado", tudo: "Mostrar tudo", pags: "Páginas", fecha: "Fechar o ato", ant: "Páginas anteriores", prox: "Próximas páginas",
      de: " de ", par: "parágrafos", perg: "Perguntas", neste: "neste parágrafo", texto: "Texto do ato", falha: "Não foi possível carregar o ato." };
let DOC = null;

function montaDialogo() {
  const dlg = document.createElement("dialog");
  dlg.className = "cl-doc";
  dlg.setAttribute("aria-labelledby", "clDocT");
  dlg.innerHTML =
    '<div class="cl-doc__casca"><div class="cl-doc__cab"><div class="cl-doc__id"><p class="cl-doc__k"></p>' +
    '<h2 class="cl-doc__t" id="clDocT"></h2><p class="cl-doc__m"></p></div><div class="cl-doc__ctl">' +
    '<button class="cl-doc__b cl-doc__tudo" type="button" aria-pressed="false"><svg width="16" height="14" viewBox="0 0 18 16" aria-hidden="true"><path d="M2.5 3 L8.5 8 L2.5 13 Z M9 3 L15 8 L9 13 Z" fill="currentColor"/></svg><span></span></button>' +
    '<button class="cl-doc__b cl-doc__x" type="button"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2 L12 12 M12 2 L2 12" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/></svg></button>' +
    '</div></div><div class="cl-doc__vp"><div class="cl-doc__pg" aria-hidden="true"><span class="cl-doc__cor"></span><span class="cl-doc__np"></span></div>' +
    '<div class="cl-doc__pg" aria-hidden="true"><span class="cl-doc__cor"></span><span class="cl-doc__np"></span></div>' +
    '<div class="cl-doc__fluxo" tabindex="0"></div></div><div class="cl-doc__rod">' +
    '<button class="cl-doc__b cl-doc__ant" type="button"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 L5 8 L10 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/></svg></button>' +
    '<p class="cl-doc__pp" aria-live="polite"></p>' +
    '<button class="cl-doc__b cl-doc__prox" type="button"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3 L11 8 L6 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/></svg></button></div></div>';
  document.body.append(dlg);
  const q = (s) => dlg.querySelector(s);
  const D = { dlg, vp: q(".cl-doc__vp"), fx: q(".cl-doc__fluxo"), pgs: [...dlg.querySelectorAll(".cl-doc__pg")],
    tudo: q(".cl-doc__tudo"), ant: q(".cl-doc__ant"), prox: q(".cl-doc__prox"), pp: q(".cl-doc__pp"),
    n: 1, k: 0, tot: 1, passo: 0, col: 0, cont: false };
  q(".cl-doc__k").textContent = TXT_DOC.k;
  q(".cl-doc__x").setAttribute("aria-label", TXT_DOC.fecha);
  D.ant.setAttribute("aria-label", TXT_DOC.ant);
  D.prox.setAttribute("aria-label", TXT_DOC.prox);
  D.fx.setAttribute("aria-label", TXT_DOC.texto);
  q(".cl-doc__x").addEventListener("click", () => dlg.close());
  D.ant.addEventListener("click", () => docIr(D.k - 1, true));
  D.prox.addEventListener("click", () => docIr(D.k + 1, true));
  D.tudo.addEventListener("click", () => docModo(!D.cont));
  dlg.addEventListener("click", (ev) => { if (ev.target === dlg) dlg.close(); });
  dlg.addEventListener("keydown", (ev) => {
    if (D.cont) return;
    if (ev.key === "ArrowRight" || ev.key === "PageDown") { ev.preventDefault(); docIr(D.k + 1, true); }
    else if (ev.key === "ArrowLeft" || ev.key === "PageUp") { ev.preventDefault(); docIr(D.k - 1, true); }
  });
  let x0 = null;
  D.vp.addEventListener("touchstart", (ev) => { x0 = ev.touches[0].clientX; }, { passive: true });
  D.vp.addEventListener("touchend", (ev) => {
    if (x0 === null || D.cont) return;
    const dx = ev.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 48) docIr(D.k + (dx < 0 ? 1 : -1), true);
  }, { passive: true });
  addEventListener("resize", () => { if (dlg.open && !D.cont) { const p = D.k * D.n; docMedir(); docIr(Math.floor(p / D.n)); } });
  return D;
}

function docMedir() {
  const D = DOC;
  const W = D.vp.clientWidth, H = D.vp.clientHeight, n = W >= 720 ? 2 : 1, sp = n === 2 ? 24 : 0, pad = W >= 720 ? 36 : 20;
  const topo = pad + 16, base = pad + 24, P = (W - (n - 1) * sp) / n, colW = P - 2 * pad, gap = 2 * pad + sp;
  D.n = n; D.col = colW + gap; D.passo = n * (P + sp);
  D.pgs.forEach((g, i) => { g.hidden = i >= n; g.style.left = i * (P + sp) + "px"; g.style.width = P + "px"; });
  Object.assign(D.fx.style, { left: pad + "px", top: topo + "px", width: n * colW + (n - 1) * gap + "px",
    height: H - topo - base + "px", columnCount: String(n), columnGap: gap + "px" });
  D.tot = Math.max(1, Math.round((D.fx.scrollWidth + gap) / D.col));
}

function docIr(k, suave) {
  const D = DOC, max = Math.ceil(D.tot / D.n) - 1;
  D.k = Math.max(0, Math.min(max, k));
  D.fx.style.transition = suave && !reduz.matches ? "transform .45s cubic-bezier(.32,.72,0,1)" : "none";
  D.fx.style.transform = "translateX(" + (-D.k * D.passo) + "px)";
  const a = D.k * D.n + 1, b = Math.min(D.tot, a + D.n - 1);
  D.pgs.forEach((g, i) => { g.querySelector(".cl-doc__np").textContent = a + i <= D.tot ? a + i : ""; });
  D.pp.textContent = (b > a ? "pp. " + a + "–" + b : "p. " + a) + TXT_DOC.de + D.tot;
  D.ant.disabled = D.k === 0; D.prox.disabled = D.k === max;
}

function docModo(cont) {
  const D = DOC;
  D.cont = cont;
  D.dlg.classList.toggle("continuo", cont);
  D.tudo.setAttribute("aria-pressed", String(cont));
  D.tudo.querySelector("span").textContent = cont ? TXT_DOC.pags : TXT_DOC.tudo;
  D.fx.removeAttribute("style");
  if (!cont) { docMedir(); docIr(0); } else D.vp.scrollTop = 0;
}

async function leAto(slug, botao) {
  DOC ||= montaDialogo();
  let d;
  try { d = await carregaRegistro(slug); } catch { botao.title = TXT_DOC.falha; return; }
  const meta = d[en ? "en" : "pt"];
  const porPar = {};
  d.perguntas.forEach((q) => { (porPar[q.paragrafo] ||= []).push(q.n); });
  DOC.fx.replaceChildren(...d.ato.map((p) => {
    const el = document.createElement("p");
    el.className = "dp";
    const num = document.createElement("span");
    num.className = "dp-n"; num.setAttribute("aria-hidden", "true"); num.textContent = p.id.slice(1);
    el.append(num);
    const qs = porPar[p.id];
    if (qs) {
      const marca = document.createElement("span");
      marca.className = "dp-q";
      const sr = document.createElement("span");
      sr.className = "arx-sr"; sr.textContent = TXT_DOC.perg + " " + qs.join(", ") + " " + TXT_DOC.neste + ". ";
      marca.append(sr, ...qs.map((n) => { const b = document.createElement("b"); b.setAttribute("aria-hidden", "true"); b.textContent = n; return b; }));
      el.append(marca);
    }
    el.append(p.texto);
    el.lang = "pt-BR";
    return el;
  }));
  DOC.dlg.querySelector(".cl-doc__t").textContent = meta.titulo;
  DOC.dlg.querySelector(".cl-doc__m").textContent = meta.especie + " · " + d.processo + " · " + d.ato.length + " " + TXT_DOC.par;
  DOC.pgs.forEach((g) => { g.querySelector(".cl-doc__cor").textContent = meta.titulo; });
  if (!DOC.dlg.open) DOC.dlg.showModal();
  docModo(false);
  DOC.fx.focus({ preventScroll: true });
  DOC.dlg.addEventListener("close", () => botao.focus({ preventScroll: true }), { once: true });
}

if (fig && originais.length) {
  trechos(originais);
  const faixa = gaveta.querySelector(".cl-gav__faixa");
  const corpo = gaveta.querySelector(".cl-gav__corpo");
  const pag = gaveta.querySelector(".cl-gav__pag");
  gaveta.hidden = false;
  faixa.addEventListener("click", () => {
    const abre = corpo.hidden;
    if (abre) fechaConsultas();
    corpo.hidden = !abre;
    faixa.setAttribute("aria-expanded", String(abre));
    remede();
  });
  consultas.forEach((v) => {
    const vf = v.querySelector(".cl-ver__faixa");
    const vc = v.querySelector(".cl-ver__corpo");
    v.hidden = false;
    vf.addEventListener("click", () => {
      if (vc.hidden) {
        fechaConsultas(v);
        if (!corpo.hidden) fechaGaveta();
        vc.hidden = false;
        vf.setAttribute("aria-expanded", "true");
      } else fechaConsulta(v);
      remede();
    });
    v.addEventListener("keydown", (ev) => {
      if (ev.key !== "Escape" || vc.hidden) return;
      fechaConsulta(v); remede(); vf.focus();
    });
  });
  gaveta.addEventListener("keydown", (ev) => {
    if (ev.key !== "Escape" || corpo.hidden) return;
    if (linhaAberta) {
      const linha = linhaAberta.querySelector(".cl-ix__i");
      fechaLinha(); remede(); linha.focus();
    } else { fechaGaveta(); faixa.focus(); }
  });
  const filtros = [...gaveta.querySelectorAll("[data-cl-f]")];
  const itens = [...gaveta.querySelectorAll(".cl-ix > li")];
  let filtro = "todas", pagina = 0;
  const grupos = () => {
    const vis = itens.filter((li) => filtro === "todas" || li.dataset.f === filtro);
    const g = [];
    let resto = vis;
    if (filtro === "todas" && vis[0]?.dataset.f === "jornada") { g.push(vis.slice(0, POR_PAGINA + 1)); resto = vis.slice(POR_PAGINA + 1); }
    for (let i = 0; i < resto.length; i += POR_PAGINA) g.push(resto.slice(i, i + POR_PAGINA));
    return g;
  };
  const rotPag = (n) => (en ? "Page " : "Página ") + n;
  const mostra = () => {
    const g = grupos();
    pagina = Math.max(0, Math.min(pagina, g.length - 1));
    const on = new Set(g[pagina]);
    itens.forEach((li) => { li.hidden = !on.has(li); });
    pag.replaceChildren(...g.map((_, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = String(i + 1);
      b.setAttribute("aria-label", rotPag(i + 1));
      if (i === pagina) b.setAttribute("aria-current", "page");
      b.addEventListener("click", () => {
        if (i === pagina) return;
        fechaLinha(); pagina = i; mostra();
        pag.querySelector('[aria-current="page"]')?.focus({ preventScroll: true });
      });
      return b;
    }));
    pag.hidden = g.length < 2;
    remede();
  };
  filtros.forEach((f) => f.addEventListener("click", () => {
    filtros.forEach((x) => x.setAttribute("aria-pressed", String(x === f)));
    filtro = f.dataset.clF; pagina = 0;
    fechaLinha(); mostra();
  }));
  itens.forEach((li) => li.querySelector(".cl-ix__i").addEventListener("click", () => abreLinha(li)));
  gaveta.querySelectorAll("[data-cl-ler]").forEach((b) => b.addEventListener("click", () => leAto(b.dataset.clLer, b)));
  mostra();
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; roda(); }).observe(janela);
  } else {
    visivel = true;
    roda();
  }
  document.addEventListener("visibilitychange", roda);
  reduz.addEventListener("change", roda);
}

/* Gavetas de consulta fora do foróptero (versões do ATRIO, do RATIO e do
   TROIA, no fecho do Legal Engineering): a mesma faixa; Esc fecha; a altura
   recompõe as fileiras do painel (arco-home.js, "arco:medida"). */
document.querySelectorAll("[data-gv]").forEach((v) => {
  const vf = v.querySelector(".cl-ver__faixa");
  const vc = v.querySelector(".cl-ver__corpo");
  if (!vf || !vc) return;
  const mede = () => v.dispatchEvent(new CustomEvent("arco:medida", { bubbles: true }));
  /* "Ver mais" por sistema: uma coluna aberta por vez; fechar a gaveta
     devolve as três colunas à cronologia (21/12/2026) */
  const ds = [...v.querySelectorAll("[data-at-ds]")];
  const poeDs = (bt, abre) => { bt.setAttribute("aria-expanded", String(abre)); bt.closest(".at-v__col")?.classList.toggle("is-mais", abre); };
  ds.forEach((bt) => bt.addEventListener("click", () => {
    const abre = bt.getAttribute("aria-expanded") !== "true";
    ds.forEach((o) => poeDs(o, o === bt && abre));
    mede();
  }));
  const poe = (abre) => { vc.hidden = !abre; vf.setAttribute("aria-expanded", String(abre)); if (!abre) ds.forEach((o) => poeDs(o, false)); mede(); };
  v.hidden = false;
  mede();
  vf.addEventListener("click", () => poe(vc.hidden));
  v.addEventListener("keydown", (ev) => {
    if (ev.key !== "Escape" || vc.hidden) return;
    poe(false); vf.focus();
  });
});
