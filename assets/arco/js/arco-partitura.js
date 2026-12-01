/* Em repouso, a estante é só imagem. O clique abre o modal (<dialog>), amplia
   a estante até caber na tela e só então carrega o PLAY. As abas do modal
   acompanham o roteamento do PLAY incorporado. Ao fechar, o PLAY é descarregado. */
(() => {
  "use strict";
  const raiz = document.querySelector("[data-hm-partitura]");
  if (!raiz) return;

  const quadro = raiz.querySelector(".hm-part__frame");
  const painel = raiz.querySelector('[role="tabpanel"]');
  const topo = raiz.querySelector(".hm-part__top");
  const abas = [...raiz.querySelectorAll('[role="tab"]')];
  const desktop = matchMedia("(min-width: 960px)");
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");
  let pendente;
  let observadores = [];
  let ligada;
  let raf = 0;
  const modal = raiz.querySelector(".hm-part-modal");
  const palco = raiz.querySelector(".hm-part-modal__palco");
  const gatilho = raiz.querySelector("[data-hm-part-abre]");
  const miniatura = raiz.querySelector(".hm-part__miniatura");
  const BASE_W = 880, BASE_H = 880 / 1.414, MARGEM = 24;

  function marca(vista) {
    abas.forEach(aba => {
      const ativa = aba.dataset.vista === vista;
      aba.setAttribute("aria-selected", String(ativa));
      aba.tabIndex = ativa ? 0 : -1;
      if (ativa) painel.setAttribute("aria-labelledby", aba.id);
    });
  }

  function sobe() {
    if (modal?.open) return;
    const nav = document.querySelector(".rail").getBoundingClientRect().height;
    const y = painel.getBoundingClientRect().top - topo.offsetHeight - nav;
    if (Math.abs(y) > 4) window.scrollBy({ top: y, behavior: semMovimento.matches ? "instant" : "smooth" });
  }

  function mostra(vista) {
    marca(vista);
    const doc = quadro.contentDocument;
    if (!doc?.documentElement.classList.contains("echo-embutido")) {
      pendente = vista;
      return;
    }
    const janela = quadro.contentWindow;
    const montador = doc.body.classList.contains("com-camada");
    if (vista === "montador" && !montador) janela.location.hash = "templates";
    if (vista === "partitura" && montador) janela.location.hash = "";
  }

  abas.forEach((aba, i) => {
    aba.addEventListener("click", () => { mostra(aba.dataset.vista); sobe(); });
    aba.addEventListener("keydown", e => {
      const destinos = { ArrowRight: 1 - i, ArrowLeft: 1 - i, Home: 0, End: 1 };
      const destino = destinos[e.key];
      if (destino === undefined) return;
      e.preventDefault();
      abas[destino].focus();
      mostra(abas[destino].dataset.vista);
    });
  });
  raiz.addEventListener("keydown", e => {
    if (e.key !== "Escape" || abas[0].getAttribute("aria-selected") === "true") return;
    e.preventDefault();
    mostra("partitura");
    abas[0].focus({ preventScroll: true });
    sobe();
  });

  function mede() {
    raf = 0;
    const doc = quadro.contentDocument;
    if (!doc?.documentElement.classList.contains("echo-embutido")) return;
    const antes = quadro.offsetHeight;
    const camada = doc.documentElement.matches(".com-parte, .com-leitor") || !doc.querySelector(".overlay").hidden;
    doc.documentElement.classList.toggle("echo-dupla", desktop.matches);
    quadro.style.height = desktop.matches || camada ? "" : Math.ceil(doc.body.offsetHeight) + "px";
    if (!desktop.matches && camada && antes !== quadro.offsetHeight) sobe();
    if (antes !== quadro.offsetHeight) raiz.dispatchEvent(new CustomEvent("arco:medida", { bubbles: true }));
  }
  function agenda() {
    if (!raf) raf = requestAnimationFrame(mede);
  }

  function liga() {
    const doc = quadro.contentDocument;
    if (!doc?.documentElement.classList.contains("echo-embutido") || doc === ligada) return;
    ligada = doc;
    observadores.forEach(observador => observador.disconnect());
    const tamanho = new ResizeObserver(agenda);
    tamanho.observe(doc.body);
    const camadas = new MutationObserver(agenda);
    camadas.observe(doc.documentElement, { attributes: true, attributeFilter: ["class"] });
    camadas.observe(doc.querySelector(".overlay"), { attributes: true, attributeFilter: ["hidden"] });
    observadores = [tamanho, camadas];

    quadro.contentWindow.addEventListener("play:estante", () => {
      marca(doc.body.classList.contains("com-camada") ? "montador" : "partitura");
      mede();
      sobe();
    });
    mede();
    if (pendente) {
      mostra(pendente);
      pendente = undefined;
    } else {
      marca(doc.body.classList.contains("com-camada") ? "montador" : "partitura");
    }
  }

  /* ---------- modal ---------- */
  function enquadra() {
    if (!modal?.open) return;
    if (!desktop.matches) {
      palco.style.cssText = "";
      modal.style.removeProperty("--k");
      return;
    }
    const abas = topo.offsetHeight || 44;
    const k = Math.min((innerWidth - 2 * MARGEM) / BASE_W, (innerHeight - abas - 2 * MARGEM) / BASE_H);
    modal.style.setProperty("--k", k.toFixed(4));
    const w = BASE_W * k, h = BASE_H * k + abas;
    palco.style.left = Math.round((innerWidth - w) / 2) + "px";
    palco.style.top = Math.round((innerHeight - h) / 2) + "px";
  }
  /* FLIP: do retângulo da miniatura ao do quadro (só na área da gravura) */
  function voo(fechando) {
    if (semMovimento.matches || !desktop.matches || !palco.animate) return Promise.resolve();
    const de = miniatura.getBoundingClientRect();
    const caixa = palco.querySelector(".hm-part__caixa").getBoundingClientRect();
    const p = palco.getBoundingClientRect();
    const s = de.width / caixa.width;
    const dx = de.left - (p.left + (caixa.left - p.left) * s);
    const dy = de.top - (p.top + (caixa.top - p.top) * s);
    const longe = { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: .6 };
    const perto = { transform: "none", opacity: 1 };
    const a = palco.animate(fechando ? [perto, longe] : [longe, perto], { duration: 450, easing: "cubic-bezier(.22,1,.36,1)", fill: fechando ? "forwards" : "none" });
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
    if (!modal || modal.open) return;
    marca("partitura");
    pendente = undefined;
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
    if (!modal?.open || fechando) return;
    fechando = true;
    modal.dataset.anima = "fecha";
    await voo(true);
    palco.getAnimations().forEach(a => a.cancel());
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
  if (modal) {
    gatilho.setAttribute("aria-expanded", "false");
    gatilho.addEventListener("click", abre);
    raiz.querySelector("[data-hm-part-fecha]").addEventListener("click", fecha);
    modal.addEventListener("cancel", e => { e.preventDefault(); fecha(); });
    modal.addEventListener("click", e => { if (e.target === modal) fecha(); });
    addEventListener("resize", enquadra, { passive: true });
    desktop.addEventListener("change", enquadra);
    quadro.addEventListener("load", () => {
      if (quadro.contentDocument?.documentElement.classList.contains("echo-embutido")) quadro.dataset.pronto = "";
    });
  }

  desktop.addEventListener("change", agenda);
  addEventListener("resize", agenda, { passive: true });
  quadro.addEventListener("load", liga);
  if (quadro.contentDocument?.readyState === "complete") liga();
})();
