/* ECHO: o metrônomo. A haste bate a 60 por minuto, o andamento que o próprio
   peso marca na escala (LX): uma batida por segundo, de uma ponta à outra,
   com a desaceleração do pêndulo nas pontas. A amplitude é a inclinação da
   gravura (16,16°).
   Sob o cursor ou o foco do teclado, "Abrir partitura" chama a haste para a
   esquerda e "Abrir montador", para a direita; ela espera ali e, ao sair,
   volta a bater a partir do ponto em que está.
   O clique no metrônomo o pausa e o retoma (aria-pressed); pausada, a haste
   repousa inclinada para a partitura. Fora da tela, com o modal aberto ou com
   a aba oculta, o balanço não corre. Sem movimento (prefers-reduced-motion),
   a haste fica em repouso e só aponta, sem transição. */
(() => {
  "use strict";
  const raiz = document.querySelector("[data-hm-metro]");
  if (!raiz) return;
  const haste = raiz.querySelector("[data-hm-metro-haste]");
  const inst = raiz.querySelector("[data-hm-metro-pausa]");
  if (!haste || !inst) return;
  const modal = document.getElementById("echo-modal");
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");

  const A = 16.16;            // amplitude, em graus
  const OMEGA = Math.PI;      // rad/s: meia oscilação por segundo, 60 batidas por minuto
  const TAU = 0.16;           // s: a constante com que a haste busca o botão
  const REPOUSO = -A;

  let fase = -Math.PI / 2;    // parte da ponta esquerda
  let angulo = REPOUSO;
  let alvo = null;            // -1 (partitura), 1 (montador) ou null
  let pausado = false;
  let visivel = false;
  let pedido = 0;
  let antes = 0;

  function pinta() {
    haste.style.transform = `rotate(${angulo.toFixed(2)}deg)`;
  }

  function corre() {
    return visivel && !document.hidden && !(modal && modal.open);
  }

  function agenda() {
    if (pedido || !corre()) return;
    antes = 0;
    pedido = requestAnimationFrame(passo);
  }

  function passo(t) {
    pedido = 0;
    if (!corre()) return;
    const dt = antes ? Math.min((t - antes) / 1000, 0.05) : 0;
    antes = t;
    const quieto = pausado || semMovimento.matches;

    if (alvo === null && !quieto) {
      fase += OMEGA * dt;
      angulo = A * Math.sin(fase);
      pinta();
      pedido = requestAnimationFrame(passo);
      return;
    }

    const destino = alvo !== null ? alvo * A : REPOUSO;
    angulo = semMovimento.matches
      ? destino
      : angulo + (destino - angulo) * (1 - Math.exp(-dt / TAU));
    if (Math.abs(destino - angulo) < 0.02) angulo = destino;
    /* a fase acompanha o ponto, para que o balanço recomece dali, afastando-se
       do lado em que esperou */
    const r = Math.max(-1, Math.min(1, angulo / A));
    fase = angulo > 0 ? Math.PI - Math.asin(r) : Math.asin(r);
    pinta();
    if (angulo !== destino || (alvo === null && !quieto)) pedido = requestAnimationFrame(passo);
  }

  raiz.querySelectorAll("[data-lado]").forEach(botao => {
    const lado = Number(botao.dataset.lado);
    const chama = () => { alvo = lado; agenda(); };
    const solta = () => {
      if (alvo !== lado || botao.matches(":hover") || botao.matches(":focus-visible")) return;
      alvo = null;
      agenda();
    };
    botao.addEventListener("pointerenter", chama);
    botao.addEventListener("pointerleave", () => requestAnimationFrame(solta));
    botao.addEventListener("focus", () => { if (botao.matches(":focus-visible")) chama(); });
    botao.addEventListener("blur", () => requestAnimationFrame(solta));
  });

  inst.addEventListener("click", () => {
    pausado = !pausado;
    inst.setAttribute("aria-pressed", String(pausado));
    agenda();
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entradas => {
      visivel = entradas.some(e => e.isIntersecting);
      agenda();
    }, { rootMargin: "80px 0px" }).observe(raiz);
  } else {
    visivel = true;
  }
  document.addEventListener("visibilitychange", agenda);
  modal?.addEventListener("close", agenda);
  semMovimento.addEventListener?.("change", agenda);

  pinta();
  agenda();
})();
