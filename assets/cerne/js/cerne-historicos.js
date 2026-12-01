/* Reprodução agregada dos registros 5.0.0. A folha usa a impressora do CERNE. */
const textos = {
  pt: {
    registro: "Reprodução de rodada registrada", ato: "Ler o ato", etapas: ["Mineração", "Crivo", "Consolidação", "Saída"],
    formadas: "Dúvidas formadas", achados: "Achados", afastadas: "Afastadas", perguntas: "Perguntas",
    paras: "Parágrafos do ato", saida: "O que ficou de pé?", trecho: "Trecho do ato", abrir: "Ver no ato",
    depois: "Depois dos embargos", portal: "Consultar no portal", fechar: "Encerrar", fecharAto: "Fechar o ato",
    pausar: "Pausar", continuar: "Continuar", imprimir: "Imprimir tudo", repetir: "Reproduzir de novo"
  },
  en: {
    registro: "Replay of a recorded round", ato: "Read the ruling", etapas: ["Mining", "Screening", "Consolidation", "Output"],
    formadas: "Doubts raised", achados: "Findings", afastadas: "Dismissed", perguntas: "Questions",
    paras: "Paragraphs in the ruling", saida: "What remained?", trecho: "Excerpt from the ruling", abrir: "View in ruling",
    depois: "After the motion for clarification", portal: "Open court portal", fechar: "Close round", fecharAto: "Close ruling",
    pausar: "Pause", continuar: "Resume", imprimir: "Print all", repetir: "Replay round"
  }
};

export async function carrega(id) {
  const url = new URL("../casos/" + encodeURIComponent(id) + ".json", import.meta.url);
  const resposta = await fetch(url);
  if (!resposta.ok) throw new Error("CERNE: " + resposta.status);
  const dados = await resposta.json();
  if (dados.id !== id || dados.versao !== "CERNE 5.0.0" || !dados.ato.length || !dados.previa.length) {
    throw new Error("CERNE: registro indisponível");
  }
  return dados;
}

function h(tag, attrs, ...filhos) {
  const el = document.createElement(tag);
  for (const [chave, valor] of Object.entries(attrs)) el.setAttribute(chave, valor);
  el.append(...filhos.flat());
  return el;
}

export function cria({ sup, en, fecha, dados: d }) {
  const L = textos[en ? "en" : "pt"];
  const meta = d[en ? "en" : "pt"];
  const reduz = matchMedia("(prefers-reduced-motion: reduce)");
  const titulo = h("h3", { class: "lh-titulo", tabindex: "-1" }, meta.titulo);
  const docTitulo = h("h4", { id: "lh-doc-titulo" }, meta.titulo);
  const fechaAto = h("button", { type: "button" }, L.fecharAto);
  const ato = h("div", { class: "lh-doc__texto", lang: "pt-BR" },
    d.ato.map((p) => h("p", { id: "lh-" + p.id, tabindex: "-1" },
      h("b", {}, "§ " + p.id.slice(1)), h("span", {}, p.texto))));
  const doc = h("dialog", { class: "lh-doc", "aria-labelledby": docTitulo.id },
    h("div", { class: "lh-doc__cab" }, docTitulo, fechaAto), ato);
  fechaAto.addEventListener("click", () => doc.close());

  function ler(par) {
    doc.showModal();
    ato.scrollTop = 0;
    if (!par) return;
    const alvo = document.getElementById("lh-" + par);
    alvo?.scrollIntoView({ block: "center", behavior: "instant" });
    alvo?.focus({ preventScroll: true });
  }

  const numeros = (pares) => h("dl", { class: "lh-numeros" },
    pares.map(([rotulo, valor]) => h("div", {}, h("dt", {}, rotulo), h("dd", {}, String(valor)))));
  const c = d.contagens;
  const perguntas = d.perguntas.map((q) => {
    const par = "§ " + q.paragrafo.slice(1);
    const ver = h("button", { type: "button" }, L.abrir + " · " + par);
    ver.addEventListener("click", () => ler(q.paragrafo));
    return h("li", { class: "lc-pq" },
      h("span", { class: "lc-pq__n", "aria-hidden": "true" }, String(q.n)),
      h("span", { class: "lc-pq__meta" }, par),
      h("p", { class: "lc-pq__tx", lang: "pt-BR" }, q.texto),
      h("details", {}, h("summary", {}, L.trecho), h("blockquote", { lang: "pt-BR" }, q.trecho), ver));
  });
  const fontes = h("section", { class: "lh-depois" },
    h("h4", {}, L.depois), h("p", {}, h("strong", {}, meta.selo)), h("p", {}, meta.linha),
    h("blockquote", { lang: "pt-BR" }, d.trecho_embargos),
    h("p", {}, meta.conferencia), h("p", {}, meta.outras), h("p", {}, meta.visibilidade), h("p", {}, meta.nota),
    h("p", {}, h("a", { href: d.portal, target: "_blank", rel: "noopener" }, L.portal), " · " + d.processo));
  const saida = h("div", {}, h("h4", { class: "lc-out" }, L.saida),
    h("ol", { class: "lc-pqs" }, perguntas), fontes);
  const feed = (i, corpo) => h("section", { class: "lc-feed on is-on" },
    h("div", { class: "lc-dob" }, h("div", { class: "lc-fi" },
      h("h4", { class: "lc-et__t" }, h("i", { class: "lc-lamp", "aria-hidden": "true" }), L.etapas[i]), corpo)));
  const blocos = [
    feed(0, numeros([[L.paras, d.ato.length], [L.formadas, c.formadas]])),
    feed(1, numeros([[L.achados, c.achados], [L.afastadas, c.afastadas]])),
    feed(2, numeros([[L.perguntas, d.perguntas.length]])),
    feed(3, saida)
  ];
  const folha = h("div", { class: "lc-folha lh-folha" });
  const impressora = h("div", { class: "lc-imp", "aria-hidden": "true" },
    ["tampa", "corpo", "faixa", "cabeca", "leds", "led", "lado", "fenda"].map((p) => h("i", { class: "lc-imp__" + p })));
  const trilho = h("ol", { class: "lc-etapas" }, L.etapas.map((nome) =>
    h("li", { class: "off" }, h("span", { class: "lc-lamp", "aria-hidden": "true" }), h("b", {}, nome))));
  const lerAto = h("button", { type: "button" }, L.ato);
  lerAto.addEventListener("click", () => ler());
  const pausa = h("button", { type: "button" }, L.pausar);
  const tudo = h("button", { type: "button" }, L.imprimir);
  const sair = h("button", { type: "button" }, L.fechar);
  sair.addEventListener("click", () => fecha());
  const anuncio = h("p", { class: "arx-sr", role: "status" });
  const coluna = h("div", { class: "lc-col", tabindex: "0", "aria-label": L.registro },
    h("div", { class: "lc-impw" }, impressora, folha));
  const cena = h("div", { class: "lc ld-cena" },
    h("aside", { class: "lc-lado" }, trilho, lerAto), coluna);
  const root = h("div", { class: "ld-in lh", "data-caso": d.id },
    h("header", { class: "lh-cab" }, titulo, h("p", {}, meta.especie, " · ", d.versao, " · ", meta.rodada)),
    cena, h("div", { class: "lh-acoes" }, pausa, tudo, sair), anuncio, doc);
  sup.replaceChildren(root);

  let etapa = 0, timer = 0, pausado = false;
  function revela() {
    const bloco = blocos[etapa++];
    folha.append(bloco);
    if (!reduz.matches && !pausado) {
      bloco.animate([{ gridTemplateRows: "0fr", opacity: .2 }, { gridTemplateRows: "1fr", opacity: 1 }],
        { duration: 620, easing: "cubic-bezier(.32,.72,0,1)" });
    }
    [...trilho.children].forEach((li, i) => {
      li.className = etapa === blocos.length || i < etapa - 1 ? "feita" : i === etapa - 1 ? "on" : "off";
    });
    anuncio.textContent = L.etapas[etapa - 1];
  }

  function conclui() {
    clearTimeout(timer);
    impressora.classList.remove("ativo");
    folha.classList.add("fim");
    pausa.textContent = L.repetir;
    tudo.hidden = true;
  }

  function passa() {
    revela();
    if (etapa === blocos.length) conclui();
    else timer = setTimeout(passa, 1250);
  }

  function imprimeTudo() {
    clearTimeout(timer);
    pausado = true;
    while (etapa < blocos.length) revela();
    conclui();
  }

  function inicia() {
    clearTimeout(timer);
    etapa = 0;
    pausado = false;
    folha.replaceChildren();
    folha.classList.remove("fim");
    coluna.scrollTop = 0;
    pausa.textContent = L.pausar;
    tudo.hidden = false;
    if (reduz.matches) imprimeTudo();
    else {
      impressora.classList.add("ativo");
      passa();
    }
  }

  pausa.addEventListener("click", () => {
    if (etapa === blocos.length) { inicia(); return; }
    pausado = !pausado;
    impressora.classList.toggle("ativo", !pausado);
    pausa.textContent = pausado ? L.continuar : L.pausar;
    clearTimeout(timer);
    if (!pausado) timer = setTimeout(passa, 350);
  });
  tudo.addEventListener("click", () => { imprimeTudo(); pausa.focus(); });
  root.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && !doc.open) fecha();
  });
  inicia();
  titulo.focus({ preventScroll: true });
  return { destroi: () => { clearTimeout(timer); if (doc.open) doc.close(); } };
}
