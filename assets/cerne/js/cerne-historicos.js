import { carregaRegistro } from "./cerne-casos.js?v=20261217-linha6";

/* Monta a impressora e a timeline de uma rodada do CERNE 6 (lentes, confronto e perguntas) com um único registro do ARCO. */
const url = (path) => new URL(path, import.meta.url);
const NS = "http://www.w3.org/2000/svg";
const DEMO = "CERNE 6";
const textos = {
  pt: {
    cerca: (n, total) => "parágrafo " + n + " de " + total,
    paragrafos: (n) => "em " + n + " parágrafos", crivo: " no confronto",
    formadas: [" dúvida formada", " dúvidas formadas"], unidas: [" unida", " unidas"],
    dissolvidas: [" dissolvida", " dissolvidas"], perguntas: [" pergunta", " perguntas"],
    lentes: (n) => n === 1 ? "1 lente" : n + " lentes", fonte: "integridade da fonte",
    depois: "Depois dos embargos", gabarito: "Conferência com o gabarito", registrado: "Ponto registrado antes da rodada",
    proc: "Processo:", caso: "Caso:",
    pausa: "Pausar", retoma: "Continuar", trecho: "Trecho do ato", ver: "Ver no ato",
    final: "Impressão concluída.", feita: "a quem responde pelo ato", portal: "Consultar no portal",
    apos: "Embargos", comparar: "Perguntas desta rodada",
    ponto: "Nenhuma pergunta desta rodada incidiu sobre o ponto registrado.",
    pergunta: "Pergunta", copiar: "Copiado", demo: "Demonstração",
    registro: (data, versao) => "Rodada de " + data + " · registrada no " + versao,
    paginas: "Páginas", mostrar: "Mostrar tudo", de: " de "
  },
  en: {
    cerca: (n, total) => "paragraph " + n + " of " + total,
    paragrafos: (n) => "in " + n + " paragraphs", crivo: " in the confrontation",
    formadas: [" doubt formed", " doubts formed"], unidas: [" joined", " joined"],
    dissolvidas: [" dissolved", " dissolved"], perguntas: [" question", " questions"],
    lentes: (n) => n === 1 ? "1 lens" : n + " lenses", fonte: "source integrity",
    depois: "After the motions", gabarito: "Checked against the answer key", registrado: "Point recorded before the round",
    proc: "Case no.:", caso: "Case:",
    pausa: "Pause", retoma: "Resume", trecho: "Excerpt from the ruling", ver: "View in ruling",
    final: "Printing complete.", feita: "for whoever answers for the ruling", portal: "Open court portal",
    apos: "Motion for clarification", comparar: "Questions from this round",
    ponto: "The questions from this round did not address the recorded point.",
    pergunta: "Question", copiar: "Copied", demo: "Demonstration",
    registro: (data, versao) => "Round from " + data + " · recorded with " + versao,
    paginas: "Pages", mostrar: "Show all", de: " of "
  }
};

async function busca(path) {
  const resposta = await fetch(url(path));
  if (!resposta.ok) throw new Error("CERNE: " + resposta.status);
  return resposta;
}

let moldes;
export async function carrega(id) {
  if (!moldes) {
    moldes = busca("../reproducao.html?v=20261217-seletor").then((r) => r.text()).then((html) =>
      new DOMParser().parseFromString(html, "text/html"));
    moldes.catch(() => { moldes = null; });
  }
  const [dados, modelo] = await Promise.all([
    carregaRegistro(id), moldes
  ]);
  return { ...dados, modelo };
}

function monta(doc, d, en, fecha, volta) {
  const win = doc.defaultView;
  const reduz = win.matchMedia("(prefers-reduced-motion: reduce)");
  const L = textos[en ? "en" : "pt"];
  const meta = d[en ? "en" : "pt"];
  const $ = (s, r = doc) => r.querySelector(s);
  const $$ = (s, r = doc) => [...r.querySelectorAll(s)];
  const h = (tag, attrs, ...children) => {
    const el = doc.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.append(...children);
    return el;
  };
  const txt = (s, valor) => { $(s).textContent = valor; };
  const plural = (n, labels) => n + labels[n === 1 ? 0 : 1];
  const rotuloLentes = (ls = []) => ls.length && ls.every((x) => x === "SOURCE_INTEGRITY") ? L.fonte : L.lentes(ls.length);
  const c = d.contagens, total = c.formadas, np = d.ato.length, dePe = total - c.dissolvidas;
  const pular = new Set([...(d.conferencia ? [] : ["of"]), ...(d.dissolvidas?.length ? [] : ["ox"])]);
  const op = $("#op"), imp = $("#imp"), folha = $("#folha"), painel = $("#painel");
  const feeds = Object.fromEntries($$(".feed").map((el) => [el.dataset.f, el]));
  const estados = $$(".op-etapas li");
  const data = meta.rodada.split(",")[0];

  txt("#opAto", meta.titulo);
  txt("#opMeta", meta.especie.split(" · ")[0] + " · " + np + " " + (en ? "paragraphs" : "parágrafos") + " · " + data);
  $("#headTx").replaceChildren(h("strong", {}, L.demo + " · " + DEMO), h("br", {}), L.registro(data, d.versao));
  txt("#cA", d.perguntas.length);
  txt("#cF", c.dissolvidas);
  $("#progBarra").classList.toggle("densa", np > 24);
  const regua = d.ato.map((p, i) =>
    h("li", {}, h("i", {}), h("span", {}, np <= 20 || i === 0 || (i + 1) % 10 === 0 ? p.id.slice(1) : "")));
  $("#progBarra").append(...regua);
  const crivo = Array.from({ length: total }, () => h("span", { class: "tok" }));
  $("#toks").append(...crivo.map((tok) => h("li", {}, tok)));

  const paras = $("#paras");
  if (np !== 10) paras.style.gridTemplateColumns = "repeat(" + (np <= 12 ? np : Math.ceil(np / 2)) + ",minmax(0,1fr))";
  const fichas = Object.fromEntries(d.ato.map((p, i) => {
    const marcas = h("span", { class: "badges" });
    const slip = h("span", { class: "slip" });
    slip.style.setProperty("--h", Math.min(120, Math.round(16 + Math.sqrt(p.texto.length) * 2.4)));
    const numero = np <= 12 || i % Math.ceil(np / 2) === 0 || (i + 1) % 5 === 0 ? p.id : "";
    paras.append(h("li", {}, marcas, slip, h("span", {}, numero)));
    return [p.id, { marcas, slip }];
  }));

  const dlg = $("#dlgDoc"), textoAto = $("#docFluxo"), vp = $("#docVp");
  const paginas = $$(".doc-pg", dlg);
  const paragrafos = Object.fromEntries(d.ato.map((p) => {
    const qs = d.perguntas.filter((q) => q.paragrafo === p.id);
    const linha = h("p", { class: qs.length ? "dp tem-q" : "dp", "data-p": p.id, tabindex: "-1" },
      h("span", { class: "dp-n", "aria-hidden": "true" }, p.id.slice(1)), p.texto);
    if (qs.length) linha.firstChild.after(h("span", { class: "dp-q" },
      ...qs.map((q) => h("b", { "aria-label": L.pergunta + " " + q.n }, String(q.n)))));
    textoAto.append(linha);
    return [p.id, linha];
  }));
  txt("#docT", meta.titulo);
  txt("#docM", meta.especie + " · " + d.processo);
  paginas.forEach((p) => { $(".doc-cor", p).textContent = meta.titulo; });
  let modoContinuo = false, pagina = 0, numeroCol = 1, totalCol = 1, largura = 0, passoCol = 0;

  function medir() {
    const W = vp.clientWidth, H = vp.clientHeight;
    numeroCol = W >= 720 ? 2 : 1;
    const sp = numeroCol === 2 ? 24 : 0, pad = numeroCol === 2 ? 36 : 20;
    const P = (W - (numeroCol - 1) * sp) / numeroCol, colW = P - 2 * pad, gap = 2 * pad + sp;
    largura = colW + gap;
    passoCol = numeroCol * (P + sp);
    paginas.forEach((g, i) => {
      g.hidden = i >= numeroCol;
      g.style.left = i * (P + sp) + "px"; g.style.width = P + "px";
    });
    Object.assign(textoAto.style, {
      left: pad + "px", top: pad + 16 + "px", width: numeroCol * colW + (numeroCol - 1) * gap + "px",
      height: H - 2 * pad - 40 + "px", columnCount: String(numeroCol), columnGap: gap + "px"
    });
    totalCol = Math.max(1, Math.round((textoAto.scrollWidth + gap) / largura));
  }

  function ir(n) {
    const max = Math.ceil(totalCol / numeroCol) - 1;
    pagina = Math.max(0, Math.min(max, n));
    textoAto.style.transform = "translateX(" + (-pagina * passoCol) + "px)";
    const a = pagina * numeroCol + 1, b = Math.min(totalCol, a + numeroCol - 1);
    paginas.forEach((g, i) => { $(".doc-np", g).textContent = a + i <= totalCol ? a + i : ""; });
    txt("#docPp", (a < b ? "pp. " + a + "–" + b : "p. " + a) + L.de + totalCol);
    $("#docAnt").disabled = pagina === 0;
    $("#docProx").disabled = pagina === max;
  }

  function mostraAto(par) {
    const alvo = paragrafos[par];
    Object.values(paragrafos).forEach((p) => p.classList.toggle("alvo", p === alvo));
    dlg.showModal();
    modoContinuo = false;
    dlg.classList.remove("continuo");
    $("#docTudo").setAttribute("aria-pressed", "false");
    txt("#docTudo span", L.mostrar);
    textoAto.removeAttribute("style");
    medir();
    ir(alvo ? Math.floor((alvo.getBoundingClientRect().left - textoAto.getBoundingClientRect().left + 2) / largura / numeroCol) : 0);
    textoAto.focus({ preventScroll: true });
  }

  $("#btnAto").addEventListener("click", () => { telemetry("interaction","source-document","manual"); mostraAto(); });
  $("#docFechar").addEventListener("click", () => dlg.close());
  $("#docAnt").addEventListener("click", () => ir(pagina - 1));
  $("#docProx").addEventListener("click", () => ir(pagina + 1));
  $("#docTudo").addEventListener("click", () => {
    modoContinuo = !modoContinuo;
    dlg.classList.toggle("continuo", modoContinuo);
    $("#docTudo").setAttribute("aria-pressed", String(modoContinuo));
    txt("#docTudo span", modoContinuo ? L.paginas : L.mostrar);
    textoAto.removeAttribute("style");
    const alvo = $(".dp.alvo");
    if (modoContinuo) alvo?.scrollIntoView({ block: "center" });
    else { medir(); ir(alvo ? Math.floor((alvo.getBoundingClientRect().left - textoAto.getBoundingClientRect().left + 2) / largura / numeroCol) : 0); }
  });
  dlg.addEventListener("keydown", (ev) => {
    if (modoContinuo || !["ArrowLeft", "ArrowRight", "PageUp", "PageDown"].includes(ev.key)) return;
    ev.preventDefault();
    ir(pagina + (["ArrowLeft", "PageUp"].includes(ev.key) ? -1 : 1));
  });
  win.addEventListener("resize", () => { if (dlg.open && !modoContinuo) { medir(); ir(pagina); } });

  for (const q of d.perguntas) {
    const par = "§ " + q.paragrafo.slice(1), id = "tr" + q.n + "x";
    const ver = h("button", { class: "btn ver-ato", type: "button" }, L.ver + ", " + par);
    const trecho = h("div", { class: "trecho-c", id, hidden: "" }, h("blockquote", { class: "trecho", lang: "pt-BR" }, q.trecho), ver);
    const tog = h("button", { class: "tog", type: "button", "aria-controls": id, "aria-expanded": "false" }, L.trecho);
    const seta = doc.createElementNS(NS, "svg"), path = doc.createElementNS(NS, "path");
    for (const [k, v] of Object.entries({ viewBox: "0 0 16 16", width: "16", height: "16", "aria-hidden": "true" })) seta.setAttribute(k, v);
    path.setAttribute("d", "M6 3.5L10.5 8L6 12.5"); path.setAttribute("fill", "none"); path.setAttribute("stroke", "currentColor"); path.setAttribute("stroke-width", "2.2");
    seta.append(path); tog.prepend(seta);
    ver.addEventListener("click", () => { telemetry("interaction","source-excerpt","manual"); mostraAto(q.paragrafo); });
    tog.addEventListener("click", () => { trecho.hidden = !trecho.hidden; if (!trecho.hidden) telemetry("interaction","finding","manual"); tog.setAttribute("aria-expanded", String(!trecho.hidden)); });
    $("#pqs").append(h("li", { class: "pq" }, h("span", { class: "n" }, String(q.n)),
      h("div", { class: "meta" }, h("span", { class: "est" }, par), h("span", { class: "lnt" }, rotuloLentes(q.lentes))),
      h("p", { class: "tx", lang: "pt-BR" }, q.texto), tog, trecho));
  }
  (d.dissolvidas || []).forEach((z, i) => {
    $("#dis").append(h("li", { class: "pq" }, h("span", { class: "n" }, String(i + 1)),
      h("div", { class: "meta" }, h("span", { class: "est" }, "§ " + z.paragrafo.slice(1)),
        h("span", { class: "lnt" }, en ? z.lente_en : z.lente), h("span", { class: "lnt" }, en ? z.motivo_en : z.motivo)),
      h("p", { class: "tx", lang: "pt-BR" }, z.razao)));
  });

  const perguntaEmbargos = d.perguntas.find((q) => q.n === d.pergunta_embargos);
  txt("#dLinha", meta.linha);
  txt("#dQk", perguntaEmbargos ? L.pergunta + " " + perguntaEmbargos.n : L.comparar);
  txt("#dQ", perguntaEmbargos?.texto || L.ponto);
  if (perguntaEmbargos) $("#dQ").lang = "pt-BR";
  const porGabarito = d.conferencia === "gabarito";
  txt("#dTit", porGabarito ? L.gabarito : L.depois);
  txt("#dEk", porGabarito ? L.registrado : L.apos + (meta.data_embargos ? L.de + meta.data_embargos : ""));
  txt("#dProcK", porGabarito ? L.caso : L.proc);
  txt("#dE", d.trecho_embargos);
  $("#dE").lang = "pt-BR";
  txt("#dSelo", meta.selo);
  txt("#dConf", meta.conferencia);
  for (const [id, k] of [["#dOut", "outras"], ["#dVis", "visibilidade"], ["#dNota", "nota"]]) {
    $(id).hidden = !meta[k]; txt(id, meta[k] || "");
  }
  txt("#dProc", d.processo);
  txt("#dPortal", L.portal);
  if (d.portal) $("#btnPortal").href = d.portal;
  $("#btnPortal").hidden = !d.portal;
  pular.forEach((id) => { feeds[id].hidden = true; });
  $("#btnCopy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(d.processo);
      txt("#btnCopy span", L.copiar);
    } catch {
      const range = doc.createRange();
      range.selectNodeContents($("#dProc"));
      win.getSelection().removeAllRanges();
      win.getSelection().addRange(range);
    }
  });

  let fase = 0, paragrafados = 0, crivados = 0, consolidados = 0, ativos = [], eventos = [], evento = 0;
  let tocando = false, pausa = false, concluida = false, tempo = 0, anterior = 0, raf = 0;
  const formadas = () => Math.round(total * paragrafados / np);
  const contagemPerguntas = (n) => plural(n, L.perguntas);
  function render() {
    const linhas = [
      fase > 1 ? [plural(total, L.formadas), L.paragrafos(np)] : [L.cerca(Math.max(1, paragrafados), np), plural(formadas(), L.formadas)],
      fase > 2 ? [plural(c.unidas, L.unidas), plural(c.dissolvidas, L.dissolvidas)] : [crivados + L.crivo, plural(Math.max(0, crivados - dePe), L.dissolvidas)],
      [contagemPerguntas(consolidados)],
      concluida ? [meta.selo || contagemPerguntas(d.perguntas.length)] : [contagemPerguntas(d.perguntas.length), L.feita]
    ];
    estados.forEach((li, i) => {
      li.className = concluida || fase > i + 1 ? "feita" : fase === i + 1 ? "on" : "off";
      $(".op-l", li).textContent = li.className === "off" ? "" : linhas[i].join(" · ");
      if (i < 3) $("#et" + (i + 1)).className = "fi etapa " + li.className;
    });
    txt("#progN", String(formadas()).padStart(2, "0"));
    regua.forEach((li, i) => {
      li.classList.toggle("feito", i < paragrafados);
      li.classList.toggle("ativo", fase === 1 && i === paragrafados - 1);
    });
    crivo.forEach((el, i) => el.classList.toggle("on", i < crivados));
    imp.classList.toggle("ativo", tocando && !pausa);
    op.classList.toggle("fim", concluida);
  }

  function controles() {
    const btn = $("#btnPause"), rotulo = pausa ? L.retoma : L.pausa;
    btn.hidden = !tocando;
    $("#btnSkip").hidden = !tocando;
    $("#btnPlay").hidden = tocando;
    btn.setAttribute("aria-label", rotulo);
    btn.setAttribute("aria-pressed", String(pausa));
    txt("#btnPause span", rotulo);
    $(".ic-pause", btn).style.display = pausa ? "none" : "";
    $(".ic-play", btn).style.display = pausa ? "" : "none";
  }

  function marca(q) {
    const { marcas, slip } = fichas[q.paragrafo];
    marcas.append(h("span", { class: "bdg" }, String(q.n)));
    slip.classList.add("mk");
  }

  const telemetry=(kind,id,mode)=>window.dispatchEvent(new CustomEvent("arco:demo-analytics",{detail:{kind,id,mode,module:"cerne"}}));
  function conclui(mode = "automatic") {
    if (!concluida) telemetry("complete","terminal",mode);
    win.cancelAnimationFrame(raf);
    tocando = pausa = false;
    concluida = true;
    ativos = [];
    Object.entries(feeds).forEach(([id, f]) => { if (!pular.has(id)) { f.classList.add("on"); f.style.height = "auto"; } });
    folha.classList.add("fim");
    fase = 4; paragrafados = np; crivados = total;
    while (consolidados < d.perguntas.length) marca(d.perguntas[consolidados++]);
    render(); controles();
    txt("#vzLive", L.final + " " + contagemPerguntas(consolidados));
  }

  function timeline() {
    let t = 250;
    const Ls = [];
    const em = (fn) => Ls.push({ t, fn });
    const imprime = (id, dur) => em(() => {
      const f = feeds[id];
      f.classList.add("on");
      ativos.push({ f, inicio: tempo, dur });
    });
    const etapa = (i, id, dur) => {
      em(() => { fase = i; render(); txt("#vzLive", $("b", estados[i - 1]).textContent); });
      imprime(id, dur);
    };
    imprime("head", 700); t += 850;
    etapa(1, "s1", 1300); t += 1600;
    const passo = Math.max(260, Math.min(640, Math.round(7600 / np)));
    for (let i = 0; i < np; i++, t += passo) em(() => { paragrafados++; render(); });
    t += 300; etapa(2, "s2", 1000); t += 1300;
    for (let i = 0; i < total; i++, t += 270) em(() => { crivados++; render(); });
    t += 350; etapa(3, "s3", 1000); t += 1300;
    for (const q of d.perguntas) { em(() => { marca(q); consolidados++; render(); }); t += 750; }
    t += 250; em(() => { fase = 4; render(); txt("#vzLive", $("b", estados[3]).textContent); });
    t += 200;
    for (const [id, dur] of [["o0", 450], ["oe", 1000], ["ox", 700], ["od", 700], ["of", 1000], ["og", 450]]) {
      if (pular.has(id)) continue;
      imprime(id, dur); t += dur + 90;
    }
    t += 150; em(conclui);
    return Ls;
  }

  function quadro(agora) {
    if (!tocando || pausa) return;
    tempo += Math.min(agora - anterior, 80); anterior = agora;
    while (evento < eventos.length && eventos[evento].t <= tempo) {
      eventos[evento++].fn();
      if (!tocando) return;
    }
    ativos = ativos.filter(({ f, inicio, dur }) => {
      const fr = Math.min(1, (tempo - inicio) / dur);
      f.style.height = fr === 1 ? "auto" : (fr * f.firstElementChild.offsetHeight) + "px";
      return fr < 1;
    });
    raf = win.requestAnimationFrame(quadro);
  }

  function inicia() {
    win.cancelAnimationFrame(raf);
    win.scrollTo(0, 0);
    for (const f of Object.values(feeds)) { f.classList.remove("on"); f.style.height = "0px"; }
    for (const { marcas, slip } of Object.values(fichas)) { marcas.replaceChildren(); slip.classList.remove("mk"); }
    folha.classList.remove("fim");
    fase = paragrafados = crivados = consolidados = tempo = evento = 0;
    ativos = []; pausa = concluida = false; tocando = true;
    op.hidden = false;
    if (reduz.matches) conclui();
    else {
      eventos = timeline(); anterior = win.performance.now(); render(); controles();
      raf = win.requestAnimationFrame(quadro);
    }
  }

  $("#btnPause").addEventListener("click", () => {
    pausa = !pausa;
    win.cancelAnimationFrame(raf);
    if (!pausa) { anterior = win.performance.now(); raf = win.requestAnimationFrame(quadro); }
    render(); controles();
  });
  $("#btnSkip").addEventListener("click", () => { conclui("skip"); $("#btnPlay").focus(); });
  $("#btnPlay").addEventListener("click", () => { telemetry("restart","restart","manual"); inicia(); (reduz.matches ? $("#btnPlay") : $("#btnPause")).focus(); });
  $("#btnFechar").addEventListener("click", () => fecha());
  if (volta) {
    $("#btnVolta").hidden = false;
    $("#btnVolta").addEventListener("click", () => volta());
  }
  /* o painel lateral acompanha a folha; se for mais alto que a janela, desce
     com ela até mostrar o fim (controles) e então fica preso pelo pé */
  const lado = $(".op-lado");
  const prende = () => { lado.style.top = Math.min(0, win.innerHeight - lado.offsetHeight) + "px"; };
  if ("ResizeObserver" in win) new win.ResizeObserver(prende).observe(lado);
  win.addEventListener("resize", prende);
  prende();
  op.addEventListener("keydown", (e) => { if (e.key === "Escape" && !dlg.open) fecha(); });
  inicia();
  painel.focus({ preventScroll: true });
  return () => win.cancelAnimationFrame(raf);
}

export function cria({ sup, en, fecha, volta = null, dados }) {
  const lang = en ? "en" : "pt-BR";
  const template = dados.modelo.querySelector('template[data-lang="' + lang + '"]');
  const css = url("../css/cerne-historico.css?v=20261217-seletor").href;
  const frame = document.createElement("iframe");
  frame.className = "cerne-reproducao";
  const locale = en ? "en" : "pt";
  frame.title = dados[locale].titulo + " · " + textos[locale].demo + " " + DEMO;
  frame.setAttribute("sandbox", "allow-same-origin allow-popups allow-popups-to-escape-sandbox");
  frame.srcdoc = '<!doctype html><html lang="' + lang + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="' + css + '"></head><body>' + template.innerHTML + "</body></html>";
  let destroi = null;
  frame.addEventListener("load", () => { destroi = monta(frame.contentDocument, dados, en, fecha, volta); }, { once: true });
  sup.replaceChildren(frame);
  return {
    foca() { frame.focus(); },
    destroi() {
      destroi?.();
    }
  };
}
