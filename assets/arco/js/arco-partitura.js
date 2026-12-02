/* ECHO na estante ornamental.
   Na página (telas onde o quadro A4 fica legível): a estante ocupa a altura útil
   da tela, do menu ao pé, e o PLAY (play.html?estante) já está nela, pronto para
   uso. A folha só rola depois de tocada; até lá, a roda e o toque rolam a página
   (echo-retida), sem rolagem concorrente.
   Em telas estreitas: a estante fica em repouso, como imagem, e o clique abre o
   mesmo palco num modal de tela cheia.
   Nos dois casos a estante fica parada: as abas trocam a vista do PLAY (partitura
   em folha única, montador em duas folhas), que se desdobra na área útil. */
(() => {
  "use strict";
  const raiz = document.querySelector("[data-hm-partitura]");
  if (!raiz) return;

  const palcoEl = raiz.querySelector(".hm-part-modal");
  if (!palcoEl) return;
  const palco = raiz.querySelector(".hm-part-modal__palco");
  const cena = raiz.querySelector(".hm-part__cena");
  const caixa = raiz.querySelector(".hm-part__caixa");
  const quadro = raiz.querySelector(".hm-part__frame");
  const painel = raiz.querySelector('[role="tabpanel"]');
  const topo = raiz.querySelector(".hm-part__top");
  const abas = [...raiz.querySelectorAll('[role="tab"]')];
  const gatilho = raiz.querySelector("[data-hm-part-abre]");
  const miniatura = raiz.querySelector(".hm-part__miniatura");
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");

  /* Geometria da gravura (estante.webp, 1045 × 1186). ALTO: topo dos remates;
     BASE: fundo da prateleira (o pedestal segue abaixo, fora da conta).
     A4: o quadro do PLAY, uma folha A4 deitada de 1028 × 727 px, a altura
     da partitura inteira na estante (a largura sai dos compassos).
     ZONA: onde a folha pousa, centrada na estante e apoiada na prateleira
     (y = 650), na escala em que 1123 px do quadro valem 810 da gravura;
     --q a reduz ou amplia junto com a gravura.
     POSTES: as faces internas das colunas laterais. */
  const EST = { w: 1045, h: 1186, alto: 7, base: 707 };
  const A4 = { w: 1028, h: 727 };
  const PX = 810 / 1123;
  const ZONA = { w: A4.w * PX, h: A4.h * PX, x: 524 - A4.w * PX / 2, y: 650 - A4.h * PX };
  const POSTES = { e: 82, d: 966 };
  const FOLGA = 12;            /* margem acima e abaixo da estante, no quadro */
  const LEGIVEL = 0.72;        /* abaixo desta escala, o quadro fixo fica ilegível */

  let lugar = "";              /* "pagina" ou "modal"; vazio: em repouso */
  let modo = "";               /* "quadro" ou "folha" */
  let pendente;
  let ligada;
  let ativa = false;

  const railH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--rail-h")) || 0;

  function marca(vista) {
    abas.forEach(aba => {
      const sim = aba.dataset.vista === vista;
      aba.setAttribute("aria-selected", String(sim));
      aba.tabIndex = sim ? 0 : -1;
      if (sim) painel.setAttribute("aria-labelledby", aba.id);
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

  /* Na página, alinha a estante logo abaixo do menu. */
  function sobe() {
    if (lugar !== "pagina") return;
    const y = palcoEl.getBoundingClientRect().top - railH();
    if (Math.abs(y) > 4) window.scrollBy({ top: y, behavior: semMovimento.matches ? "instant" : "smooth" });
  }

  abas.forEach((aba, i) => {
    aba.addEventListener("click", () => { mostra(aba.dataset.vista); ativaFolha(true); sobe(); });
    aba.addEventListener("keydown", e => {
      const destinos = { ArrowRight: 1 - i, ArrowLeft: 1 - i, Home: 0, End: 1 };
      const destino = destinos[e.key];
      if (destino === undefined) return;
      e.preventDefault();
      abas[destino].focus();
      mostra(abas[destino].dataset.vista);
    });
  });

  /* ---------- folha retida ou ativa ---------- */
  function ajustaDoc() {
    const doc = embutido();
    if (!doc) return;
    doc.documentElement.classList.toggle("echo-quadro", modo === "quadro");
    doc.documentElement.classList.toggle("echo-retida", lugar === "pagina" && !ativa);
  }
  function ativaFolha(sim) {
    sim = sim || lugar !== "pagina";
    if (ativa === sim) return;
    ativa = sim;
    palcoEl.toggleAttribute("data-ativa", sim && lugar === "pagina");
    ajustaDoc();
  }

  function liga() {
    const doc = embutido();
    if (!doc || doc === ligada) return;
    ligada = doc;
    ajustaDoc();
    quadro.contentWindow.addEventListener("play:estante", () => {
      marca(doc.body.classList.contains("com-camada") ? "montador" : "partitura");
    });
    /* tocar a folha (ou chegar a ela pelo teclado) a libera para rolar;
       sair dela com o ponteiro devolve a roda à página */
    doc.addEventListener("pointerdown", () => ativaFolha(true), true);
    doc.addEventListener("focusin", () => ativaFolha(true));
    doc.documentElement.addEventListener("mouseleave", () => { if (lugar === "pagina") ativaFolha(false); });
    if (pendente) {
      mostra(pendente);
      pendente = undefined;
    } else {
      marca(doc.body.classList.contains("com-camada") ? "montador" : "partitura");
    }
  }
  /* o foco que volta à página devolve a roda à página */
  document.addEventListener("focusin", e => {
    if (lugar === "pagina" && e.target !== quadro) ativaFolha(false);
  });
  caixa.addEventListener("pointerleave", () => { if (lugar === "pagina") ativaFolha(false); });

  function carrega() {
    if (!quadro.getAttribute("src") || quadro.getAttribute("src") === "about:blank") {
      quadro.removeAttribute("data-pronto");
      ligada = undefined;
      quadro.src = quadro.dataset.src;
    }
  }
  function descarrega() {
    quadro.removeAttribute("data-pronto");
    quadro.src = "about:blank";
    ligada = undefined;
  }

  /* ---------- enquadramento ---------- */
  function px(v) { return Math.round(v * 100) / 100 + "px"; }
  function escalaQuadro(vw, vh) {
    const barra = topo.offsetHeight || 44;
    return Math.min((vh - barra - 2 * FOLGA) / (EST.base - EST.alto), (vw - 2 * FOLGA) / EST.w);
  }
  function enquadra() {
    if (!lugar) return;
    const vw = palco.clientWidth, vh = palco.clientHeight;
    if (!vw || !vh) return;
    const barra = topo.offsetHeight || 44;
    const util = vh - barra - 2 * FOLGA;
    const kq = escalaQuadro(vw, vh);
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
    const s = palcoEl.style;
    s.setProperty("--k", k.toFixed(5));
    s.setProperty("--q", (zw / A4.w).toFixed(5));
    s.setProperty("--cx", px(cx));
    s.setProperty("--cy", px(cy));
    s.setProperty("--cw", px(EST.w * k));
    s.setProperty("--zx", px(zx));
    s.setProperty("--zy", px(zy));
    s.setProperty("--zw", px(zw));
    s.setProperty("--zh", px(zh));
    palcoEl.dataset.modo = modo;
    ajustaDoc();
  }

  /* Na página, cabe o quadro legível na altura útil (do menu ao pé da tela)? */
  function cabeNaPagina() {
    const vw = document.documentElement.clientWidth;
    const vh = innerHeight - railH();
    return escalaQuadro(vw, vh) >= LEGIVEL;
  }

  /* ---------- na página ---------- */
  let observador;
  function poeNaPagina() {
    if (lugar === "modal") return;
    const h = Math.round(innerHeight - railH());
    const mudou = lugar !== "pagina" || palcoEl.style.getPropertyValue("--palco-h") !== h + "px";
    if (lugar !== "pagina") {
      lugar = "pagina";
      ativa = false;
      raiz.dataset.lugar = "pagina";
      palcoEl.dataset.lugar = "pagina";
      palcoEl.setAttribute("role", "region");
      palcoEl.setAttribute("aria-label", "ECHO: playbook da metodologia");
      palcoEl.removeAttribute("aria-labelledby");
      if (!palcoEl.open) {
        /* show() leva o foco à primeira aba; na página, o foco e a rolagem ficam onde estavam */
        const antes = document.activeElement, x = scrollX, y = scrollY;
        palcoEl.show();
        if (antes && antes !== document.body && antes.focus) antes.focus({ preventScroll: true });
        else if (palcoEl.contains(document.activeElement)) document.activeElement.blur();
        if (scrollX !== x || scrollY !== y) scrollTo(x, y);
      }
      marca("partitura");
      /* o PLAY desce quando a estante se aproxima da tela */
      observador = new IntersectionObserver(es => {
        if (es.some(e => e.isIntersecting)) { carrega(); observador.disconnect(); }
      }, { rootMargin: "800px 0px" });
      observador.observe(palcoEl);
    }
    palcoEl.style.setProperty("--palco-h", h + "px");
    enquadra();
    if (mudou) raiz.dispatchEvent(new CustomEvent("arco:medida", { bubbles: true }));
  }
  function tiraDaPagina() {
    if (lugar !== "pagina") return;
    observador?.disconnect();
    palcoEl.close();
    descarrega();
    lugar = "";
    delete raiz.dataset.lugar;
    delete palcoEl.dataset.lugar;
    palcoEl.removeAttribute("data-ativa");
    palcoEl.removeAttribute("role");
    palcoEl.removeAttribute("aria-label");
    palcoEl.setAttribute("aria-labelledby", "echo-tab-partitura");
    raiz.dispatchEvent(new CustomEvent("arco:medida", { bubbles: true }));
  }

  /* ---------- modal (telas estreitas) ---------- */
  /* A retícula do palco continua a da página: mesma origem, já rolada. */
  function alinhaReticula() {
    const hm = palcoEl.closest(".hm") || document.querySelector(".hm");
    if (!hm) return;
    const est = getComputedStyle(hm);
    const cel = parseFloat(est.backgroundSize.split(" ")[1]) || 0;
    if (!cel) return;
    const origem = parseFloat(est.backgroundPositionY) || 0;
    const y = ((hm.getBoundingClientRect().top + origem) % cel + cel) % cel;
    palcoEl.style.setProperty("--ret-modal", px(y));
  }

  /* FLIP: do retângulo da miniatura ao da cena (só no quadro). */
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
    if (lugar) return;
    lugar = "modal";
    ativa = true;
    palcoEl.dataset.lugar = "modal";
    marca("partitura");
    pendente = undefined;
    alinhaReticula();
    palcoEl.showModal();
    trava(true);
    enquadra();
    palcoEl.dataset.anima = "abre";
    gatilho.setAttribute("aria-expanded", "true");
    await voo(false);
    delete palcoEl.dataset.anima;
    carrega();
    abas[0].focus({ preventScroll: true });
  }

  let fechando = false;
  async function fecha() {
    if (lugar !== "modal" || fechando) return;
    fechando = true;
    palcoEl.dataset.anima = "fecha";
    await voo(true);
    cena.getAnimations().forEach(a => a.cancel());
    palcoEl.close();
    delete palcoEl.dataset.anima;
    delete palcoEl.dataset.lugar;
    trava(false);
    descarrega();
    lugar = "";
    gatilho.setAttribute("aria-expanded", "false");
    gatilho.focus({ preventScroll: true });
    fechando = false;
    situa();
  }

  /* Esc: no montador, volta à partitura; na partitura, fecha o modal. */
  palcoEl.addEventListener("cancel", e => {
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

  /* ---------- onde a estante fica ---------- */
  function situa() {
    if (lugar === "modal") { enquadra(); return; }
    if (cabeNaPagina()) poeNaPagina();
    else tiraDaPagina();
  }
  let raf = 0;
  addEventListener("resize", () => {
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; situa(); });
  }, { passive: true });
  quadro.addEventListener("load", () => {
    if (embutido()) quadro.dataset.pronto = "";
    liga();
  });
  /* --rail-h é medido pelo arco-shell.js; a primeira situação espera o layout */
  if (document.readyState === "complete") situa();
  else addEventListener("load", situa, { once: true });
  requestAnimationFrame(situa);
})();
