/* As abas do ARCO acompanham o roteamento do PLAY incorporado. No celular,
   só o ARCO rola. O quadro adota a altura útil quando há um leitor aberto. */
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

  function marca(vista) {
    abas.forEach(aba => {
      const ativa = aba.dataset.vista === vista;
      aba.setAttribute("aria-selected", String(ativa));
      aba.tabIndex = ativa ? 0 : -1;
      if (ativa) painel.setAttribute("aria-labelledby", aba.id);
    });
  }

  function sobe() {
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

  desktop.addEventListener("change", agenda);
  addEventListener("resize", agenda, { passive: true });
  quadro.addEventListener("load", liga);
  if (quadro.contentDocument?.readyState === "complete") liga();
})();
