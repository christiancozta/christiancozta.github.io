/* Apresentação das superfícies entre os painéis e na retícula do ARCO. */
import { embed } from "../../shared/js/demo-frame.js?v=20261217-seletor";
import { PADRAO, previaLentes } from "../../cerne/js/cerne-casos.js?v=20261217-linha6";
import { preparaLentes, fechaGaveta, abreGaveta } from "../../cerne/js/cerne-lentes.js?v=20261221-gavetinhas";

const SUP = {
  jornada: { raiz: document.querySelector("[data-ld]"), gatilho: document.querySelector("[data-ld-gatilho]") },
  cerne: { raiz: document.querySelector("[data-ld-cerne]"), gatilho: document.querySelector("[data-cl-menu] .cl-gav__faixa") }
};

if (SUP.jornada.raiz && SUP.jornada.gatilho) {
  const EN = document.documentElement.lang === "en";
  const TXT = EN
    ? { carregando: "Loading the demonstration", falha: "The demonstration could not be loaded.", jornada: "Legal Engineering demonstration", cerne: "CERNE round", fecha: "Close" }
    : { carregando: "Carregando a demonstração", falha: "Não foi possível carregar a demonstração.", jornada: "Demonstração de Legal Engineering", cerne: "Rodada do CERNE", fecha: "Encerrar" };
  const reduz = matchMedia("(prefers-reduced-motion: reduce)");
  const home = SUP.jornada.raiz.closest(".hm");
  const relogio = SUP.jornada.gatilho.querySelector(".ld-relogio");
  const EASE = "cubic-bezier(.65,0,.35,1)";
  const railH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--rail-h")) || 0;
  const cell = () => home.getBoundingClientRect().width / 8 || 1;
  const painel = (sessao) => sessao.tipo === "cerne" ? sessao.raiz.closest(".hm-panel") : null;
  const solta = (sessao) => { const p = painel(sessao); if (p) p.style.gridTemplateRows = ""; };
  const mede = (sessao) => {
    if (painel(sessao)) sessao.raiz.dispatchEvent(new CustomEvent("arco:medida", { bubbles: true }));
  };
  const altura = ({ tipo, quadro }) => tipo === "cerne" ? quadro.offsetHeight : Math.ceil((quadro.offsetHeight - .5) / cell()) * cell();
  const rola = (y) => scrollTo({ top: Math.max(0, y), behavior: reduz.matches ? "instant" : "smooth" });
  const enquadra = ({ raiz }) => rola(raiz.getBoundingClientRect().top + scrollY - railH());
  let atual;

  function ajusta(sessao) {
    sessao.link?.send("layout", [innerWidth, innerHeight, cell()]);
    if (sessao.estado !== "aberta") return;
    sessao.raiz.style.paddingBottom = Math.max(0, altura(sessao) - sessao.quadro.offsetHeight) + "px";
    mede(sessao);
  }

  addEventListener("resize", () => requestAnimationFrame(() => { if (atual) ajusta(atual); }), { passive: true });

  async function movimento(raiz, de, para, duracao) {
    const anim = raiz.animate([{ height: de + "px" }, { height: para + "px" }],
      { duration: duracao, easing: EASE, fill: "forwards" });
    await anim.finished.catch(() => {});
    return anim;
  }

  const limpaTempos = (sessao) => [sessao.lento, sessao.limite, sessao.carregou].forEach(clearTimeout);

  /* o × de uma superfície que demora ou falha */
  function saida(sessao) {
    if (sessao.saida) return;
    const botao = document.createElement("button");
    botao.type = "button";
    botao.textContent = "×";
    botao.setAttribute("aria-label", TXT.fecha);
    botao.className = "ld-aviso__fecha";
    botao.addEventListener("click", () => fecha(sessao));
    sessao.aviso.after(botao);
    sessao.saida = botao;
  }

  function inicia(sessao) {
    if (sessao.estado !== "aberta" || !sessao.pronta || sessao.falhou || sessao.iniciada) return;
    sessao.iniciada = true;
    limpaTempos(sessao);
    sessao.aviso.remove();
    sessao.saida?.remove();
    sessao.link.send("open");
  }

  /* rede lenta não é falha: o aviso de carregamento continua e ganha a saída */
  function demora(sessao) {
    if (atual !== sessao || sessao.estado === "fechando" || sessao.falhou || sessao.iniciada) return;
    sessao.aviso.hidden = false;
    saida(sessao);
  }

  function falha(sessao) {
    if (atual !== sessao || sessao.estado === "fechando" || sessao.falhou) return;
    sessao.falhou = true;
    limpaTempos(sessao);
    sessao.link.dispose();
    sessao.quadro.removeAttribute("src");
    sessao.aviso.hidden = false;
    sessao.aviso.textContent = TXT.falha;
    saida(sessao);
  }

  async function abre(tipo, caso = PADRAO) {
    if (atual && atual.estado !== "aberta") return;
    if (atual?.tipo === "jornada" && tipo === "jornada" && !atual.falhou) {
      atual.link.send("focus");
      return;
    }
    if (atual) await fecha(atual, true);

    const { raiz, gatilho } = SUP[tipo];
    const quadro = document.createElement("iframe");
    quadro.className = "ld-sup ld-frame";
    quadro.title = TXT[tipo];
    const aviso = document.createElement("p");
    aviso.className = "ld-aviso";
    aviso.setAttribute("role", "status");
    aviso.hidden = true;
    aviso.textContent = TXT.carregando;

    const sessao = { tipo, raiz, gatilho, quadro, aviso, estado: "abrindo" };
    atual = sessao;
    if (tipo === "cerne") {
      quadro.dataset.cap = "cerne";
      raiz.closest("[data-cl]").querySelector(".cl__inst").scrollIntoView({ block: "center", behavior: "instant" });
    } else {
      gatilho.dataset.ldApertado = "";
      gatilho.setAttribute("aria-expanded", "true");
      relogio.dataset.vez = "humano";
    }

    const src = new URL(raiz.dataset.src, location.href);
    if (tipo === "cerne" && caso !== PADRAO) src.searchParams.set("caso", caso);
    raiz.replaceChildren(quadro, aviso);
    sessao.link = embed(quadro, src, (mensagem, valor) => {
      if (atual !== sessao || sessao.estado === "fechando" || sessao.falhou) return;
      if (mensagem === "ready") {
        sessao.pronta = true;
        ajusta(sessao);
        inicia(sessao);
      }
      if (mensagem === "error") falha(sessao);
      if (mensagem === "close") fecha(sessao);
      if (mensagem === "back" && tipo === "cerne") volta(sessao);
      if (mensagem === "face" && tipo === "jornada") relogio.dataset.vez = valor;
    });
    /* Aos 15 s sem resposta, o aviso oferece a saída. Falha é o documento
       carregado que não responde em 20 s, ou o erro que ele mesmo declara. */
    sessao.limite = setTimeout(() => demora(sessao), 15000);
    quadro.addEventListener("load", () => {
      if (atual !== sessao || sessao.pronta || sessao.falhou || !quadro.getAttribute("src")) return;
      clearTimeout(sessao.carregou);
      sessao.carregou = setTimeout(() => falha(sessao), 20000);
    });
    if (tipo === "cerne") {
      try { await preparaLentes(caso, previaLentes(caso)); } catch { /* O erro da rodada é mostrado pelo quadro. */ }
    }
    raiz.hidden = false;
    if ("ResizeObserver" in window) {
      sessao.medidas = new ResizeObserver(() => { if (atual === sessao) ajusta(sessao); });
      sessao.medidas.observe(quadro);
    }
    raiz.setAttribute("aria-label", TXT[tipo]);
    solta(sessao);
    enquadra(sessao);
    const desce = await movimento(raiz, 0, altura(sessao), reduz.matches ? 0 : 950);
    sessao.estado = "aberta";
    ajusta(sessao);
    desce.cancel();
    if (!sessao.pronta && !sessao.falhou) sessao.lento = setTimeout(() => { aviso.hidden = false; }, 120);
    inicia(sessao);
  }

  /* "Voltar ao seletor", na esteira: fecha a rodada e reabre a gaveta das
     rodadas como estava (aba, página e caso aberto) */
  async function volta(sessao) {
    await fecha(sessao, true);
    const alvo = abreGaveta();
    const faixa = SUP.cerne.gatilho;
    requestAnimationFrame(() => {
      rola(faixa.getBoundingClientRect().top + scrollY - railH() - 16);
      (alvo || faixa).focus({ preventScroll: true });
    });
  }

  async function fecha(sessao, troca = false) {
    if (sessao.estado !== "aberta") return;
    sessao.estado = "fechando";
    limpaTempos(sessao);
    sessao.medidas?.disconnect();
    sessao.link.send("stop");
    sessao.link.dispose();
    const { raiz, gatilho, tipo } = sessao;
    if (tipo === "jornada") delete relogio.dataset.vez;
    const h = raiz.offsetHeight;
    raiz.style.paddingBottom = "";
    solta(sessao);
    if (!troca) {
      const aparelho = tipo === "cerne" ? gatilho.closest(".cl__controles") || gatilho : gatilho;
      const r = aparelho.getBoundingClientRect();
      rola(r.top + scrollY - railH() - Math.max(0, (innerHeight - railH() - r.height) / 2));
    }
    const r = raiz.getBoundingClientRect();
    const instante = reduz.matches || (troca && (r.bottom <= 0 || r.top >= innerHeight));
    const sobe = await movimento(raiz, h, 0, instante ? 0 : 800);
    raiz.hidden = true;
    raiz.replaceChildren();
    sobe.cancel();
    mede(sessao);
    if (tipo === "jornada") gatilho.setAttribute("aria-expanded", "false");
    atual = null;
    if (!troca) gatilho.focus({ preventScroll: true });
  }

  SUP.jornada.gatilho.addEventListener("click", () => abre("jornada"));
  document.querySelectorAll("[data-cl-caso]").forEach((botao) => {
    botao.addEventListener("click", () => {
      if (atual && atual.estado !== "aberta") return;
      fechaGaveta();
      SUP.cerne.gatilho.focus({ preventScroll: true });
      abre("cerne", botao.dataset.clCaso);
    });
  });

  /* a seta à direita de "Iniciar demonstração" desce reta sobre o botão do
     humano: no prumo do centro dele ou, se o prumo cai sobre o rótulo, logo
     à direita do rótulo, ainda sobre o botão; fora do botão, não entra */
  const seta = SUP.jornada.gatilho.querySelector(".ld-gatilho__seta");
  const tecla = SUP.jornada.gatilho.querySelector('.ld-relogio__botao[data-dono="humano"]');
  const topo = SUP.jornada.gatilho.querySelector(".ld-gatilho__topo");
  const aponta = () => {
    if (!seta || !tecla || !topo) return;
    const t = topo.getBoundingClientRect(), k = tecla.getBoundingClientRect();
    const w = seta.offsetWidth || 42;
    const x = Math.max(k.left + k.width / 2 - t.left - w / 2, t.width + 10);
    seta.style.left = Math.round(x) + "px";
    seta.hidden = t.left + x + w / 2 > k.right - k.width * .2;
  };
  if (seta) {
    aponta();
    /* o rótulo muda de largura quando a fonte chega: mede de novo */
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(aponta);
      ro.observe(SUP.jornada.gatilho); ro.observe(topo);
    } else addEventListener("resize", aponta, { passive: true });
    document.fonts?.ready.then(aponta);
  }
  SUP.jornada.gatilho.dataset.ldPronto = "";
}
