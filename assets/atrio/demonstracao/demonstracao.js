/* Demonstração de Legal Engineering: ATRIO (antessala), RATIO (tabuleiro) e TROIA (tabuleiro virado).
   Cada módulo tem campo, cor e código de leitura próprios; a troca de módulo é a batida do relógio.
   O conteúdo vem de partida-dados.js, extraído sem alteração da reprodução anterior. */
import { PT, EN } from "./partida-dados.js?v=20261210-tabuleiro";

const V = "20261213-pausa-cursor";
const INTERVALO = 100;
const RETOMADA_MS = 3200;
const LIMIAR_CURSOR_PX = 4;
const SIMB = {
  ATRIO: new URL("../brand/atrio-rei.svg?v=20261201-brand", import.meta.url).href,
  RATIO: new URL("../brand/ratio-simbolo.svg?v=20261201-brand", import.meta.url).href,
  TROIA: new URL("../brand/troia-simbolo.svg?v=20261201-brand", import.meta.url).href
};
const CAPS = ["ATRIO", "RATIO", "TROIA"];
const WM = { ATRIO: "AT<i>R</i>IO", RATIO: "<i>R</i>ATIO", TROIA: "T<i>R</i>OIA" };
const NB = " ";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
const n2 = (i) => String(i + 1).padStart(2, "0");
const ICON = {
  back: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M13.5 8H2.5M6.5 4L2.5 8l4 4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
  fwd: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h11M9.5 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
  pause: '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2.5 1v8M7.5 1v8" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  play: '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1l7 4-7 4z" fill="currentColor"/></svg>',
  restart: '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6a3.5 3.5 0 1 0 1-2.5M2.5 1.5v2.2h2.2" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
  close: '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>'
};

/* Fala da IA: palavras inteiras, 5 por segundo, pausa maior depois da pontuação. */
function fala(txt, cls = "") {
  let t = 0;
  const ws = String(txt).split(/ +/).map((w) => {
    const s = `<span style="--d:${t}ms">${esc(w)}</span>`;
    t += /[.,;:?!]$/.test(w) ? 420 : 200;
    return s;
  });
  return { html: `<p class="pt-fala ${cls}" data-at="0">${ws.join(" ")}</p>`, ms: t + 500 };
}
const sem = (s) => String(s).replace(/RI_(\d\d)/g, "$1");
const rot = (txt, sq = false, cls = "") => `<p class="pt-rot ${cls}">${sq ? '<i class="pt-sq" aria-hidden="true"></i>' : ""}${esc(txt)}</p>`;

export function cria({ sup, inicio, en, fecha, sinalizaFace }) {
  const L = en ? EN : PT;
  const u = L.ui;
  const humanoCurto = u.human.split(" | ")[0];
  const pausaTexto = en ? "Paused by interaction." : "Pausada pela interação.";
  const retomaTexto = (n) => en ? `Resumes in ${n}…` : `Retoma em ${n}…`;
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = new URL(`./partida.css?v=${V}`, import.meta.url).href;
  document.head.append(css);

  const T = [];
  CAPS.forEach((cap, c) => { for (let i = 0; i < [9, 6, 4][c]; i++) T.push({ cap, i }); });
  const primeiro = (cap) => T.findIndex((s) => s.cap === cap);
  const total = (cap) => T.filter((s) => s.cap === cap).length;

  const raiz = document.createElement("div");
  raiz.className = "pt";
  raiz.tabIndex = -1;
  raiz.innerHTML = `
    <header class="pt-casca pt-topo">
      <div class="pt-id"><img class="pt-simb" alt="" width="30" height="30"><div><p class="pt-wm"></p><p class="pt-linha"></p></div></div>
      <nav class="pt-percurso" aria-label="${en ? "Path" : "Percurso"}">
        ${CAPS.map((c, i) => `<button type="button" data-cap="${c}">${c}</button>${i < 2 ? '<span aria-hidden="true">→</span>' : ""}`).join("")}
        <span class="pt-cerne">CERNE</span>
      </nav>
      <div class="pt-comandos">
        <nav class="pt-ctl" aria-label="${en ? "Replay controls" : "Controles da reprodução"}">
          <button type="button" data-ac="back" aria-label="${esc(u.back)}">${ICON.back}</button>
          <button type="button" data-ac="toggle" class="pt-tog"></button>
          <button type="button" data-ac="fwd" aria-label="${esc(u.fwd)}">${ICON.fwd}</button>
          <button type="button" data-ac="close" aria-label="${esc(u.close)}">${ICON.close}</button>
        </nav>
        <p class="pt-pausa-cursor" aria-hidden="true">${pausaTexto} <span></span></p>
      </div>
    </header>
    <main class="pt-campo"></main>
    <footer class="pt-casca pt-pe"><p><i class="pt-sq" aria-hidden="true"></i>${esc(u.footer)}</p><p class="pt-etapa"></p></footer>
    <p class="pt-sr" aria-live="polite"></p>
    <p class="pt-sr" data-pt-pausa role="status"></p>
    <div class="pt-troca" aria-hidden="true"></div>
    <div class="pt-abre" aria-hidden="true"></div>`;
  sup.replaceChildren(raiz);
  const $ = (s) => raiz.querySelector(s);
  const campo = $(".pt-campo");
  const tog = $(".pt-tog");
  const contagem = $(".pt-pausa-cursor span");
  const avisoPausa = $("[data-pt-pausa]");

  let pos = 0, k = 0, t = 0, beats = [], faces = [], tocando = true, fim = false, ocupado = false, faceAtual = "";
  let pausaManual = false, foraDaVista = false, retomaEm = 0, cursor = null;
  let esperaTransicao = null;
  let relogio = null;

  /* ---------- documento: recurso e minuta ---------- */
  const dados = L.atrio.dados;
  const ordem = Object.keys(dados);
  function recurso(pagina, modo) {
    // modo: orig | marc | troca | etiq; ordinal: mostra a referência ao cofre
    const ord = modo === "etiq-ord";
    const dado = (key) => {
      const d = dados[key], n = ordem.indexOf(key) + 1;
      if (modo === "orig") return `<span class="pd">${esc(d.original)}</span>`;
      if (modo === "marc") return `<span class="pd marc st" data-at="1">${esc(d.original)}</span>`;
      if (modo === "troca") return `<span class="pd troca st" data-at="1"><s>${esc(d.original)}</s><b>${esc(d.etiqueta)}</b></span>`;
      return `<span class="pd etq">${esc(d.etiqueta)}${ord ? `<sup>${n}</sup>` : ""}</span>`;
    };
    const out = [];
    for (const b of L.atrio.recurso[pagina]) {
      if (b.k === "linhas") out.push(`<div class="pl ${b.classe || ""}">${b.linhas.map((ln) => `<div class="pl-l">${ln.map((s) =>
        typeof s === "number" ? `<i class="pb" style="--w:${s}%"></i>` : s[0] === "@" ? dado(s.slice(1)) : `<span>${esc(s.slice(1))}</span>`).join("")}</div>`).join("")}</div>`);
      if (b.k === "titulo") out.push(`<p class="pr-tit">${esc(b.t)}</p>`);
      if (b.k === "campo") out.push(`<p class="pl-l"><span>${esc(b.rotulo)}:</span>${dado(b.d)}</p>`);
      if (b.k === "secao") out.push(`<p class="ps">${esc(b.t)}</p>`);
      if (b.k === "texto") out.push(`<p class="pp">${esc(b.t)}</p>`);
      if (b.k === "pe") out.push(`<p class="pf">${esc(b.t)}</p>`);
    }
    return `<div class="pg">${out.join("")}</div>`;
  }
  function minuta(marcas, trecho, montagem) {
    return L.ratio.minuta.map((p, i) => {
      let tx = esc(p.t);
      if (marcas && p.marca) tx = tx.replace(esc(p.marca), `<mark class="pm st" data-at="1">${esc(p.marca)}</mark>`);
      if (trecho && p.t.includes(trecho)) tx = tx.replace(esc(trecho), `<mark class="pm pt-alvo st" data-at="1">${esc(trecho)}</mark>`);
      const extra = montagem ? ` data-at="1" style="--d:${(p.ementa || p.dispositivo) ? i * 260 : i * 120}ms"` : "";
      return `<p class="mp${p.ementa ? " em" : ""}${montagem ? " monta" : ""}"${extra}><span class="mn">§${NB}${i + 1}</span>${tx}</p>`;
    }).join("");
  }

  /* ---------- ATRIO: antessala em terracota, documento fixo ---------- */
  function atrio(i) {
    const A = L.atrio, et = A.etapas[i], res = u.aResumo;
    const sec = i < 3 ? u.aOnDoc : i < 8 ? u.aOffDoc : u.aOut;
    const f = fala(et.ia);
    const lista = A.etapas.map((e, j) => `<li><button type="button" data-ir="${primeiro("ATRIO") + j}" class="${j < i ? "feito" : j === i ? "atual" : "pend"}"${j === i ? ' aria-current="step"' : ""}>
      <span class="n">${n2(j)}</span><b>${esc(e.nome)}</b><em>${j <= i ? esc(res[j]) : "—"}</em></button></li>`).join("");
    const rei = A.etapas.map((_, j) => `<i class="${j < i ? "feito" : j === i ? "atual" : ""}">${n2(j)}</i>`).join("");
    const modo = i === 0 ? "orig" : i === 1 ? "marc" : i === 2 ? "troca" : i >= 3 ? "etiq-ord" : "etiq";
    const aba = i === 0 ? u.aDocOrig : i === 1 ? u.aDocFound : u.aDocPseudo;
    const chip = (key, n, com) => `<li class="pa-chip" style="--d:${n * 90}ms"><span>${esc(dados[key].original)}</span>${com === "loc"
      ? `<em>${esc(u.located)}</em>` : `<b>${esc(dados[key].etiqueta)}<sup>${n + 1}</sup></b>`}</li>`;
    const cofreLinhas = ordem.map((key, n) => `<tr style="--d:${n * 160}ms"><td>${esc(dados[key].original)}</td><td>${esc(dados[key].etiqueta)}<sup>${n + 1}</sup></td></tr>`).join("");
    const cofre = (estado) => `<div class="pa-cofre ${estado}${estado === "fecha" ? " st" : ""}" ${estado === "surge" || estado === "enche" ? 'data-at="1"' : estado === "fecha" ? 'data-at="1" data-st="1"' : ""}>
      <table><thead><tr><th scope="col">${esc(u.colOrig)}</th><th scope="col">${esc(u.colTag)}</th></tr></thead>
      <tbody>${estado === "surge" ? ordem.map(() => '<tr class="vaga"><td><br></td><td><br></td></tr>').join("") : cofreLinhas}</tbody></table>
      ${estado === "fecha" ? `<p class="pa-nota" data-ate="1">${esc(A.cofreSub)}</p><p class="pa-nota" data-at="1">${esc(u.vaultClosed)}</p>` : `<p class="pa-nota">${esc(A.cofreSub)}</p>`}</div>`;
    let fora = "";
    if (i === 1) fora = `${rot(u.aFound7, false, "pa-aba")}<ul class="pa-chips" data-at="1">${ordem.map((key, n) => chip(key, n, "loc")).join("")}</ul>`;
    if (i === 3) fora = `${rot(u.aOrigOut, false, "pa-aba")}<ul class="pa-chips sai" data-at="1">${ordem.map((key, n) => chip(key, n)).join("")}</ul>`;
    if (i === 4) fora = `${rot(u.aOrigOut, false, "pa-aba")}<ul class="pa-chips">${ordem.map((key, n) => chip(key, n)).join("")}</ul>${cofre("surge")}`;
    if (i === 5) fora = cofre("enche");
    if (i === 6) fora = cofre("fecha");
    if (i >= 7) fora = `<div class="pa-backend ${i === 7 ? "desce" : ""}" ${i === 7 ? 'data-at="1"' : ""}><p class="pt-rot pa-aba">Backend</p>
      <p class="pa-tampa">${esc(u.vaultLine)}</p><p class="pa-nota">${esc(A.pastaSub)}</p></div>`;
    if (i === 8) fora += `<div class="pa-saida" data-at="1"><p>${esc(u.aNext)}</p><button type="button" class="pt-cta" data-ir="${primeiro("RATIO")}">${esc(u.aCta)} <span aria-hidden="true">→</span></button></div>`;
    const html = `<div class="pa">
      <section class="pa-esq">
        <div class="pa-tit"><p class="pa-num">${n2(i)}</p><h2>${esc(et.nome)}</h2></div>
        <div class="pa-ia">${rot(`${n2(i)} | ${sec}`)}${rot(`${u.ai} | ATRIO`, true)}${f.html}</div>
        <nav class="pa-indice" aria-label="${esc(en ? `ATRIO steps` : `Etapas do ATRIO`)}"><div class="pa-rei" aria-hidden="true">${rei}</div><ol>${lista}</ol></nav>
      </section>
      <section class="pa-dir">
        <figure class="pa-folha"><figcaption class="pt-rot pa-aba">${esc(aba)}</figcaption>
          <div class="pa-pags" lang="pt-BR">${recurso(0, modo)}${recurso(1, modo)}</div></figure>
        <div class="pa-fora">${fora}</div>
      </section></div>`;
    const op = [0, 1800, 1800, 1900, 1900, 2400, 1700, 1900, 1400][i];
    return { html, beats: [f.ms, op || 400, i === 8 ? 7000 : 1600], faces: ["ia", "ia", "ia"] };
  }

  /* ---------- RATIO: tabuleiro em grafite, jogada IA e resposta humana ---------- */
  function ratio(i) {
    const R = L.ratio, fa = R.fases[i];
    const f = fala(fa.ia, "mono");
    const tag = (s) => esc(s).replace(/(PARTE_01|CPARTE_PJ_01)/g, '<b class="etq">$1</b>');
    const casas = R.fases.map((x, j) => `<li><button type="button" data-ir="${primeiro("RATIO") + j}" class="${j < i ? "feito" : j === i ? "atual" : "pend"}"${j === i ? ' aria-current="step"' : ""}>
      <i class="pr-casa ${j % 2 ? "clara" : "escura"}" aria-hidden="true"></i><span class="n">${n2(j)}</span><b>${esc(x.nome)}</b><em>${j < i ? esc(x.resumo) : j === i ? `<span data-at="3">${esc(x.resumo)}</span>` : "—"}</em></button></li>`).join("");
    let extra = "";
    if (fa.posicoes) extra = `<ul class="pr-pos" data-at="1">${fa.posicoes.map(([p, x]) => `<li><b class="etq">${esc(p)}</b><span>${esc(x)}</span></li>`).join("")}</ul>`;
    if (fa.matriz) extra = `<dl class="pr-mat" data-at="1">${fa.matriz.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${tag(b)}</dd></div>`).join("")}</dl>`;
    if (fa.rotas) extra = `<ol class="pr-rotas" data-at="1">${fa.rotas.map(([r], j) => `<li class="${j === fa.escolha ? "linha" : "variante"} st" data-at="2"><span class="n">${n2(j)}</span><span class="r">${esc(r)}</span><em data-at="2">${esc(j === fa.escolha ? u.chosen : u.notFollowed)}</em></li>`).join("")}</ol>`;
    if (fa.conferencia) extra = `<ul class="pr-conf" data-at="1">${fa.conferencia.map(([a, b]) => `<li><span>${esc(a)}</span><b>${esc(b)}</b><em>${esc(u.coherent)}</em></li>`).join("")}</ul>`;
    let depois = "";
    if (fa.rotas) depois = `<ol class="pr-guia" data-at="2">${u.guia.map((g, j) => `<li class="${j === 2 ? "prox" : ""}"><p class="pt-rot">${n2(j)} | ${esc(g[0])}</p><p>${esc(j === 1 ? g[2] : g[1])}</p></li>`).join("")}</ol>`;
    if (i === 5) depois = `<div class="pr-saida" data-at="3"><p>${esc(u.rNext)}</p><button type="button" class="pt-cta" data-ir="${primeiro("TROIA")}">${esc(u.rCta)} <span aria-hidden="true">→</span></button></div>`;
    let doc = "";
    const sheet = (lab, corpo) => `<aside class="pr-doc"><p class="pt-rot">${esc(lab)}</p><div class="pr-folha" lang="pt-BR">${corpo}</div></aside>`;
    if (i <= 1) doc = sheet(u.rDocIn, recurso(0, "etiq") + recurso(1, "etiq"));
    if (i === 2) doc = sheet(u.rDocP2, recurso(1, "etiq"));
    if (i === 4) doc = sheet(u.minuta + u.montagem, minuta(false, null, true));
    if (i === 5) doc = sheet(u.minuta, minuta(true));
    const html = `<div class="pr${doc ? " com-doc" : ""}">
      <nav class="pr-dia" aria-label="${esc(en ? "RATIO steps" : "Etapas do RATIO")}">
        <div class="pr-relogio" aria-hidden="true"><span class="ia">${esc(u.ai)}</span><span class="hu">${esc(humanoCurto)}</span></div>
        <ol>${casas}</ol>
        <p class="pr-exec">${esc(`${u.exec} ${R.execucao} | ${u.contract}`)}</p>
      </nav>
      <section class="pr-jogada">
        ${rot(`${n2(i)} | ${u.examined}: ${sem(fa.fonte)}`)}<h2>${esc(fa.nome)}</h2>
        <div class="pr-ia">${rot(`${u.ai} | RATIO`, true)}${f.html}${extra}</div>
        <div class="pr-hu">${rot(u.human)}<p class="pr-espera" data-ate="2">${esc(u.waiting)}</p>
          <p class="pr-resp" data-at="2">${esc(fa.humano)}</p>${fa.nota ? `<p class="pr-nota" data-at="2">${esc(fa.nota)}</p>` : ""}</div>
        ${depois}
      </section>${doc}</div>`;
    const ex = extra ? (fa.matriz ? 2200 : 1600) : i === 4 ? 2600 : 500;
    return { html, beats: [f.ms, ex, 2200, i === 5 ? 7000 : 1500], faces: ["ia", "ia", "humano", "ia"] };
  }

  /* ---------- TROIA: tabuleiro virado, campo de papel ---------- */
  function troia(i) {
    const Q = L.troia, enc = i === 3;
    const lt = Q.lentes[i] || null;
    const estados = Q.lentes.map((l) => u.estado[l.estado]);
    const lista = [...Q.lentes.map((l) => l.nome), Q.encaminhamento.nome].map((nome, j) => `<li><button type="button" data-ir="${primeiro("TROIA") + j}" class="${j < i ? "feito" : j === i ? "atual" : "pend"}"${j === i ? ' aria-current="step"' : ""}>
      <span class="n">${j === 3 ? "→" : n2(j)}</span><b>${esc(nome)}</b><em>${j < i ? esc(j === 3 ? u.toCerne : estados[j]) : j === i ? `<span data-at="${enc ? 3 : 8}">${esc(j === 3 ? u.toCerne : estados[j])}</span>` : "—"}</em></button></li>`).join("");
    const salto = [[0, 0], [1, 2], [2, 0], [3, 2]];
    const tab = Array.from({ length: 12 }, (_, c) => {
      const x = c % 4, y = Math.floor(c / 4), s = salto.findIndex(([a, b]) => a === x && b === y);
      return `<i class="${(x + y) % 2 ? "e" : "c"}${s >= 0 ? (s < i ? " feito" : s === i ? " atual" : " passo") : ""}">${s >= 0 ? (s === 3 ? "→" : n2(s)) : ""}</i>`;
    }).join("");
    let corpo;
    if (!enc) {
      const f = fala(`${u.contra}: ${lt.contra}`);
      const conv = lt.julgadores[0].filter(Boolean).length === lt.julgadores[1].filter(Boolean).length;
      const linhas = lt.julgadores.map((v, j) => `<tr><th scope="row">${esc(u.judge)} ${j + 1}</th>${v.map((x, r) => `<td><i class="pq-casa st ${x ? "derruba" : ""}" data-at="${2 + r * 2 + j}" title="${esc(x ? u.topples : u.notTopples)}"><span class="pt-sr">${esc(x ? u.topples : u.notTopples)}</span></i></td>`).join("")}
        <td class="pq-conta" data-at="8">${v.filter(Boolean).length}/3</td></tr>`).join("");
      corpo = `${rot(`${u.lens} ${n2(i)} | ${u.underFire}: ${Q.tese}`)}<h2>${esc(lt.nome)}</h2>
        ${rot(`${u.ai} | TROIA`, true)}${f.html}
        <p class="pt-rot pq-trecho" data-at="1"><i class="pt-sq" aria-hidden="true"></i>${esc(u.excerpt)} <span aria-hidden="true">←</span></p>
        <div class="pq-adj">${rot(u.adjud)}<table><thead><tr><th scope="col"><br></th><th scope="col">01</th><th scope="col">02</th><th scope="col">03</th><th scope="col"><br></th></tr></thead><tbody>${linhas}</tbody></table>
          <p class="pq-leg" aria-hidden="true"><span><i class="pq-casa derruba"></i>${esc(u.topples)}</span><span><i class="pq-casa"></i>${esc(u.notTopples)}</span></p>
          <p class="pq-nota">${esc(Q.julgadoresNota)}</p></div>
        <p class="pq-estado" data-at="8"><b class="${lt.estado}">${esc(u.estado[lt.estado])}</b><span>${esc(conv ? u.converge : u.diverge)}</span></p>`;
      return {
        html: cena(corpo, minuta(false, lt.trecho)),
        beats: [f.ms, 1500, 560, 560, 560, 560, 560, 560, i === 2 ? 2600 : 2600], faces: Array(9).fill("ia"), alvo: true
      };
    }
    const E = Q.encaminhamento, f = fala(E.ia);
    const est = Q.lentes.map((l) => `<tr><th scope="row">${esc(l.nome)}</th><td>J1 ${l.julgadores[0].filter(Boolean).length}/3</td><td>J2 ${l.julgadores[1].filter(Boolean).length}/3</td><td><b class="${l.estado}">${esc(u.estado[l.estado])}</b></td></tr>`).join("");
    corpo = `${rot(`${u.underFire} | ${u.result}`)}<h2>${esc(E.nome)}</h2>${rot(`${u.ai} | TROIA`, true)}${f.html}
      <div class="pq-est" data-at="1">${rot(u.stability)}<table><tbody>${est}</tbody></table></div>
      <p class="pq-dist" data-at="1">${esc(E.distincao)}</p>
      <div class="pq-hu" data-at="2">${rot(u.human)}<p>${esc(E.humano)}</p></div>
      <p class="pq-nota" data-at="3">${esc(Q.fimNota)}</p>`;
    return { html: cena(corpo, minuta(false, null)), beats: [f.ms, 1800, 2200, 6000], faces: ["ia", "ia", "humano", "humano"] };

    function cena(c, folha) {
      return `<div class="pq"><div class="pq-borda" aria-hidden="true"></div>
        <div class="pq-meio"><figure class="pq-folha"><figcaption class="pt-rot">${esc(u.tDoc)}</figcaption><div class="pq-pag" lang="pt-BR">${folha}</div></figure>
        <section class="pq-lente"><nav class="pq-indice" aria-label="${esc(en ? "TROIA steps" : "Etapas da TROIA")}"><div class="pq-salto" aria-hidden="true">${tab}</div><ol>${lista}</ol></nav>${c}</section></div>
        <div class="pq-borda" aria-hidden="true"></div></div>`;
    }
  }

  /* ---------- motor ---------- */
  const telemetry=(kind,id,mode,module)=>window.dispatchEvent(new CustomEvent("arco:demo-analytics",{detail:{kind,id,mode,module}}));
  function desenha(p, pleno) {
    const { cap, i } = T[p];
    if (fim && pleno) pausaManual = true;
    pos = p; k = 0; t = 0; fim = false;
    const c = cap === "ATRIO" ? atrio(i) : cap === "RATIO" ? ratio(i) : troia(i);
    beats = c.beats; faces = c.faces;
    raiz.dataset.cap = cap.toLowerCase();
    $(".pt-simb").src = SIMB[cap];
    $(".pt-wm").innerHTML = WM[cap];
    $(".pt-linha").textContent = cap === "ATRIO" ? u.aLinha : cap === "RATIO" ? u.rLinha : u.tLinha;
    raiz.querySelectorAll(".pt-percurso button").forEach((b) => { if (b.dataset.cap === cap) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    $(".pt-etapa").textContent = `${u.step} ${i + 1} / ${total(cap)}`;
    campo.innerHTML = c.html;
    $(".pt-sr").textContent = `${cap} ${$(".pt-campo h2")?.textContent || ""}`;
    raiz.classList.toggle("pleno", !!pleno);
    if (pleno) { k = beats.length; aplica(); face("ia"); } else aplica();
    rotulo();
  }
  function aplica() {
    campo.querySelectorAll("[data-at]").forEach((el) => el.classList.toggle("on", +el.dataset.at <= k));
    campo.querySelectorAll("[data-ate]").forEach((el) => el.classList.toggle("off", +el.dataset.ate <= k));
    const vez = faces[Math.min(k, faces.length - 1)] || "ia";
    raiz.dataset.vez = vez;
    if (!raiz.classList.contains("pleno")) face(vez);
    const alvo = campo.querySelector(".pt-alvo.on");
    if (alvo && !alvo.dataset.visto) { alvo.dataset.visto = "1"; leva(alvo); }
    if (raiz.classList.contains("pleno") && campo.querySelector(".pt-alvo")) leva(campo.querySelector(".pt-alvo"));
  }
  function leva(el) { // a folha rola até o trecho, dentro do próprio quadro
    const box = el.closest(".pq-pag, .pr-folha");
    if (!box) return;
    const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - box.clientHeight * 0.3;
    box.scrollTo({ top: Math.max(0, top), behavior: reduz || raiz.classList.contains("pleno") ? "auto" : "smooth" });
  }
  function face(v) { if (v !== faceAtual) { faceAtual = v; sinalizaFace?.(v); } }
  function rotulo() {
    const txt = fim ? u.restart : pausaManual ? u.resume : u.pause;
    const icon = fim ? ICON.restart : pausaManual ? ICON.play : ICON.pause;
    tog.innerHTML = `${icon}<span>${esc(txt.replace(/^[^\p{L}]+/u, ""))}</span>`;
    raiz.classList.toggle("pausado", !tocando);
  }
  function sincroniza() {
    tocando = !(fim || pausaManual || retomaEm || foraDaVista || document.hidden);
    if (tocando && raiz.classList.contains("pleno")) desenha(pos, false);
    else rotulo();
  }
  function limpaPausaCursor() {
    retomaEm = 0;
    contagem.textContent = "";
    avisoPausa.textContent = "";
    raiz.removeAttribute("data-pausa-cursor");
  }
  function contaRetomada() {
    if (!retomaEm) return;
    const restante = retomaEm - performance.now();
    if (restante <= 0) {
      limpaPausaCursor();
      sincroniza();
      return;
    }
    const n = Math.ceil(restante / 1000);
    const texto = n <= 3 ? retomaTexto(n) : "";
    if (contagem.textContent !== texto) contagem.textContent = texto;
  }
  function tique() {
    contaRetomada();
    if (!tocando) return;
    if (esperaTransicao) {
      esperaTransicao.restante -= INTERVALO;
      if (esperaTransicao.restante <= 0) liberaTransicao(true);
      return;
    }
    if (ocupado) return;
    t += INTERVALO;
    if (t < beats[k]) return;
    t = 0; k += 1;
    if (k < beats.length) { aplica(); return; }
    if (pos === T.length - 1) { fim = true; tocando = false; rotulo(); telemetry('complete','terminal','automatic','troia'); return; }
    vai(pos + 1);
  }
  async function vai(p, { pleno = !tocando, manual = false } = {}) {
    if (ocupado) return;
    p = Math.max(0, Math.min(T.length - 1, p));
    const inicio = !campo.firstElementChild;
    const registra = () => telemetry('progress','phase-'+p,manual?'manual':'automatic',T[p].cap.toLowerCase());
    if ((inicio || T[p].cap !== T[pos].cap) && !pleno) {
      ocupado = true;
      raiz.classList.add("coberto");
      if (!await cobre(inicio ? null : T[pos].cap, T[p].cap)) return;
      desenha(p, false);
      registra();
      if (!await espera(reduz ? 700 : 1000)) return;
      $(".pt-abre").classList.replace("vai", "sai");
      if (!await espera(reduz ? 0 : 420)) return;
      $(".pt-abre").className = "pt-abre";
      raiz.classList.remove("coberto");
      ocupado = false;
      return;
    }
    desenha(p, pleno);
    registra();
  }
  function espera(ms) {
    if (!ms) return Promise.resolve(true);
    return new Promise((resolve) => { esperaTransicao = { restante: ms, resolve }; });
  }
  function liberaTransicao(concluida) {
    const { resolve } = esperaTransicao;
    esperaTransicao = null;
    resolve(concluida);
  }
  async function cobre(de, para) {
    const ov = $(".pt-troca"), ab = $(".pt-abre");
    if (de && !reduz) {
      ov.className = `pt-troca ${de.toLowerCase()}-${para.toLowerCase()}`;
      void ov.offsetWidth;
      ov.classList.add("vai");
      if (!await espera(de === "RATIO" && para === "TROIA" ? 760 : 560)) return false;
    }
    ab.dataset.cap = para.toLowerCase();
    ab.innerHTML = `<p class="pt-wm">${WM[para]}</p><p class="pt-linha">${esc(para === "ATRIO" ? u.aLinha : para === "RATIO" ? u.rLinha : u.tLinha)}</p>`;
    ab.className = "pt-abre vai";
    ov.className = "pt-troca";
    return true;
  }

  /* ---------- eventos ---------- */
  raiz.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || !raiz.contains(b)) return;
    if (b.dataset.ir) return vai(+b.dataset.ir, { pleno: !tocando, manual: true });
    if (b.dataset.cap) return vai(primeiro(b.dataset.cap), { pleno: !tocando, manual: true });
    const ac = b.dataset.ac;
    if (ac === "close") return fecha();
    if (ac === "back") return vai(pos - 1, { pleno: !tocando, manual: true });
    if (ac === "fwd") return vai(pos + 1, { pleno: !tocando, manual: true });
    if (ac === "toggle") alterna();
  });
  function alterna() {
    if (fim) {
      telemetry('restart','restart','manual','atrio');
      fim = false;
      sincroniza();
      return vai(0, { pleno: false, manual: true });
    }
    pausaManual = !pausaManual;
    limpaPausaCursor();
    cursor = null;
    sincroniza();
  }
  raiz.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); fecha(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); vai(pos + 1, { pleno: !tocando, manual: true }); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); vai(pos - 1, { pleno: !tocando, manual: true }); }
    else if (e.key === " " && !e.target.closest("button")) { e.preventDefault(); alterna(); }
  });
  /* Pausa de leitura: só deslocamento do mouse ou trackpad dentro do player. */
  const ponto = ({ clientX, clientY }) => [clientX, clientY];
  raiz.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") cursor = ponto(e); });
  raiz.addEventListener("pointerleave", () => { cursor = null; });
  raiz.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || pausaManual || fim || foraDaVista || document.hidden) return;
    const [x, y] = ponto(e);
    if (!cursor) { cursor = [x, y]; return; }
    if (Math.hypot(x - cursor[0], y - cursor[1]) < LIMIAR_CURSOR_PX) return;
    cursor = [x, y];
    const jaPausado = retomaEm > 0;
    retomaEm = performance.now() + RETOMADA_MS;
    if (jaPausado) {
      contagem.textContent = "";
      return;
    }
    raiz.setAttribute("data-pausa-cursor", "");
    avisoPausa.textContent = pausaTexto;
    sincroniza();
  }, { passive: true });
  const io = new IntersectionObserver(([ent]) => {
    foraDaVista = ent.intersectionRatio < 0.3;
    sincroniza();
  }, { threshold: [0, 0.3, 0.6, 1] });
  io.observe(raiz);
  const vis = () => {
    cursor = null;
    contaRetomada();
    sincroniza();
  };
  document.addEventListener("visibilitychange", vis);

  /* ---------- início ---------- */
  const cap0 = CAPS.find((c) => c.toLowerCase() === String(inicio || "").toLowerCase()) || "ATRIO";
  pos = primeiro(cap0);
  sincroniza();
  vai(pos, { pleno: false });
  relogio = setInterval(tique, INTERVALO);
  raiz.focus({ preventScroll: true });

  return {
    foca() { raiz.focus({ preventScroll: true }); },
    destroi() {
      clearInterval(relogio);
      if (esperaTransicao) liberaTransicao(false);
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      css.remove();
      sup.replaceChildren();
    }
  };
}
