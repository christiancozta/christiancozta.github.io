/* Controles, cadência e rastro da reprodução CERNE 0012345. */
import D from "./dados.js?v=20261130-distincao";
import { cerne, WM_CERNE } from "./cerne.js?v=20261129-cadencia";

const PARA = Symbol("para");
const EASE = "cubic-bezier(.32,.72,0,1)";
const reduz = matchMedia("(prefers-reduced-motion: reduce)");


/* ---------- DOM ---------- */
function h(tag, attrs, ...filhos) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "text") el.textContent = v;
    else if (k === "html") el.innerHTML = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "style") el.style.cssText = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const f of filhos.flat()) if (f != null && f !== false) el.append(f instanceof Node ? f : document.createTextNode(f));
  return el;
}
/* só as etiquetas da taxonomia de pseudonimização (identificadores de fase,
   como RI_01, ficam como texto) */
const ETIQUETAS = new Set(Object.values(D.dados).map((d) => d.etiqueta));
const ETIQUETA = /^([A-Z]+(?:_[A-Z]+)*_\d{2})(.*)$/;
const etiqueta = (t) => h("span", { class: "ld-tag" }, t);
/* uma palavra: texto, ou etiqueta de pseudonimização seguida da pontuação */
function palavra(w) {
  const m = w.match(ETIQUETA);
  if (!m || !ETIQUETAS.has(m[1])) return document.createTextNode(w);
  const f = document.createDocumentFragment();
  f.append(etiqueta(m[1]));
  if (m[2]) f.append(m[2]);
  return f;
}
const dois = (n) => String(n).padStart(2, "0");

/* ícones dos controles (traço do site, sem ornamento) */
const ICO = {
  pausa: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="5" y="4" width="3" height="12"/><rect x="12" y="4" width="3" height="12"/></svg>',
  toca: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4l10 6-10 6z"/></svg>',
  volta: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="4" width="2" height="12"/><path d="M16 4L8 10l8 6z"/></svg>',
  segue: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="14" y="4" width="2" height="12"/><path d="M4 4l8 6-8 6z"/></svg>',
  fecha: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  recomeca: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.5 10a5.5 5.5 0 1 1-1.9-4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15.6 2.8v4.6H11z"/></svg>'
};

/* ---------- tempo: intervalos e animações que pausam juntos ---------- */
class Tempo {
  constructor() { this.pausado = false; this.timers = new Set(); this.anims = new Set(); }
  espera(ms) {
    return new Promise((res, rej) => {
      const t = { resta: Math.max(0, ms), ini: 0, id: 0, rej };
      t.arma = () => { t.ini = performance.now(); t.id = setTimeout(() => { this.timers.delete(t); res(); }, t.resta); };
      this.timers.add(t);
      if (!this.pausado) t.arma();
    });
  }
  registra(a) {
    this.anims.add(a);
    const sai = () => this.anims.delete(a);
    a.addEventListener("finish", sai); a.addEventListener("cancel", sai);
    if (this.pausado) a.pause();
    return a;
  }
  pausa() {
    if (this.pausado) return;
    this.pausado = true;
    const agora = performance.now();
    for (const t of this.timers) { clearTimeout(t.id); t.resta = Math.max(0, t.resta - (agora - t.ini)); }
    for (const a of this.anims) if (a.playState === "running") a.pause();
  }
  retoma() {
    if (!this.pausado) return;
    this.pausado = false;
    for (const t of this.timers) t.arma();
    for (const a of this.anims) if (a.playState === "paused") a.play();
  }
  aborta() {
    for (const t of this.timers) { clearTimeout(t.id); t.rej(PARA); }
    this.timers.clear();
    for (const a of [...this.anims]) a.cancel();
    this.anims.clear();
  }
  get ativo() { return this.timers.size > 0 || this.anims.size > 0; }
}

export function cria({ sup, en, inicio, fecha }) {
  const L = en ? D.en : D.pt;
  const { ui: U, ratio: R, troia: T } = L;
  const tempo = new Tempo();

  /* ---------- casca: cabeçalho, palco, rodapé ---------- */
  const wm = h("p", { class: "ld-wm", "aria-hidden": "true", html: WM_CERNE });
  const opN = h("span", { class: "ld-cab__n" });
  const opNome = h("span", { class: "ld-cab__nome" });
  const opLinha = h("span", { class: "ld-cab__linha" });
  const titulo = h("h2", { class: "ld-cab__op", id: "ld-op", tabindex: "-1" }, h("span", { class: "arx-sr ld-cab__mod" }, "CERNE · "), opN, opNome);
  const percurso = h("ol", { class: "ld-per", "aria-hidden": "true" });
  const bt = (nome, ico, rot, fn) => h("button", { type: "button", class: "ld-ctl__b", "data-ctl": nome, "aria-label": rot, title: rot, onclick: fn, html: ico + '<span class="ld-ctl__t">' + rot + "</span>" });
  const bVolta = bt("volta", ICO.volta, U.retroceder, () => passoRel(-1));
  const bToca = bt("toca", ICO.pausa, U.pausar, () => alterna());
  const bSegue = bt("segue", ICO.segue, U.avancar, () => passoRel(1));
  const bFecha = bt("fecha", ICO.fecha, U.encerrar, () => encerra());
  /* Desgovernar: o atalho que salta o percurso e pousa no estado final. A
     chegada diz o que o atalho não apaga: o rastro de cada passagem. */
  const bDesg = h("button", { type: "button", class: "ld-desg", "aria-label": U.desgovernarRot, title: U.desgovernarRot, onclick: () => desgoverna() }, U.desgovernar);
  const ctl = h("div", { class: "ld-ctl", role: "group", "aria-label": U.teclas },
    h("div", { class: "ld-ctl__ic" }, bVolta, bToca, bSegue, bFecha), bDesg);
  const cab = h("header", { class: "ld-cab" },
    h("div", { class: "ld-cab__id" }, wm, h("div", null, titulo, opLinha)),
    percurso, ctl);
  const palco = h("div", { class: "ld-palco" });
  const contador = h("span", { class: "ld-pe__n" });
  const pe = h("footer", { class: "ld-pe" },
    h("span", { class: "ld-pe__reg" }, U.registro), h("span", null, U.caso), contador);
  const vivo = h("p", { class: "arx-sr", "aria-live": "polite" });
  const casca = h("div", { class: "ld-in", role: "region", "aria-label": U.regiao, tabindex: "-1" }, cab, palco, pe, vivo);
  sup.replaceChildren(casca);
  sup.dataset.estado = "tocando";

  const anuncia = (t) => { vivo.textContent = ""; requestAnimationFrame(() => { vivo.textContent = t; }); };

  /* ---------- contextos de execução ---------- */
  let ger = 0;
  function ctxAnimado(g) {
    const vivoG = () => { if (g !== ger) throw PARA; };
    const c = {
      anim: true,
      get mov() { return !reduz.matches; },
      async espera(ms) { vivoG(); await tempo.espera(ms); vivoG(); },
      /* anima a partir dos quadros dados até o estado natural do elemento */
      async anima(el, quadros, o = {}) {
        vivoG();
        if (!c.mov || !el.isConnected) return;
        const a = tempo.registra(el.animate(quadros, { duration: 500, easing: EASE, fill: "backwards", ...o }));
        try { await a.finished; } catch (_) { throw PARA; }
        vivoG();
      },
      entra(el, o = {}) {
        return c.anima(el, [{ opacity: 0, transform: "translateY(" + (o.y ?? 10) + "px)" }, { opacity: 1, transform: "none" }], { duration: o.dur ?? 520, delay: o.delay ?? 0 });
      },
      /* revela por palavras inteiras; vírgula e ponto alongam a pausa */
      async palavras(el, texto, o = {}) {
        vivoG();
        const ws = String(texto).split(/[ \t\n]+/).filter(Boolean);
        const wps = o.wps ?? 5;
        if (!c.mov) {
          ws.forEach((w, i) => { if (i) el.append(" "); el.append(palavra(w)); });
          if (o.rolar) o.rolar();
          await c.espera((o.leituraInteira ?? ws.length * 230) * 1.30);
          return ws.length;
        }
        el.dataset.formando = "";
        el.setAttribute("aria-busy", "true");
        const base = (1000 / wps) * 1.15;
        try {
          for (let i = 0; i < ws.length; i++) {
            if (i) el.append(" ");
            el.append(palavra(ws[i]));
            if (o.rolar) o.rolar();
            const fim = ws[i].slice(-1);
            const extra = wps > 10 ? 0 : (".:;?!".includes(fim) ? base * 1.4 : fim === "," ? base * .5 : 0);
            await c.espera(base + extra);
          }
        } finally { delete el.dataset.formando; el.removeAttribute("aria-busy"); }
        return ws.length;
      },
      leitura(n, min = 900) { return c.espera(Math.min(4200, min + n * 90) * 1.40); }
    };
    return c;
  }
  const INST = {
    anim: false, mov: false, voo: false,
    espera: async () => {}, anima: async () => {}, entra: async () => {},
    async palavras(el, texto, o = {}) {
      String(texto).split(/[ \t\n]+/).filter(Boolean).forEach((w, i) => { if (i) el.append(" "); el.append(palavra(w)); });
      if (o.rolar) o.rolar(true);
      return 0;
    },
    leitura: async () => {}
  };
  /* rola um contêiner até mostrar o elemento, sem mexer na página */
  function mostra(cont, el, ctx, folga = 24) {
    const rola = (c) => c && c.scrollHeight > c.clientHeight + 1;
    if (!rola(cont)) cont = rola(palco) && getComputedStyle(palco).overflowY === "auto" ? palco : null;
    if (!cont || !el) return;
    const rc = cont.getBoundingClientRect(), re = el.getBoundingClientRect();
    let alvo = cont.scrollTop;
    if (re.bottom > rc.bottom - folga) alvo += re.bottom - rc.bottom + folga;
    if (re.top < rc.top + folga) alvo -= rc.top + folga - re.top;
    cont.scrollTo({ top: alvo, behavior: ctx && ctx.mov ? "smooth" : "instant" });
  }

  /* ======================================================================
     Peças de documento: o recurso (A4) e a minuta
     ====================================================================== */
  const CE = cerne({ h, en, mostra });
  function montaCerne() {
    const S2 = CE.monta();
    palco.replaceChildren(S2.root);
    return S2;
  }

  /* ======================================================================
     Linha do tempo
     ====================================================================== */
  const PASSOS = CE.passos.map((faz, k) => ({ faz, n: k < CE.passos.length - 1 ? dois(k + 1) : "→", nome: CE.nomes[k] }));
  const fim = PASSOS.length - 1;
  const encerra = () => fecha();
  const avisa = () => {
    if (atual < 0) return;
    document.dispatchEvent(new CustomEvent("ld:estado", { detail: { cap: "cerne", k: atual, fim: modo === "fim" } }));
  };

  let S = null, atual = -1, modo = "tocando", continua = null, porAuto = false;

  function cabecalho(k) {
    const passo = PASSOS[k];
    opN.textContent = passo.n;
    opNome.textContent = passo.nome;
    opLinha.textContent = CE.linha;
    contador.textContent = U.etapa + " " + dois(k + 1) + " / " + dois(PASSOS.length);
    avisa();
    window.dispatchEvent(new CustomEvent("arco:demo-analytics",{detail:{kind:"progress",id:"phase-"+k,mode:"automatic",module:"cerne"}}));
  }
  function poeModo(m) {
    modo = m;
    sup.dataset.estado = m;
    const [ico, rot] = m === "fim" ? [ICO.recomeca, U.recomecar] : m === "pausado" ? [ICO.toca, U.retomar] : [ICO.pausa, U.pausar];
    bToca.innerHTML = ico + '<span class="ld-ctl__t">' + rot + "</span>";
    bToca.setAttribute("aria-label", rot);
    bToca.title = rot;
    bSegue.disabled = m === "fim";
    bDesg.disabled = m === "fim";
    if (m === "fim") avisa();
  }

  /* monta a cena do passo k, aplica de uma vez os anteriores do capítulo */
  async function prepara(k) {
    S = montaCerne();
    for (let j = 0; j < k; j++) await PASSOS[j].faz(S, INST);
  }
  /* executa o passo k animado e segue sozinho até o fim */
  async function roda(k, reconstroi) {
    fechaRastro(false);
    const g = ++ger;
    tempo.aborta();
    continua = null;
    try {
      if (reconstroi || !S) await prepara(k);
      if (g !== ger) return;
      atual = k;
      cabecalho(k);
      anunciaPasso(k);
      await PASSOS[k].faz(S, ctxAnimado(g));
      if (g !== ger) return;
      segue(k);
    } catch (e) { if (e !== PARA) throw e; }
  }
  function segue(k) {
    if (k >= fim) termina();
    else roda(k + 1, false);
  }
  /* mostra o passo k concluído, sem animação (pausado ou movimento manual) */
  async function mostraPronto(k) {
    fechaRastro(false);
    const g = ++ger;
    tempo.aborta();
    await prepara(k);
    if (g !== ger) return;
    await PASSOS[k].faz(S, INST);
    if (g !== ger) return;
    atual = k;
    cabecalho(k);
    anunciaPasso(k);
    if (k >= fim) { termina(); return; }
    continua = () => segue(k);
  }
  const anunciaPasso = (k) => anuncia( "CERNE · " + PASSOS[k].n + " · " + PASSOS[k].nome);

  let saltado = false;
  function termina() {
    window.dispatchEvent(new CustomEvent("arco:demo-analytics",{detail:{kind:"complete",id:"terminal",mode:saltado?"skip":"automatic",module:"cerne"}}));
    continua = null;
    poeModo("fim");
    const nota = saltado;
    saltado = false;
    if (nota) {
      CE.saltado(S, h("p", { class: "ld-saltado" }, U.saltado[0],
        h("button", { type: "button", class: "ld-saltado__a", "aria-label": RT.abrir, onclick: (e) => abreRastro(e.currentTarget) }, U.saltado[1]),
        U.saltado[2]));
      anuncia(U.saltado.join(""));
    }
  }
  /* ---------- o rastro: as passagens registradas, em ordem, com o ator ----------
     Abre na própria superfície, no lugar do palco (que fica intacto por baixo).
     Só conteúdo registrado: o que cada módulo e cada humano registrou em cada
     passagem; nenhum horário, hash ou versão que o site não tenha. */
  const RT = L.rastro;
  let rastroEl = null, rastroDe = null;
  function txt(el, t) {
    String(t).split(/[ \t\n]+/).filter(Boolean).forEach((w, i) => { if (i) el.append(" "); el.append(palavra(w)); });
    return el;
  }
  function montaRastro() {
    const passagens = [];
    RT.atrio.forEach((a) => passagens.push({ mod: "ATRIO", nome: a.nome, e: [["ia", "ATRIO", a.ia], ["hum", U.humano, a.humano]] }));
    R.fasesDados.forEach((f) => passagens.push({ mod: "RATIO", nome: f.id + " · " + f.nome, e: [["ia", U.ia + " · RATIO", f.ia], ["hum", U.humano, f.humano]] }));
    T.lentesDados.forEach((l) => {
      const p = D.julgadores[l.id].map((j) => j.filter(Boolean).length);
      passagens.push({ mod: "TROIA", nome: l.nome, e: [
        ["ia", "TROIA", l.contra],
        ["jg", RT.julgadores, T.julgador(1) + ": " + T.placar(p[0], 3) + " · " + T.julgador(2) + ": " + T.placar(p[1], 3)],
        ["est", RT.estado, T.estados[l.estado]]] });
    });
    const E = T.encaminhamento;
    passagens.push({ mod: "TROIA", nome: E.nome, e: [["ia", "TROIA", E.ia], ["hum", U.humano, E.humano]] });
    CE.rastro.forEach((r) => passagens.push({ mod: "CERNE", nome: r.nome, e: [["ia", "CERNE", r.ia]] }));

    const lista = h("ol", { class: "ld-rastro__l" }, passagens.map((p, i) => h("li", null,
      h("span", { class: "ld-rastro__n" }, dois(i + 1)),
      h("div", { class: "ld-rastro__p" },
        h("p", { class: "ld-rastro__nome" }, h("span", null, p.mod), p.nome),
        p.e.map(([tipo, quem, t]) => h("p", { class: "ld-rastro__e", "data-tipo": tipo },
          h("span", { class: "ld-rastro__q" }, quem), txt(h("span", { class: "ld-rastro__t" }), t)))))));
    const arq = D.arquivos.length
      ? h("ul", { class: "ld-rastro__arq" }, D.arquivos.map((a) => h("li", null, h("a", { href: new URL("../../../" + a.href, import.meta.url).href, target: "_blank", rel: "noopener" }, a.rotulo))))
      : null;
    const tit = h("h3", { class: "ld-fase__t", id: "ld-rastro-t", tabindex: "-1" }, RT.caso);
    const voltar = h("button", { type: "button", class: "ld-acao", onclick: () => fechaRastro(true) }, RT.voltar);
    return h("section", { class: "ld-rastro", "aria-labelledby": "ld-rastro-t" },
      h("div", { class: "ld-rastro__cab" },
        h("div", null, h("p", { class: "ld-fase__id" }, RT.titulo), tit,
          h("p", { class: "ld-rastro__sub" }, RT.execucao + " " + D.execucao + " · " + T.contrato + " · " + D.registroData[en ? "en" : "pt"])),
        voltar),
      lista,
      h("div", { class: "ld-rastro__pe" },
        h("p", { class: "ld-rastro__lim" }, RT.limite),
        h("p", { class: "ld-rastro__lim" }, h("b", null, RT.arquivos + ": "), arq ? "" : RT.semArquivos),
        arq));
  }
  function abreRastro(origem) {
    rastroDe = origem || null;
    if (!rastroEl) rastroEl = montaRastro();
    casca.insertBefore(rastroEl, pe);
    casca.classList.add("is-rastro");
    rastroEl.scrollTop = 0;
    rastroEl.querySelector("#ld-rastro-t").focus({ preventScroll: true });
    anuncia(RT.titulo + " · " + RT.caso);
  }
  function fechaRastro(foca) {
    if (!casca.classList.contains("is-rastro")) return;
    casca.classList.remove("is-rastro");
    rastroEl.remove();
    if (foca && rastroDe?.isConnected) rastroDe.focus({ preventScroll: true });
  }

  function desgoverna() {
    if (modo === "fim") return;
    porAuto = false;
    saltado = true;
    mostraPronto(fim);
  }

  /* ---------- controles ---------- */
  function vai(k) {
    k = Math.max(0, Math.min(fim, k));
    window.dispatchEvent(new CustomEvent("arco:demo-analytics",{detail:{kind:"interaction",id:"phase-"+k,mode:"manual",module:"cerne"}}));
    if (modo === "pausado") { mostraPronto(k); return; }
    poeModo("tocando");
    roda(k, true);
  }
  function passoRel(d) {
    if (d > 0) {
      if (modo === "fim") return;
      if (atual >= fim) { mostraPronto(fim); return; }
      vai(atual + 1);
    } else {
      if (modo === "fim") poeModo("tocando");
      vai(atual - 1);
    }
  }
  function pausa(auto) {
    if (modo !== "tocando") return;
    porAuto = !!auto;
    tempo.pausa();
    poeModo("pausado");
  }
  function retoma() {
    if (modo !== "pausado") return;
    porAuto = false;
    poeModo("tocando");
    if (continua) { const c = continua; continua = null; c(); }
    else tempo.retoma();
  }
  function alterna() {
    if (modo === "fim") { window.dispatchEvent(new CustomEvent("arco:demo-analytics",{detail:{kind:"restart",id:"restart",mode:"manual",module:"cerne"}})); poeModo("tocando"); roda(0, true); return; }
    if (modo === "pausado") retoma(); else pausa(false);
  }

  /* teclado, dentro da superfície */
  casca.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const alvo = e.target;
    const campo = alvo.closest("button, a, [tabindex='0']") && alvo !== casca;
    if (e.key === "Escape") { e.preventDefault(); if (casca.classList.contains("is-rastro")) fechaRastro(true); else encerra(); }
    else if ((e.key === " " || e.key === "k") && !campo) { e.preventDefault(); alterna(); }
    else if (e.key === "ArrowRight" && !alvo.closest(".ld-min")) { e.preventDefault(); passoRel(1); }
    else if (e.key === "ArrowLeft" && !alvo.closest(".ld-min")) { e.preventDefault(); passoRel(-1); }
  });

  /* fora de vista, a reprodução espera; de volta, continua (só se a pausa foi automática) */
  let io = null;
  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver(([en]) => {
      if (!en) return;
      if (en.intersectionRatio < .3) pausa(true);
      else if (porAuto) retoma();
    }, { threshold: [0, .3, .6] });
    io.observe(sup);
  }
  const visivel = () => { if (document.hidden) pausa(true); else if (porAuto) retoma(); };
  document.addEventListener("visibilitychange", visivel);
  const reMov = () => { if (modo !== "fim" && atual >= 0) { if (modo === "pausado") mostraPronto(atual); else roda(atual, true); } };
  reduz.addEventListener?.("change", reMov);

  /* começa: depois da expansão e da carga (garantidas pelo acionador) */
  casca.focus({ preventScroll: true });
  const k0 = Math.min(fim, Math.max(0, Number(inicio) || 0));
  poeModo("tocando");
  roda(k0, true);

  return {
    foca: () => casca.focus({ preventScroll: true }),
    destroi() {
      ++ger;
      tempo.aborta();
      io?.disconnect();
      document.removeEventListener("visibilitychange", visivel);
      reduz.removeEventListener?.("change", reMov);
      continua = null;
    }
  };
}
