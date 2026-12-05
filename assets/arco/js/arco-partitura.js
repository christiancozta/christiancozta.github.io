/* ECHO: o playbook a partir do metrônomo. Em repouso, o metrônomo, entre
   "Abrir partitura" e "Abrir montador" (o balanço é de arco-metronomo.js). O
   clique num botão abre um modal em que a folha sai do botão e cresce até a
   tela. Só então o PLAY (play.html?estante) é carregado. As abas trocam a
   vista do PLAY (partitura em folha única, montador em duas folhas, o
   desdobramento dela). Ao fechar, a folha volta ao botão e o PLAY é
   descarregado. */
(() => {
  "use strict";
  const raiz = document.querySelector("[data-hm-partitura]");
  if (!raiz) return;

  const modal = raiz.querySelector(".hm-part-modal");
  if (!modal) return;
  const palco = raiz.querySelector(".hm-part-modal__palco");
  const caixa = raiz.querySelector(".hm-part__caixa");
  const quadro = raiz.querySelector(".hm-part__frame");
  const painel = raiz.querySelector('[role="tabpanel"]');
  const topo = raiz.querySelector(".hm-part__top");
  const abas = [...raiz.querySelectorAll('[role="tab"]')];
  /* acionadores: os botões "Abrir partitura" e "Abrir montador"; cada um
     diz a vista em data-vista */
  const gatilhos = [...raiz.querySelectorAll("[data-hm-part-abre]")];
  const botoes = gatilhos.filter(g => g.tagName === "BUTTON");
  let origem = botoes[0];
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");

  /* A4: o quadro do PLAY, uma folha A4 deitada de 1028 × 727 px, a altura da
     partitura inteira (a largura sai dos compassos). */
  const A4 = { w: 1028, h: 727 };
  const FOLGA = 16;            /* margem da folha aberta */
  const LEGIVEL = 0.72;        /* abaixo desta escala, o quadro fixo fica ilegível */

  let pendente;
  let ligada;
  let modo = "";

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

  /* ---------- enquadramento: a folha, sem a estante ---------- */
  function px(v) { return Math.round(v * 100) / 100 + "px"; }
  function enquadra() {
    if (!modal.open) return;
    const vw = palco.clientWidth, vh = palco.clientHeight;
    const barra = topo.offsetHeight || 44;
    const q = Math.min((vw - 2 * FOLGA) / A4.w, (vh - barra - 2 * FOLGA) / A4.h);
    let zx, zy, zw, zh;
    if (q >= LEGIVEL) {
      /* Quadro: a folha A4 inteira, na maior escala que a tela comporta. */
      modo = "quadro";
      zw = A4.w * q; zh = A4.h * q;
      zx = (vw - zw) / 2;
      zy = barra + FOLGA + (vh - barra - 2 * FOLGA - zh) / 2;
    } else {
      /* Telas estreitas: a folha ocupa a área abaixo da barra e rola numa só
         barra; o texto mantém o corpo. */
      modo = "folha";
      zx = FOLGA / 2; zw = vw - FOLGA;
      zy = barra + FOLGA / 2; zh = vh - barra - FOLGA;
    }
    const s = modal.style;
    s.setProperty("--q", (zw / A4.w).toFixed(5));
    s.setProperty("--cw", px(modo === "quadro" ? zw : vw));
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
    const y = ((hm.getBoundingClientRect().top + origem) % cel + cel) % cel;
    modal.style.setProperty("--ret-modal", px(y));
  }

  /* FLIP: a folha sai do botão que a abriu, da largura dele, e cresce até a
     tela (e volta a ele ao fechar). Só no quadro. */
  function voo(fechando) {
    if (semMovimento.matches || modo !== "quadro" || !caixa.animate) return Promise.resolve();
    const b = (origem || botoes[0]).getBoundingClientRect();
    const c = caixa.getBoundingClientRect();
    if (!b.width || !c.width) return Promise.resolve();
    const s = b.width / c.width;
    const dx = b.left + b.width / 2 - c.width * s / 2 - c.left;
    const dy = b.top + b.height / 2 - c.height * s / 2 - c.top;
    const longe = { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0 };
    const perto = { transform: "none", opacity: 1 };
    const a = caixa.animate(fechando ? [perto, longe] : [longe, perto], {
      duration: 480, easing: "cubic-bezier(.22,1,.36,1)", fill: fechando ? "forwards" : "none"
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

  async function abre(vista = "partitura", el) {
    if (modal.open) return;
    origem = el && el.tagName === "BUTTON" ? el : botoes[0];
    marca(vista);
    pendente = vista === "montador" ? "montador" : undefined;
    alinhaReticula();
    modal.showModal();
    trava(true);
    enquadra();
    modal.dataset.anima = "abre";
    botoes.forEach(b => b.setAttribute("aria-expanded", String(b === origem)));
    if (!quadro.getAttribute("src") || quadro.getAttribute("src") === "about:blank") {
      quadro.removeAttribute("data-pronto");
      ligada = undefined;
      quadro.src = quadro.dataset.src;
    }
    await voo(false);
    delete modal.dataset.anima;
    (abas.find(a => a.dataset.vista === vista) || abas[0]).focus({ preventScroll: true });
  }

  let fechando = false;
  async function fecha() {
    if (!modal.open || fechando) return;
    fechando = true;
    modal.dataset.anima = "fecha";
    await voo(true);
    caixa.getAnimations().forEach(a => a.cancel());
    modal.close();
    delete modal.dataset.anima;
    trava(false);
    quadro.removeAttribute("data-pronto");
    quadro.src = "about:blank";
    ligada = undefined;
    botoes.forEach(b => b.setAttribute("aria-expanded", "false"));
    origem?.focus({ preventScroll: true });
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
  botoes.forEach(b => b.setAttribute("aria-expanded", "false"));
  gatilhos.forEach(g => g.addEventListener("click", () => abre(g.dataset.vista || "partitura", g)));
  raiz.querySelector("[data-hm-part-fecha]").addEventListener("click", fecha);
  addEventListener("resize", enquadra, { passive: true });
  quadro.addEventListener("load", () => {
    if (embutido()) quadro.dataset.pronto = "";
    liga();
  });
})();
