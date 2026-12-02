/* ECHO na estante ornamental. Em repouso, a estante é só imagem. O clique abre
   o modal (<dialog>), enquadra a estante pela altura útil da tela e só então
   carrega o PLAY (play.html?estante). A estante fica parada: as abas trocam a
   vista do PLAY (partitura em folha única, montador em duas folhas), que se
   desdobra dentro da área útil. Ao fechar, o PLAY é descarregado. */
(() => {
  "use strict";
  const raiz = document.querySelector("[data-hm-partitura]");
  if (!raiz) return;

  const modal = raiz.querySelector(".hm-part-modal");
  if (!modal) return;
  const palco = raiz.querySelector(".hm-part-modal__palco");
  const cena = raiz.querySelector(".hm-part__cena");
  const quadro = raiz.querySelector(".hm-part__frame");
  const painel = raiz.querySelector('[role="tabpanel"]');
  const topo = raiz.querySelector(".hm-part__top");
  const abas = [...raiz.querySelectorAll('[role="tab"]')];
  const gatilho = raiz.querySelector("[data-hm-part-abre]");
  const miniatura = raiz.querySelector(".hm-part__miniatura");
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");

  /* Geometria da gravura (estante.webp, 1045 × 1186). ALTO: topo dos remates;
     BASE: fundo da prateleira (o pedestal segue abaixo, fora da conta).
     ZONA: a área útil das folhas, apoiada na prateleira, em proporção A4
     deitada; no quadro fixo, recebe o quadro do PLAY (A4, 1123 × 794)
     reduzido ou ampliado por --q.
     POSTES: as faces internas das colunas laterais. */
  const EST = { w: 1045, h: 1186, alto: 7, base: 707 };
  const ZONA = { x: 119, y: 78, w: 810, h: 572 };
  const A4 = { w: 1123, h: 794 };
  const POSTES = { e: 82, d: 966 };
  const FOLGA = 12;            /* margem acima e abaixo da estante, no quadro */
  const LEGIVEL = 0.72;        /* abaixo desta escala, o quadro fixo fica ilegível */

  let pendente;
  let observadores = [];
  let ligada;
  let modo = "";

  function marca(vista) {
    abas.forEach(aba => {
      const ativa = aba.dataset.vista === vista;
      aba.setAttribute("aria-selected", String(ativa));
      aba.tabIndex = ativa ? 0 : -1;
      if (ativa) painel.setAttribute("aria-labelledby", aba.id);
    });
  }

  function embutido() {
    const doc = quadro.contentDocument;
    return doc?.documentElement.classList.contains("echo-embutido") ? doc : null;
  }

  function mostra(vista) {
    marca(vista);
    const doc = embutido();
    if (!doc) { pendente = vista; return; }
    const janela = quadro.contentWindow;
    const montador = doc.body.classList.contains("com-camada");
    if (vista === "montador" && !montador) janela.location.hash = "templates";
    if (vista === "partitura" && montador) janela.location.hash = "";
  }

  abas.forEach((aba, i) => {
    aba.addEventListener("click", () => mostra(aba.dataset.vista));
    aba.addEventListener("keydown", e => {
      const destinos = { ArrowRight: 1 - i, ArrowLeft: 1 - i, Home: 0, End: 1 };
      const destino = destinos[e.key];
      if (destino === undefined) return;
      e.preventDefault();
      abas[destino].focus();
      mostra(abas[destino].dataset.vista);
    });
  });

  /* O modo do PLAY acompanha o enquadramento: quadro fixo ou folha que rola. */
  function ajustaDoc() {
    const doc = embutido();
    if (doc) doc.documentElement.classList.toggle("echo-quadro", modo === "quadro");
  }

  function liga() {
    const doc = embutido();
    if (!doc || doc === ligada) return;
    ligada = doc;
    observadores.forEach(o => o.disconnect());
    observadores = [];
    ajustaDoc();
    quadro.contentWindow.addEventListener("play:estante", () => {
      marca(doc.body.classList.contains("com-camada") ? "montador" : "partitura");
    });
    if (pendente) {
      mostra(pendente);
      pendente = undefined;
    } else {
      marca(doc.body.classList.contains("com-camada") ? "montador" : "partitura");
    }
  }

  /* ---------- enquadramento ---------- */
  function px(v) { return Math.round(v * 100) / 100 + "px"; }
  function enquadra() {
    if (!modal.open) return;
    const vw = palco.clientWidth, vh = palco.clientHeight;
    const barra = topo.offsetHeight || 44;
    const util = vh - barra - 2 * FOLGA;
    const kq = Math.min(util / (EST.base - EST.alto), (vw - 2 * FOLGA) / EST.w);
    let k, cx, cy, zx, zy, zw, zh;
    if (kq >= LEGIVEL) {
      /* Quadro: a estante, sem o pedestal, ocupa a altura útil; as folhas
         têm a escala da gravura. */
      modo = "quadro";
      k = kq;
      cx = (vw - EST.w * k) / 2;
      cy = barra + FOLGA + (util - (EST.base - EST.alto) * k) / 2 - EST.alto * k;
      zx = ZONA.x * k; zy = ZONA.y * k; zw = ZONA.w * k; zh = ZONA.h * k;
    } else {
      /* Telas estreitas: a estante ocupa a largura, com a prateleira junto ao
         pé da tela; a folha sobe até a barra e o texto mantém o corpo. */
      modo = "folha";
      k = vw / EST.w;
      cx = 0;
      cy = vh - FOLGA * 2 - EST.base * k;
      zx = POSTES.e * k; zw = (POSTES.d - POSTES.e) * k;
      zy = barra + FOLGA - cy;
      zh = (ZONA.y + ZONA.h) * k - zy;
    }
    const s = modal.style;
    s.setProperty("--k", k.toFixed(5));
    s.setProperty("--q", (zw / A4.w).toFixed(5));
    s.setProperty("--cx", px(cx));
    s.setProperty("--cy", px(cy));
    s.setProperty("--cw", px(EST.w * k));
    s.setProperty("--zx", px(zx));
    s.setProperty("--zy", px(zy));
    s.setProperty("--zw", px(zw));
    s.setProperty("--zh", px(zh));
    modal.dataset.modo = modo;
    ajustaDoc();
  }

  /* A retícula do palco continua a da página: mesma origem, já rolada. */
  function alinhaReticula() {
    const hm = modal.closest(".hm") || document.querySelector(".hm");
    if (!hm) return;
    const est = getComputedStyle(hm);
    const cel = parseFloat(est.backgroundSize.split(" ")[1]) || 0;
    if (!cel) return;
    const origem = parseFloat(est.backgroundPositionY) || 0;
    const topoHm = hm.getBoundingClientRect().top;
    const y = ((topoHm + origem) % cel + cel) % cel;
    modal.style.setProperty("--ret-modal", px(y));
  }

  /* FLIP: do retângulo da miniatura ao da cena (no quadro, a miniatura é a
     mesma composição, recortada abaixo da base). */
  function voo(fechando) {
    if (semMovimento.matches || modo !== "quadro" || !cena.animate) return Promise.resolve();
    const de = miniatura.getBoundingClientRect();
    const para = cena.getBoundingClientRect();
    if (!de.width || !para.width) return Promise.resolve();
    const s = de.width / para.width;
    const base = getComputedStyle(cena).transform;
    const longe = { transform: `translate(${de.left}px, ${de.top}px) scale(${s})` };
    const perto = { transform: base === "none" ? "none" : base };
    const a = cena.animate(fechando ? [perto, longe] : [longe, perto], {
      duration: 450, easing: "cubic-bezier(.22,1,.36,1)", fill: fechando ? "forwards" : "none"
    });
    return a.finished.catch(() => {});
  }

  let travaPad = "";
  function trava(sim) {
    const html = document.documentElement;
    if (sim) {
      const barra = innerWidth - html.clientWidth;
      travaPad = html.style.paddingRight;
      html.style.overflow = "hidden";
      if (barra > 0) html.style.paddingRight = barra + "px";
    } else {
      html.style.overflow = "";
      html.style.paddingRight = travaPad;
    }
  }

  async function abre() {
    if (modal.open) return;
    marca("partitura");
    pendente = undefined;
    alinhaReticula();
    modal.showModal();
    trava(true);
    enquadra();
    modal.dataset.anima = "abre";
    gatilho.setAttribute("aria-expanded", "true");
    await voo(false);
    delete modal.dataset.anima;
    if (!quadro.getAttribute("src") || quadro.getAttribute("src") === "about:blank") {
      quadro.removeAttribute("data-pronto");
      quadro.src = quadro.dataset.src;
    }
    abas[0].focus({ preventScroll: true });
  }

  let fechando = false;
  async function fecha() {
    if (!modal.open || fechando) return;
    fechando = true;
    modal.dataset.anima = "fecha";
    await voo(true);
    cena.getAnimations().forEach(a => a.cancel());
    modal.close();
    delete modal.dataset.anima;
    trava(false);
    quadro.removeAttribute("data-pronto");
    quadro.src = "about:blank";
    ligada = undefined;
    observadores.forEach(o => o.disconnect());
    observadores = [];
    gatilho.setAttribute("aria-expanded", "false");
    gatilho.focus({ preventScroll: true });
    fechando = false;
  }

  /* Esc: no montador, volta à partitura; na partitura, fecha o modal. */
  modal.addEventListener("cancel", e => {
    e.preventDefault();
    if (abas[1].getAttribute("aria-selected") === "true") {
      mostra("partitura");
      abas[0].focus({ preventScroll: true });
      return;
    }
    fecha();
  });
  gatilho.setAttribute("aria-expanded", "false");
  gatilho.addEventListener("click", abre);
  raiz.querySelector("[data-hm-part-fecha]").addEventListener("click", fecha);
  addEventListener("resize", enquadra, { passive: true });
  quadro.addEventListener("load", () => {
    if (embutido()) quadro.dataset.pronto = "";
    liga();
  });
  if (quadro.contentDocument?.readyState === "complete") liga();
})();
