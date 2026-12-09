/* GERADO por i18n/build.mjs a partir de arco-home.js | não editar à mão. */
/* ==========================================================================
   ARCO — home
   --------------------------------------------------------------------------
   1) ajuste tipográfico: nome, tese e títulos ocupam a largura exata do bloco;
   2) retícula: fileiras em múltiplos de --row, painel em quadrados inteiros;
   3) navegação interna: painéis e vistas;
   4) Lastro: índice relacional (competência → termo → evidência) e busca;
   5) Rastro: abas (índice, finalização, fila) e tags de leitura do índice;
   7) hero: o feixe (feixes e esteira) e o cordão recolhido durante o hero.
   A casca (cordão, views, histórico) continua em arco-shell.js.
   ========================================================================== */
(() => {
  "use strict";
  const home = document.getElementById("hm");
  if (!home) return;
  const heroRoot = document.getElementById("autoria");
  const panels = [heroRoot, ...home.querySelectorAll(".hm-panel")].filter(Boolean);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stacked = matchMedia("(max-width:900px)");

  /* ---------- medida da fileira (--row resolvido em px) ---------- */
  const probe = document.createElement("div");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText = "position:absolute;left:0;top:0;width:0;height:var(--row);visibility:hidden;pointer-events:none";
  home.appendChild(probe);
  const rowPx = () => probe.getBoundingClientRect().height || 64;

  /* ---------- 1. ajuste tipográfico ----------
     O bloco recebe o corpo que faz a linha mais longa caber exatamente na sua
     largura útil. Blocos do mesmo grupo (os títulos) usam um único corpo: o do
     mais longo, para que unidades equivalentes tenham a mesma escala. */
  const fitted = [...home.querySelectorAll("[data-fit]")];
  function fit(){
    fitted.forEach(el => el.style.removeProperty("font-size"));
    const groups = new Map();
    fitted.forEach(el => {
      const lines = [...el.querySelectorAll(".hm-fit")];
      if (!lines.length) return;
      const cs = getComputedStyle(el);
      const room = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const widest = Math.max(...lines.map(l => l.getBoundingClientRect().width));
      if (!(room > 0 && widest > 0)) return;
      const ratio = room / widest;
      const key = el.dataset.fit || el;
      const g = groups.get(key) || {ratio:Infinity, els:[]};
      g.ratio = Math.min(g.ratio, ratio);
      g.els.push([el, parseFloat(cs.fontSize)]);
      groups.set(key, g);
    });
    groups.forEach(({ratio, els}) => els.forEach(([el, size]) => {
      el.style.fontSize = (size * ratio * .995).toFixed(2) + "px";
    }));
  }

  /* ---------- retícula ancorada na base do hero ----------
     O hero ocupa a altura útil da tela, com os blocos na base. A origem da
     retícula visível desce o resto da divisão dessa altura pelo quadrado
     (--ret-y): uma linha cai na base do hero, e os painéis seguintes, em
     quadrados inteiros, seguem sobre as linhas. */
  let retY = 0, lastHero = 0;
  const heroH = () => heroRoot?.getBoundingClientRect().height || 0;
  function ancora(){
    const h = heroH();
    lastHero = h;
    retY = 0; // origem do corpo = costura da hero
    home.style.setProperty("--ret-y", retY.toFixed(2) + "px");
  }

  /* ---------- 2. retícula: fileiras em múltiplos de --row ---------- */
  function snap(panel){
    panel.style.gridTemplateRows = "";
    panel.style.paddingBottom = "";
    /* o hero tem a altura da tela, não de quadrados: a retícula é que se
       ancora na base dele (ancora) */
    if (panel.classList.contains("hm-autoria")) return;
    const r = rowPx();
    /* o painel fecha num número inteiro de quadrados: no desktop a fileira é
       meio quadrado, então o total de fileiras precisa ser par */
    const perCell = stacked.matches ? 1 : 2;
    if (getComputedStyle(panel).display !== "grid"){
      /* painel sem grade (o hero no celular): completa o último quadrado */
      const h = panel.getBoundingClientRect().height, q = r * perCell;
      panel.style.paddingBottom = (parseFloat(getComputedStyle(panel).paddingBottom) + Math.ceil((h - 1) / q) * q - h) + "px";
      return;
    }
    const tracks = getComputedStyle(panel).gridTemplateRows.split(/\s+/).map(parseFloat).filter(n => n > 0);
    if (!tracks.length) return;
    const units = tracks.map(t => Math.max(1, Math.ceil((t - 1) / r)));
    const sum = units.reduce((a, b) => a + b, 0);
    /* a fileira que completa o quadrado: a última, ou a que o painel indicar
       (data-sobra, 1 = primeira), para que uma faixa no pé não cresça */
    const sobra = Math.min(units.length, Math.max(1, +panel.dataset.sobra || units.length)) - 1;
    if (sum % perCell) units[sobra] += perCell - (sum % perCell);
    panel.style.gridTemplateRows = units.map(u => u * r + "px").join(" ");
  }
  const snapAll = () => panels.forEach(snap);
  /* um quadro que muda de altura sozinho (a partitura do ECHO) pede ao seu
     painel que volte a fechar em quadrados inteiros */
  document.addEventListener("arco:medida", e => {
    const p = e.target.closest?.(".hm-panel");
    if (p) snap(p);
  });

  /* ---------- frentes: distinções em alternância ----------
     Cada frente traz, na primeira coluna, a distinção do projeto que a prova.
     Onde há mais de uma (Legal Engineering: ATRIO, RATIO, TROIA), sem JS a
     série aparece inteira; com JS, uma por vez, trocando a cada 3,5 s; para
     sob o ponteiro ou o foco, com a aba escondida e com movimento reduzido.
     Quem escolhe numa tag assume: a troca para e só volta depois de um bom
     tempo (ESPERA). Na linha do ATRIO, a linha inteira acompanha a vez:
     símbolo, marca, método e números (.hm-st). */
  const ESPERA = 45000;
  const MODULOS = {ratio:"RATIO", troia:"TROIA"};
  home.querySelectorAll(".hm-ds").forEach(ds => {
    const itens = [...ds.querySelectorAll(".hm-d")];
    /* no feixe v3 o seletor fica acima do O quê?, fora da distinção */
    const sel = ds.querySelector(".hm-ds__sel") || ds.closest(".hm-fr__c")?.querySelector(".hm-ds__sel");
    const botoes = sel ? [...sel.querySelectorAll("button")] : [];
    if (itens.length < 2 || botoes.length !== itens.length) return;
    const linha = ds.closest(".hm-fr__r");
    const elo = linha && linha.querySelector(".hm-fr__elo");
    const eloTag = elo && elo.querySelector(".hm-chip--mod");
    const estados = linha ? [...linha.querySelectorAll(".hm-st")] : [];
    const demanda = linha?.closest(".hm-fr__beam")?.querySelector(".hm-demand");
    const perguntas = demanda ? [...demanda.querySelectorAll(".hm-demand__q[data-proj]")] : [];
    const porProjeto = itens.map(el => perguntas.filter(q => q.dataset.proj === el.dataset.proj));
    const sincroniza = perguntas.length > 0 && porProjeto.every(p => p.length > 0);
    const proxima = itens.map(() => 0);
    let atual = 0, timer = 0, volta = 0, escolhido = false, sobre = false, foco = false;
    const mostra = (k, pergunta) => {
      atual = k;
      const proj = itens[k].dataset.proj || "";
      ds.dataset.proj = proj;
      if (linha) linha.dataset.vez = proj;
      itens.forEach((el, n) => el.classList.toggle("is-on", n === k));
      botoes.forEach((b, n) => b.setAttribute("aria-pressed", String(n === k)));
      estados.forEach(el => el.classList.toggle("is-on", el.dataset.proj === proj));
      if (sincroniza){
        const grupo = porProjeto[k];
        const q = pergunta || grupo[proxima[k] % grupo.length];
        proxima[k] = (grupo.indexOf(q) + 1) % grupo.length;
        perguntas.forEach(el => {
          const on = el === q;
          el.classList.toggle("is-current", on);
          el.setAttribute("aria-hidden", String(!on));
        });
        demanda.setAttribute("aria-label", q.textContent);
        demanda.dispatchEvent(new CustomEvent("arco:demanda"));
      }
      if (elo){
        const mod = MODULOS[proj];
        if (mod) eloTag.textContent = mod;
        elo.dataset.on = String(!!mod);
      }
    };
    const para = () => { clearInterval(timer); timer = 0; };
    const roda = () => {
      para();
      if (reduce || escolhido || sobre || foco || document.hidden) return;
      timer = setInterval(() => {
        if (demanda?.getAttribute("aria-expanded") === "true" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        if (sincroniza && !alvo.getClientRects().length) return;
        mostra((atual + 1) % itens.length);
      }, (sincroniza || estados.length) ? 9000 : 3500);
    };
    botoes.forEach((b, n) => b.addEventListener("click", () => {
      escolhido = true; para(); mostra(n);
      clearTimeout(volta);
      volta = setTimeout(() => { escolhido = false; roda(); }, ESPERA);
    }));
    /* a pausa vale para a linha inteira da frente: ler a área ou o elo não
       deixa a distinção trocar */
    const alvo = sincroniza ? linha.closest(".hm-fr__beam") : (linha || ds);
    alvo.addEventListener("pointerenter", e => {
      if (e.pointerType === "touch") return;
      sobre = true; para();
    });
    alvo.addEventListener("pointerleave", e => {
      if (e.pointerType === "touch") return;
      sobre = false; roda();
    });
    alvo.addEventListener("focusin", e => {
      foco = e.target.matches(":focus-visible"); if (foco) para();
    });
    alvo.addEventListener("focusout", e => {
      if (alvo.contains(e.relatedTarget)) return;
      foco = false; roda();
    });
    if (sincroniza) demanda.addEventListener("arco:demanda-avanca", e => {
      const i = perguntas.findIndex(q => q.classList.contains("is-current"));
      const q = perguntas[(i + e.detail + perguntas.length) % perguntas.length];
      const k = itens.findIndex(el => el.dataset.proj === q.dataset.proj);
      if (k >= 0) mostra(k, q);
    });
    document.addEventListener("visibilitychange", roda);
    ds.classList.add("is-alt");
    sel.hidden = false;
    mostra(0);
    roda();
  });

  /* ---------- Rastro: abas de leitura e tags do índice ----------
     Sem JS, índice, finalização e fila descem em sequência e o índice fica
     inteiro. Com JS, as três partes viram abas (setas trocam de aba) e as
     tags deixam opaco, no índice, o que não é da leitura escolhida. */
  const rastro = home.querySelector(".hm-rastro");
  if (rastro){
    const tabs = [...rastro.querySelectorAll('[role="tab"]')];
    const panes = tabs.map(t => document.getElementById(t.getAttribute("aria-controls")));
    if (tabs.length && panes.every(Boolean)){
      rastro.classList.add("is-tabbed");
      const pick = (i, focus) => {
        tabs.forEach((t, k) => {
          const on = k === i;
          t.setAttribute("aria-selected", String(on));
          t.tabIndex = on ? 0 : -1;
          panes[k].hidden = !on;
        });
        if (focus) tabs[i].focus();
        const meta = rastro.querySelector(".hm-ix__bar");
        if (meta) meta.hidden = tabs[i].id !== "rx-tab-ix";
        snap(rastro);
      };
      tabs.forEach((t, i) => {
        t.addEventListener("click", () => pick(i));
        t.addEventListener("keydown", e => {
          const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!d) return;
          e.preventDefault();
          pick((i + d + tabs.length) % tabs.length, true);
        });
      });
      pick(0);
    }
    /* A seta no fim da tabela mostra ou recolhe os indicadores adicionais. */
    rastro.querySelectorAll(".hm-ix__more button").forEach(b => b.addEventListener("click", () => {
      const t = b.closest("table");
      const aberto = !t.classList.contains("is-open");
      t.classList.toggle("is-open", aberto);
      b.setAttribute("aria-expanded", String(aberto));
      snap(rastro);
    }));
    const tabela = rastro.querySelector(".hm-ix");
    const tags = [...rastro.querySelectorAll(".hm-ix__tag")];
    tags.forEach(b => b.addEventListener("click", () => {
      tags.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      if (tabela) tabela.dataset.tag = b.dataset.tag;
    }));
    /* Ordenadores do índice: cada cabeçalho vira botão. A Figura ordena do
       maior para o menor dentro de cada espécie de número, nesta ordem:
       porcentagens, pontos percentuais, números, tempos. As demais colunas
       ordenam alfabeticamente; no empate, decide a coluna à esquerda, e assim
       por diante até a Figura. O segundo toque no mesmo cabeçalho devolve a
       ordem de repouso. A seta e os indicadores ocultos seguem como estão. */
    if (tabela && tabela.tBodies[0]){
      const corpo = tabela.tBodies[0];
      const mais = corpo.querySelector(".hm-ix__more");
      const linhas = [...corpo.rows].filter(r => r !== mais);
      linhas.forEach((r, i) => { r.dataset.ord = String(i); });
      const en = (document.documentElement.lang || "").toLowerCase().startsWith("en");
      const lingua = en ? "en" : "pt-BR";
      const num = t => Number(en ? t.replace(/,/g, "") : t.replace(/\./g, "").replace(",", "."));
      const figura = txt => {
        const t = txt.replace(/−/g, "-").replace(/\s+/g, " ").trim();
        let m;
        if ((m = t.match(/^([+-]?[\d.,]+)\s*%$/))) return [0, num(m[1])];
        if ((m = t.match(/^([+-]?[\d.,]+)\s*p\.?\s?p\.?$/i))) return [1, num(m[1])];
        if ((m = t.match(/^([\d.,]+)\s*(d|min|s)$/))) return [3, num(m[1]) * ({d:86400, min:60, s:1})[m[2]]];
        if ((m = t.match(/^([\d.,]+)\s+(?:de|of)\s+([\d.,]+)$/))) return [2, num(m[1]) + num(m[1]) / (num(m[2]) || 1) / 1e3];
        return [2, num(t)];
      };
      const texto = (r, c) => (r.cells[c]?.textContent || "").replace(/\s+/g, " ").trim();
      const cmp = (a, b, c) => {
        if (c === 0){
          const [ga, va] = figura(texto(a, 0)), [gb, vb] = figura(texto(b, 0));
          return ga - gb || vb - va || a.dataset.ord - b.dataset.ord;
        }
        return texto(a, c).localeCompare(texto(b, c), lingua, {numeric:true, sensitivity:"base"}) || cmp(a, b, c - 1);
      };
      const ths = [...tabela.tHead.rows[0].cells];
      let ativa = -1;
      const ordena = c => {
        ativa = ativa === c ? -1 : c;
        const ordem = ativa < 0 ? [...linhas].sort((a, b) => a.dataset.ord - b.dataset.ord)
                                : [...linhas].sort((a, b) => cmp(a, b, ativa));
        ordem.forEach(r => corpo.insertBefore(r, mais));
        ths.forEach((th, k) => {
          th.setAttribute("aria-sort", k !== ativa ? "none" : k === 0 ? "descending" : "ascending");
        });
        snap(rastro);
      };
      ths.forEach((th, c) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "hm-ix__ord";
        b.append(...th.childNodes);
        const seta = document.createElement("i");
        seta.setAttribute("aria-hidden", "true");
        b.append(seta);
        th.append(b);
        th.setAttribute("aria-sort", "none");
        b.addEventListener("click", () => ordena(c));
      });

      /* O cabeçalho preso sob o cordão volta ao papel cheio, para que as
         linhas que passam por baixo não se misturem a ele. */
      const cab = tabela.tHead;
      let pedido = 0;
      const prende = () => {
        pedido = 0;
        const t = tabela.getBoundingClientRect().top;
        const h = cab.rows[0].cells[0].getBoundingClientRect().top;
        tabela.classList.toggle("is-preso", h - t > 1);
      };
      addEventListener("scroll", () => { if (!pedido) pedido = requestAnimationFrame(prende); }, {passive:true, capture:true});
      prende();
    }
  }

  /* ---------- figura presa à retícula ----------
     ATRIO: como no hero do próprio ATRIO, o horizonte
     da esteira é travado num múltiplo inteiro da fileira e a base da esteira
     corre em oitavos da largura do campo. Sem JS, a figura fica no desenho
     estático, apenas sem esse travamento. */
  const f3 = n => n.toFixed(2);
  function lockFigures(){
    const r = rowPx();
    const atrio = home.querySelector(".hm-nv--atrio svg");
    if (atrio){
      const {width:W, height:H} = atrio.getBoundingClientRect();
      const light = atrio.querySelector(".hm-runway__light");
      const dark = atrio.querySelector(".hm-runway__dark");
      const mark = atrio.querySelector(".hm-atrio__mark");
      if (W > 0 && H > 0 && light && dark){
        const horizon = Math.max(r, Math.round((H * .61) / r) * r);
        const base = H - horizon, cx = W / 2, unit = W / 8, d0 = 2.2, max = 1.82;
        const rho = k => d0 / (d0 + k), x = (i, k) => f3(cx + (i - 4) * unit * k), y = k => f3(horizon + base * k);
        light.setAttribute("d", `M${f3(cx)},${f3(horizon)}L${x(8, max)},${y(max)}L${x(0, max)},${y(max)}Z`);
        const cells = [];
        for (let row = 0; row < 96; row++){
          const far = rho(row + 1);
          if (far > max) continue;
          const near = Math.min(rho(row), max);
          if (base * (near - far) < .35) break;
          for (let col = row % 2; col < 8; col += 2)
            cells.push(`M${x(col, near)},${y(near)}L${x(col + 1, near)},${y(near)}L${x(col + 1, far)},${y(far)}L${x(col, far)},${y(far)}Z`);
        }
        dark.setAttribute("d", cells.join(""));
        atrio.setAttribute("viewBox", `0 0 ${f3(W)} ${f3(H)}`);
        atrio.setAttribute("preserveAspectRatio", "none");
        if (mark){
          const size = Math.min(W * .135, (horizon - 8) * .9);
          mark.setAttribute("x", f3(W / 4));
          mark.setAttribute("y", f3(horizon - Math.max(10, W * .06)));
          mark.setAttribute("textLength", f3(W / 2));
          mark.style.fontSize = f3(size) + "px";
        }
      }
    }
  }

  /* ---------- 7. hero: o feixe ----------
     A mecânica é a da esteira do ATRIO (atrio.js: drawStaticRunway, draw,
     tick), levada a um ponto de fuga deslocado: o fim da esteira, onde as
     faixas se fecham num triângulo que faz as vezes de prisma. Unidades:
       c  = macrocoluna (largura / 8), a mesma de --cell;
       v  = c / 5, a unidade só visual da retícula de 40 colunas (--vu).
     O ponto de fuga pousa em (2c, horizonte); o horizonte fica a m·v da base (m
     inteiro), como o do ATRIO fica em múltiplos da unidade. As faixas da
     esteira são as colunas de v contadas a partir de x = 0: na base do hero,
     cada divisão longitudinal cai sobre uma linha da retícula, que continua
     pelos painéis abaixo. As transversais começam apenas na costura com
     o corpo: até lá, a luz branca conserva somente as faixas longitudinais.
     Abertura (uma vez): os feixes entram pela esquerda até a ponta da esteira;
     o branco nasce dela, já dividido em faixas. Movimento reduzido: desenho
     final imediato. O laço termina com a abertura. */
  const feixe = (() => {
    const hero = heroRoot;
    const svg = hero && hero.querySelector(".hm-feixe__svg");
    if (!svg) return null;
    const luz = svg.querySelector(".hm-feixe__luz");
    const faixas = svg.querySelector(".hm-feixe__faixas:not(.hm-feixe__faixas--maior)");
    const faixasM = svg.querySelector(".hm-feixe__faixas--maior");
    const maior = j => ((j % 5) + 5) % 5 === 0;     /* linha de macrocoluna */
    const cores = [...svg.querySelectorAll(".hm-feixe__cor")];
    const id = hero.querySelector(".hm-feixe__id");
    const txt = hero.querySelector(".hm-feixe__txt");
    const nomeEl = hero.querySelector(".hm-name");
    const fitLine = nomeEl && nomeEl.querySelector(".hm-fit");
    const linhas = fitLine ? [...fitLine.querySelectorAll(".hm-feixe__l")] : [];
    const alto = matchMedia("(max-aspect-ratio:10/11)");
    const anima = !reduce;
    const T = {cor:[0, 760], luz:[520, 820]};
    const fim = Math.max(T.cor[0] + T.cor[1], T.luz[0] + T.luz[1]);
    const MAX = 1.82; // projeção excedente do ATRIO
    const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(1 - u, 3);
    const p2 = n => n.toFixed(2);
    const geo = n => String(n);
    let G = null, K = 1, KS = 1, t0 = 0, loop = 0, visivel = true, abertura = anima, estatico = "";

    /* baseline do nome: sonda de largura zero, como em raiseTitles, na
       última linha */
    let bl = null;
    if (fitLine){
      bl = document.createElement("span");
      bl.setAttribute("aria-hidden", "true");
      bl.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
      (linhas[linhas.length - 1] || fitLine).append(bl);
    }

    /* o nome ocupa a largura exata do seu bloco, como os títulos (fit):
       numa linha na composição larga; em duas na alta, pela mais longa, sem
       passar de 8,5% da altura da tela */
    function ajustaNome(largo){
      if (!nomeEl || !fitLine) return;
      nomeEl.style.removeProperty("font-size");
      const room = nomeEl.clientWidth;
      const els = largo || !linhas.length ? [fitLine] : linhas;
      const widest = Math.max(...els.map(l => l.getBoundingClientRect().width));
      if (!(room > 0 && widest > 0)) return;
      let fs = parseFloat(getComputedStyle(nomeEl).fontSize) * room / widest * .995;
      if (!largo) fs = Math.min(fs, innerHeight * .085);
      nomeEl.style.fontSize = p2(fs * K) + "px";
    }

    /* Alinhamento medido após as fontes: fim de Portfólio = início da ficha.
       As três frentes mantêm uma só linha e cedem de corpo apenas se preciso. */
    function ajustaIdentidade(largo){
      if (!txt) return;
      txt.style.removeProperty("--hm-identity-offset");
      txt.style.removeProperty("--hm-headline-size");
      if (!largo) return;
      const anchor = txt.querySelector(".hm-feixe__tag-anchor");
      const contact = txt.querySelector(".hm-canal dt");
      const fr = txt.querySelector(".hm-feixe__fr");
      if (anchor && contact){
        const offset = contact.getBoundingClientRect().left - anchor.getBoundingClientRect().right;
        txt.style.setProperty("--hm-identity-offset", `${offset}px`);
      }
      if (!fr) return;
      const items = [...fr.querySelectorAll(".hm-feixe__f")];
      if (!items.length) return;
      const gap = parseFloat(getComputedStyle(fr).columnGap) || 0;
      const room = fr.getBoundingClientRect().width - gap * (items.length - 1);
      const demand = items.reduce((sum, el) => sum + el.getBoundingClientRect().width, 0);
      if (room > 0 && demand > room){
        const fs = parseFloat(getComputedStyle(items[0]).fontSize);
        txt.style.setProperty("--hm-headline-size", `${fs * room / demand * .995 / KS}px`);
      }
    }

    /* Quando o texto não cabe (na composição larga, o bloco sobe além do
       alto do hero; na alta, empurra a esteira abaixo do mínimo de 6v),
       o texto cede, e só então. Na larga, o bloco primeiro se alarga para a
       direita (data-aperto); depois o nome e os respiros cedem pelo fator K
       (--hm-k, até 0,5), e os corpos menores, só uma fração dele (KS,
       --hm-ks, 0,8), para que frentes, síntese e contatos sigam legíveis;
       só em telas mínimas estes descem até 0,6. */
    function mede(){
      K = 1; KS = 1;
      hero.removeAttribute("data-aperto");
      for (let i = 0; i < 8; i++){
        if (txt){
          txt.style.setProperty("--hm-k", K.toFixed(3));
          txt.style.setProperty("--hm-ks", KS.toFixed(3));
        }
        const sobra = arma();
        if (!sobra || !(sobra.falta > .5)) break;
        if (sobra.largo && !hero.hasAttribute("data-aperto")){
          hero.setAttribute("data-aperto", "");
          continue;
        }
        if (K > .5){
          K = Math.max(.5, K * Math.max(.75, (sobra.h - sobra.falta * 1.6) / sobra.h));
          KS = 1 - (1 - K) * .4;
        } else if (KS > .6){
          /* último recurso, em telas mínimas: os corpos menores cedem também */
          KS = Math.max(.6, KS * Math.max(.85, (sobra.h - sobra.falta * 2) / sobra.h));
        } else break;
      }
    }

    function folga(){
      if (!G || !txt) return null;
      const pri = txt.firstElementChild, ult = txt.lastElementChild;
      if (!pri || !ult) return null;
      const top = hero.getBoundingClientRect().top;
      const ini = pri.getBoundingClientRect().top - top;
      const fundo = ult.getBoundingClientRect().bottom - top;
      if (G.largo){
        const lang = hero.querySelector(".hm-feixe__lang");
        const teto = Math.max(G.v * 2, lang ? lang.getBoundingClientRect().bottom - top + G.v : 0);
        return {falta: teto - ini, h: fundo - ini, largo: true};
      }
      return {falta: fundo - (G.H - 8 * G.v), h: fundo - ini, largo: false};
    }

    function arma(){
      const largo = !alto.matches;
      if (txt) txt.style.transform = "";
      ajustaIdentidade(largo);
      ajustaNome(largo);
      const {width: W, height: H} = svg.getBoundingClientRect();
      if (!(W > 0 && H > 0)){ G = null; return null; }
      const c = home.getBoundingClientRect().width / 8, v = c / 5;
      let m = Math.max(6, Math.round((largo ? .5 : .36) * H / v));
      /* na composição alta, o horizonte desce, em v inteiros, até ficar
         pelo menos 2v abaixo do texto */
      if (!largo && txt && txt.lastElementChild){
        const fundo = txt.lastElementChild.getBoundingClientRect().bottom - hero.getBoundingClientRect().top;
        m = Math.max(6, Math.min(m, Math.floor((H - fundo - 2 * v) / v)));
      }
      const D = m * v, py = H - D, px = 2 * c;
      /* Os dois raios extremos encontram exatamente os vértices da base.
         A extensão além da hero é recortada, como no ATRIO. */
      const kR = 40;
      const xL = 0, xR = kR * v;
      const Ye = H;
      const g = 1;                                    /* espessura na base: a da retícula */
      G = {W, H, c, v, m, D, px, py, xL, xR, kR, Ye, g, largo};
      hero.style.setProperty("--hz", p2(py) + "px");
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      estatico = "";
      nome();
      return folga();
    }

    /* O bloco inteiro sobe: sua base deve ficar acima da diagonal branca
       no eixo mais à esquerda do texto. O horizonte não se move. */
    function nome(){
      if (!txt) return;
      txt.style.transform = "";
      if (id) id.style.transform = "";
      if (!G || !G.largo) return;
      const origin = svg.getBoundingClientRect();
      const blocks = [id, txt.querySelector(".hm-feixe__fr"), txt.querySelector(".hm-feixe__bio"), txt.querySelector(".hm-canal")].filter(Boolean);
      const rects = blocks.map(el => el.getBoundingClientRect());
      const shift = Math.max(2*G.v, ...rects.map(r => {
        const left = r.left-origin.left;
        const edge = G.py + G.D * Math.max(0, Math.min(1, (left-G.px)/(G.xR-G.px)));
        return r.bottom-origin.top-edge+G.v;
      }));
      txt.style.transform = `translateY(-${shift}px)`;
    }

    /* um ponto da borda esquerda (x = 0, altura y), prolongado para fora da
       tela sobre a linha que vai ao ponto de fuga: as bordas não deixam frestas */
    const fora = y => p2(y + (y - G.py) * 2 / G.px);

    function desenhaEstatico(t){
      const {H, v, px, py, xL, xR, kR, Ye, g} = G;
      /* 1. os nove feixes, contíguos: cada um vai do seu topo até o fim do
         leque, e o seguinte o cobre; assim a junta é cor sobre cor */
      const fx = px * ease((t - T.cor[0]) / T.cor[1]);
      const yOf = j => Ye * j / 9;
      cores.forEach((path, j) => {
        if (fx <= 0){ path.setAttribute("d", ""); return; }
        const a = yOf(j), atx = y => p2(y + (py - y) * fx / px);
        path.setAttribute("d", `M-2,${fora(a)}L${p2(fx)},${atx(a)}L${p2(fx)},${atx(Ye)}L-2,${fora(Ye)}Z`);
      });
      /* 2. o branco nasce do ponto de fuga: alcance k de 0 a 1 */
      const k = ease((t - T.luz[0]) / T.luz[1]);
      const alcance = k < 1 ? k : MAX;
      if (k <= 0){ luz.setAttribute("d", ""); faixas.setAttribute("d", ""); faixasM?.setAttribute("d", ""); }
      else {
        const at = (x, y) => `${geo(px + (x - px) * alcance)},${geo(py + (y - py) * alcance)}`;
        luz.setAttribute("d", `M${geo(px)},${geo(py)}L${at(xR, H)}L${at(xL, H)}Z`);
        /* divisões longitudinais: do ponto de fuga até x = j·v na base, largura g
           na base e proporcional à profundidade (triângulo com vértice no
           ponto de fuga). A borda esquerda não leva divisão: é a junta com as cores */
        const d = [], dM = [];
        for (let j = 0; j < kR; j++){
          const tri = `M${geo(px)},${geo(py)}L${at(j * v, H)}L${at(j * v + g, H)}Z`;
          d.push(tri);
          if (maior(j)) dM.push(tri);
        }
        faixas.setAttribute("d", d.join(""));
        faixasM?.setAttribute("d", dM.join(""));
      }
    }

    function quadro(now){
      loop = 0;
      if (!G) return;
      if (!t0) t0 = now;
      const t = abertura ? now - t0 : Infinity;
      if (t >= fim) abertura = false;
      const chave = abertura ? "" : "fim";
      if (abertura || estatico !== chave){ desenhaEstatico(t); estatico = chave; }
      if (abertura && visivel) loop = requestAnimationFrame(quadro);
    }
    const roda = () => { if (!loop && G && (abertura || estatico !== "fim")) loop = requestAnimationFrame(quadro); };

    /* o cordão: recolhido enquanto o hero está na tela */
    const html = document.documentElement;
    html.classList.add("hm-veu-on", "hm-veu");
    if ("IntersectionObserver" in window){
      new IntersectionObserver(([e]) => {
        visivel = e.isIntersecting;
        html.classList.toggle("hm-veu", visivel);
        if (visivel) roda();
      }, {threshold:0}).observe(hero);
    }
    document.addEventListener("visibilitychange", () => { if (!document.hidden && visivel) roda(); });

    return {
      mede(){ mede(); if (!anima || !abertura) estatico = ""; roda(); }
    };
  })();

  /* Retícula visual: 40 colunas e 5 fileiras por faixa, com uma única
     coordenada por traço. A largura integral mantém a costura com o hero.
     O SVG é fundo decorativo: não altera a grade nem recebe eventos. */
  let gridWidth = 0;
  function paintGrid(w){
    if (w === gridWidth) return;
    const c = w / 8, v = w / 40;
    const paths = { majorX: [], minorX: [], majorY: [], minorY: [] };
    const f = n => Number(n.toFixed(8));
    for (let j = 0; j < 40; j++){
      paths[j % 5 === 0 ? "majorX" : "minorX"].push(`M${f(j*v)} 0h1V${f(c)}h-1Z`);
    }
    for (let j = 0; j < 5; j++){
      paths[j === 0 ? "majorY" : "minorY"].push(`M0 ${f(j*v)}H${f(w)}v1H0Z`);
    }
    const path = (key, opacity) => `<path fill-opacity="${opacity}" d="${paths[key].join("")}"/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${f(w)}" height="${f(c)}" viewBox="0 0 ${f(w)} ${f(c)}" preserveAspectRatio="none" fill="#2C2C2C">${path("minorX", .06)}${path("majorX", .09)}${path("minorY", .06)}${path("majorY", .09)}</svg>`;
    home.style.setProperty("--hm-grid-svg", `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
    gridWidth = w;
  }
  let raf = 0, lastWidth = 0, lastRow = 0;
  function layout(force = false){
    raf = 0;
    const w = home.getBoundingClientRect().width;
    if (!(w > 0)) return;
    const unit = `${w / 8}px`;
    home.style.setProperty("--hm-shared-cell", unit);
    paintGrid(w);
    heroRoot?.style.setProperty("--hm-shared-cell", unit);
    const r = rowPx();
    if (!force && w === lastWidth && r === lastRow && Math.abs(heroH() - lastHero) < .5) return;
    lastWidth = w; lastRow = r;
    fit();
    scoreFit();
    snapAll();
    esSnap();
    ancora();
    feixe?.mede();
    lockFigures();
    alignTabs();
    raiseTitles();
  }
  /* ---------- linhas da retícula visível ----------
     A retícula visível é um quadrado de lado = largura / 8, contínuo desde o
     topo da home. Estas funções só pousam elementos nas suas linhas. */
  const cellPx = () => home.getBoundingClientRect().width / 8;
  /* altura medida a partir da origem da retícula, não do topo da home */
  const yIn = el => el.getBoundingClientRect().bottom - home.getBoundingClientRect().top - retY;

  /* a linha do seletor de Rastro desce até a próxima linha da retícula */
  function alignTabs(){
    const top = home.querySelector(".hm-rx__top");
    if (!top) return;
    top.style.marginTop = "";
    if (stacked.matches) return;
    const c = cellPx(), y = yIn(top) - 1;
    const alvo = Math.ceil((y - .5) / c) * c;
    if (alvo - y > .5){
      top.style.marginTop = (alvo - y) + "px";
      snap(top.closest(".hm-panel"));
    }
  }

  /* títulos sobem até a linha da retícula logo acima da sua linha de base,
     sem mexer no que vem abaixo (só transform). Em Rastro, as distinções
     de leitura ocupam a mesma faixa, à direita do título */
  function raiseTitles(){
    const c = cellPx();
    /* o nome não: no hero ele pousa sobre os blocos da base, com vão curto */
    home.querySelectorAll(".hm-title").forEach(t => {
      t.style.transform = "";
      /* a pergunta de demanda, logo abaixo do título da seção, sobe o mesmo
         tanto (em margem, para que a ficha suba junto) */
      const pergunta = t.closest(".hm-panel")?.querySelector(".hm-demand--proj");
      if (pergunta) pergunta.style.marginTop = "";
      if (stacked.matches) return;
      let base = t.querySelector(".hm-base");
      if (!base){
        base = document.createElement("span");
        base.className = "hm-base";
        base.setAttribute("aria-hidden", "true");
        base.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
        (t.querySelector(".hm-fit") || t).append(base);
      }
      const y = yIn(base);
      let alvo = Math.floor((y - 1) / c) * c;
      /* nunca acima do topo do próprio painel: se a linha de cima o tiraria
         do painel (a linha de base quase pousada na linha seguinte), desce
         até a seguinte */
      const painel = t.closest(".hm-panel");
      if (painel && t.getBoundingClientRect().top + (alvo - y) < painel.getBoundingClientRect().top) alvo += c;
      if (Math.abs(y - alvo) > .5){
        t.style.transform = `translateY(${alvo - y}px)`;
        if (pergunta) pergunta.style.marginTop = `${alvo - y - 12}px`;
      }
      const neq = painel?.querySelector(".hm-neq");
      if (neq) placeNeq(neq, t, alvo, c);
    });
  }

  /* Distinções de leitura do Rastro (Schibsted Grotesk 900, maiúsculas). L é a linha da retícula onde pousa o
     título. As quatro primeiras ficam na faixa do título, a primeira no
     mesmo lugar de sempre (0,86 quadrado acima de L); as duas últimas descem
     para a faixa de baixo, a penúltima a partir de L e a última terminando
     a 40% dessa faixa. Daí sai a altura das maiúsculas (h) com um vão
     ínfimo (g) entre as linhas; cada linha começa um passo mais longe do
     título, sem passar da borda da tela. */
  function placeNeq(neq, titulo, alvo, c){
    const itens = [...neq.children];
    if (!itens.length) return;
    const painel = neq.closest(".hm-panel");
    const pr = painel.getBoundingClientRect(), hr = home.getBoundingClientRect();
    const L = alvo - (pr.top - hr.top - retY);
    const T1 = L - c * .86;
    const g = c * .012;
    const h = (c * .4 - g) / 2;
    neq.style.setProperty("--neq-fs", (h / .7) + "px");
    const fs0 = parseFloat(getComputedStyle(itens[0]).fontSize);
    const cap = itens[0].getBoundingClientRect().height / fs0 || .7;
    let fs = h / cap;
    neq.style.setProperty("--neq-fs", fs + "px");
    const fit = titulo.querySelector(".hm-fit") || titulo;
    const x0 = fit.getBoundingClientRect().right - pr.left + c * .22;
    const limite = c * 8 - c * .12;
    let larg = itens.map(li => li.getBoundingClientRect().width);
    let passo = c * .32;
    larg.forEach((w, i) => { if (i) passo = Math.min(passo, (limite - x0 - w) / i); });
    const minimo = c * .05;
    if (passo < minimo){
      const k = Math.min(1, ...larg.map((w, i) => (limite - x0 - i * minimo) / w));
      fs *= k;
      neq.style.setProperty("--neq-fs", fs + "px");
      passo = minimo;
    }
    const hReal = itens[0].getBoundingClientRect().height;
    itens.forEach((li, i) => {
      const topo = i < 4 ? T1 + i * (hReal + g)
        : i === 4 ? L
        : L + c * .4 - hReal;
      li.style.top = topo + "px";
      li.style.left = (x0 + i * passo) + "px";
    });
  }

  /* Narro: a esteira (09/12/2026). Os fios dos interlúdios pousam numa
     linha da retícula: cada interlúdio ganha, no topo, a folga que leva o
     fio à próxima linha menor (um quinto do quadrado), de cima para baixo;
     depois o painel volta a fechar em quadrados inteiros. Movimento: cada
     fileira entra uma vez (equivalência da direita, gargalo a partir do
     trilho, fio da borda até o número) e permanece. */
  const narro = home.querySelector(".hm-narro");
  function esSnap(){
    if (!narro) return;
    const ins = [...narro.querySelectorAll("[data-es-in]")];
    if (!ins.length) return;
    ins.forEach(el => el.style.removeProperty("--es-snap"));
    snap(narro);
    const v = cellPx() / 5;
    if (!(v > 0)) return;
    const top0 = home.getBoundingClientRect().top + retY;
    ins.forEach(el => {
      const fio = el.querySelector(".hm-es__fio");
      if (!fio) return;
      const y = fio.getBoundingClientRect().top - top0;
      const d = Math.ceil((y - .5) / v) * v - y;
      el.style.setProperty("--es-snap", Math.max(0, d).toFixed(2) + "px");
    });
    snap(narro);
  }
  if (narro && !reduce && "IntersectionObserver" in window){
    const es = narro.querySelector(".hm-es");
    const alvos = es ? [...es.querySelectorAll(".hm-es__cab, .hm-es__st, [data-es-in]")] : [];
    if (alvos.length){
      es.classList.add("is-armed");
      let pintou = false;
      requestAnimationFrame(() => requestAnimationFrame(() => { pintou = true; }));
      const revelar = el => {
        if (pintou) el.classList.add("is-in");
        else requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-in")));
      };
      const esIo = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          revelar(entry.target);
          obs.unobserve(entry.target);
        });
      }, {threshold:0, rootMargin:"0px 0px -14% 0px"});
      alvos.forEach(el => esIo.observe(el));
    }
  }

  /* ---------- ECHO e CERNE: o quadro da vitrine ----------
     Folha de rosto, números e Explorar são da própria página, na vitrine
     (play.html?vitrine, cerne.html?vitrine). Aqui só se mede o quadro, pelo
     que a página expõe em window.vitrine: folha(), a altura da folha de
     rosto; conteudo(), a altura do que está aberto (0: ocupa a tela).
     Fechado, o quadro tem a altura exata da folha, para ficar perto da
     coluna de texto. Aberto (aviso ECHO_VITRINE ou CERNE_VITRINE, com estado
     diferente de "folha"), a altura útil da tela em fileiras inteiras: se o
     conteúdo não cabe, o quadro vira uma janela maior reduzida em escala,
     sem rolagem dentro dele; e, ao abrir, sobe ao alto da tela. No celular,
     o Explorar pede página inteira (data-explorar="pagina"), para não haver
     rolagem dentro da rolagem. Sem JS, valem as alturas do CSS.
     Ampliar: um botão ao lado do quadro (sobre ele, no celular), sempre à
     vista, põe a própria página em tela cheia sobre fundo escuro, sem
     recarregá-la (o quadro fica no lugar; só o iframe se fixa). Lá, nada se
     reduz em escala e o Explorar abre ali mesmo, também no celular. Esc
     (pedido "reduzir" da página, ou da home), o botão ou o fundo voltam. A
     página também pode pedir "ampliar" (o Montador do ECHO abre em tela cheia). */
  const railH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--rail-h")) || 0;
  const altura = () => {
    const r = rowPx(), util = innerHeight - railH();
    return Math.max(r * 4, Math.floor(util / r) * r);
  };
  const quadros = [...home.querySelectorAll(".hm-score")].map(score => {
    const quadro = score.querySelector(".hm-score__frame");
    if (!quadro) return null;
    const panel = score.closest(".hm-panel");
    const inTab = score.getAttribute("role") === "tabpanel";
    const vit = () => { try{ return quadro.contentWindow.vitrine || null; }catch(_){ return null; } };
    const mede = k => { try{ return Math.ceil(vit()?.[k]?.() || 0); }catch(_){ return 0; } };
    let aberto = false, amplo = false, inertes = [];
    const desescala = () => { quadro.style.width = quadro.style.height = quadro.style.transform = quadro.style.transformOrigin = ""; };
    const escala = () => {
      const util = altura(), largura = score.clientWidth;
      desescala();
      /* a página pode crescer o que mostra até caber na altura útil (ECHO) */
      try{ vit()?.ajusta?.(util); }catch(_){}
      let n = mede("conteudo");
      if (!n) return util;
      let s = Math.min(1, util / n);
      for (let i = 0; i < 2 && s < 1; i++){
        /* na janela mais larga o texto quebra menos: mede de novo */
        quadro.style.width = (largura / s) + "px";
        n = mede("conteudo") || n;
        s = Math.min(1, util / n);
      }
      quadro.style.width = (largura / s) + "px";
      quadro.style.height = n + "px";
      quadro.style.transformOrigin = "0 0";
      quadro.style.transform = s < 1 ? `scale(${s})` : "";
      return Math.ceil(n * s);
    };
    const fit = () => {
      if (score.hidden) return;
      if (amplo){ desescala(); delete quadro.dataset.explorar; return; }
      /* a folha é medida na largura do campo, nunca na janela escalada */
      if (stacked.matches || !aberto) desescala();
      const h = mede("folha");
      if (stacked.matches){
        score.style.removeProperty("--score-h");
        if (!inTab) quadro.dataset.explorar = "pagina";
        const height = inTab && aberto ? mede("conteudo") || altura() : h;
        if (height) score.style.setProperty("--vit-h", height + "px");
      } else {
        delete quadro.dataset.explorar;
        score.style.setProperty("--score-h", (aberto ? escala() : (h || altura())) + "px");
      }
      snap(panel);
    };
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "hm-amplia";
    botao.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="hm-amplia__mais" d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><path class="hm-amplia__menos" d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/></svg>';
    const rotulo = () => {
      const t = amplo ? "Collapse" : "Expand";
      botao.setAttribute("aria-label", t); botao.title = t;
      botao.setAttribute("aria-pressed", String(amplo));
    };
    rotulo();
    score.prepend(botao);
    /* em tela cheia, o resto da página fica inerte: o foco não sai do quadro */
    const isola = v => {
      inertes.forEach(el => { el.inert = false; });
      inertes = [];
      if (!v) return;
      for (let el = score; el && el !== document.body; el = el.parentElement)
        for (const irmao of el.parentElement.children)
          if (irmao !== el && !irmao.inert && irmao.tagName !== "SCRIPT"){ irmao.inert = true; inertes.push(irmao); }
    };
    const amplia = v => {
      if (v === amplo) return;
      amplo = v; rotulo();
      score.classList.toggle("is-amplo", v);
      document.documentElement.classList.toggle("hm-amplo", v);
      isola(v);
      /* no celular, ao reduzir, a página volta à folha de rosto: o quadro tem a altura dela */
      try{ quadro.contentWindow.postMessage({ type:"ARCO_AMPLIA", amplo:v, fecha:!v && stacked.matches }, location.origin); }catch(_){}
      fit();
      (v ? quadro : botao).focus({preventScroll:true});
    };
    botao.addEventListener("click", () => amplia(!amplo));
    score.addEventListener("click", e => { if (amplo && e.target === score) amplia(false); });
    quadro.addEventListener("load", () => { aberto = false; fit(); });
    if (inTab) panel.addEventListener("arco:tabchange", () => {
      if (score.hidden) snap(panel);
      else fit();
    });
    return { score, quadro, fit, amplia, amplo: () => amplo,
      abre: v => { const antes = aberto; aberto = v; fit(); return v && !antes && !amplo; } };
  }).filter(Boolean);
  let scoreFit = () => quadros.forEach(q => q.fit());
  if (quadros.length){
    addEventListener("message", e => {
      if (e.origin !== location.origin || !e.data || !/^[A-Z]+_VITRINE$/.test(e.data.type || "")) return;
      const q = quadros.find(x => x.quadro.contentWindow === e.source);
      if (!q || q.score.hidden) return;
      if (e.data.pedido === "reduzir"){ q.amplia(false); return; }
      if (e.data.pedido === "ampliar"){ q.amplia(true); return; }
      const topo = q.score.getBoundingClientRect().top;
      if (q.abre(e.data.estado !== "folha") && !stacked.matches){
        const y = q.score.getBoundingClientRect().top + scrollY - railH();
        scrollTo({top:y, behavior: reduce ? "auto" : "smooth"});
      } else if (!q.amplo()){
        /* o quadro fica onde estava: a ancoragem de rolagem do navegador, ao
           refazer as fileiras do painel, empurraria a página */
        const d = q.score.getBoundingClientRect().top - topo;
        if (Math.abs(d) >= 1) scrollBy({top:d, behavior:"instant"});
      }
    });
    addEventListener("keydown", e => {
      if (e.key !== "Escape") return;
      const q = quadros.find(x => x.amplo());
      if (q){ e.preventDefault(); q.amplia(false); }
    });
    /* a altura da janela decide o quadro: muda sem mudar a largura */
    let hRaf = 0;
    addEventListener("resize", () => { if (!hRaf) hRaf = requestAnimationFrame(() => { hRaf = 0; scoreFit(); }); }, {passive:true});
    scoreFit();
  }

  const schedule = () => { if (!raf) raf = requestAnimationFrame(() => layout()); };
  addEventListener("resize", schedule, {passive:true});
  if ("ResizeObserver" in window && heroRoot) new ResizeObserver(schedule).observe(heroRoot);
  const homeView = home.closest(".view");
  if (homeView && "MutationObserver" in window) new MutationObserver(() => {
    if (homeView.dataset.active === "true") layout(true);
  }).observe(homeView, {attributes:true, attributeFilter:["data-active"]});
  stacked.addEventListener?.("change", () => layout(true));
  document.fonts?.ready.then(() => { layout(true); landOnHash(); });
  addEventListener("load", () => { layout(true); landOnHash(); });
  layout(true);

  /* ---------- 3. navegação interna ---------- */
  const isHomeTarget = id => {
    const el = id && document.getElementById(id);
    return el && (home.contains(el) || heroRoot?.contains(el)) ? el : null;
  };
  function go(id, {push = true, focus = null} = {}){
    const target = isHomeTarget(id);
    if (!target) return;
    if (push && location.hash !== "#" + id) history.pushState({view:"home"}, "", "#" + id);
    target.scrollIntoView({block:"start", behavior: reduce ? "instant" : "smooth"});
    if (focus) focus.focus({preventScroll:true});
  }
  /* chegada por âncora de painel: depois do ajuste (fontes, depois carga),
     o ponto de pouso é refeito, sem animação e só enquanto o leitor não rolou */
  let landings = 0, userScrolled = false;
  ["wheel", "touchmove", "keydown"].forEach(t => addEventListener(t, () => { userScrolled = true; }, {once:true, passive:true}));
  /* âncoras dos verbetes do antigo dicionário (#iax-11, #pro-03…): o Lastro
     as resolve abrindo o termo nas três colunas (seção 4) */
  let lastroHash = () => null;
  /* as tags de competência do Narro abrem o Lastro na competência (seção 4) */
  let lastroComp = () => null;
  function landOnHash(){
    if (landings++ > 1 || userScrolled) return;
    const h = decodeURIComponent(location.hash.slice(1));
    const target = isHomeTarget(h) || lastroHash(h);
    if (target) target.scrollIntoView({block:"start", behavior:"instant"});
  }

  home.addEventListener("click", event => {
    const el = event.target instanceof Element ? event.target : null;
    if (!el) return;
    const compLink = el.closest("a[data-lx-c]");
    if (compLink && lastroComp(compLink.dataset.lxC)){
      event.preventDefault();
      go("lastro");
      return;
    }
    const panelLink = el.closest("a[data-hm-go]");
    if (panelLink){
      event.preventDefault();
      go(panelLink.getAttribute("href").slice(1));
      return;
    }
    const viewLink = el.closest("a[data-hm-view]");
    if (viewLink){
      event.preventDefault();
      const view = viewLink.dataset.hmView;
      const railLink = document.querySelector(`.rail__link[data-view="${view}"]`);
      /* pelo cordão, quando ele tem a entrada; senão a própria casca já abriu a
         view pelo data-view do link, quando a vista não está no cordão) */
      if (railLink) railLink.click();
      else if (!viewLink.dataset.view) location.hash = view;
      return;
    }
  });

  /* A troca de idioma leva ao mesmo painel no outro idioma. */
  document.querySelectorAll(".arco-lang a").forEach(link =>
    link.addEventListener("click", () => {
      if (document.querySelector('.view[data-active="true"]')?.dataset.view !== "home") return;
      const marker = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--rail-h")) || 0) + innerHeight * .35;
      let current = null;
      for (const p of panels){ if (p.getBoundingClientRect().top <= marker) current = p; }
      if (!current || current === panels[0]) return;
      const target = new URL(link.href, location.href);
      target.hash = current.id;
      link.href = target.href;
    }, {capture:true}));

  /* ---------- 4. Lastro: índice relacional ----------
     Competência → termo de mercado → projeto e evidência, em três colunas que
     abrem da esquerda para a direita. A competência abre os seus termos; o
     termo, a evidência. O item escolhido mantém o desenho do hover enquanto a
     coluna seguinte estiver aberta (.is-on), para que o percurso se reconstrua
     sem o cursor; outra competência recolhe a evidência e troca os termos.
     A busca atua sobre as mesmas colunas: só competência, uma coluna; termos,
     duas; termo inequívoco, três, com a evidência revelada. Um termo ligado a
     mais de uma competência marca todas. O accent da segunda coluna (data-p
     no botão do termo): CERNE, se estiver na evidência do termo; senão, o
     projeto da competência pela qual se chegou, se estiver na evidência;
     senão, o primeiro projeto da evidência. O ECHO cobre mais competências e
     o CERNE, menos: assim a cor se distribui com paridade, sem prender o
     termo à competência. No celular, a lista
     desce sob a competência e a evidência sob o termo. */
  const lx = home.querySelector("[data-lx]");
  const lxInput = home.querySelector(".lx-q__i");
  if (lx && lxInput){
    const lastro = lx.closest(".hm-panel");
    const col2 = lx.querySelector(".lx__c--2");
    const col3 = lx.querySelector(".lx__c--3");
    const compBtns = [...lx.querySelectorAll(".lx__c--1 .lx__i")];
    const compOf = new Map(compBtns.map(b => [b.dataset.c, b]));
    const lists = new Map([...col2.querySelectorAll(".lx__l")].map(l => [l.dataset.of, l]));
    const evs = new Map([...col3.querySelectorAll(".lx__ev")].map(e => [e.dataset.of, e]));
    const busca = lists.get("busca");
    const status = document.getElementById("lx-status");
    const fold = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
    const name = el => el.querySelector(".lx__n").textContent.trim();

    /* termos: nome, equivalente, sinônimos e as competências que os citam */
    const terms = new Map();
    lists.forEach((list, cid) => {
      if (list === busca) return;
      list.querySelectorAll(".lx__i").forEach(btn => {
        const id = btn.dataset.t;
        if (!terms.has(id)){
          const k = evs.get(id)?.dataset.k || "";
          terms.set(id, {id, btn, name:fold(name(btn)), pt:fold(k.split(";")[0]), keys:fold(name(btn) + "; " + k), comps:[]});
        }
        terms.get(id).comps.push(cid);
      });
    });

    let sel = {c:null, t:null};
    const projOf = cid => compOf.get(cid)?.dataset.p || "";
    const familia = p => (p === "ratio" || p === "troia") ? "atrio" : p;
    const projs = id => [...new Set([...(evs.get(id)?.querySelectorAll(".lx__tag") || [])]
      .map(e => familia((e.className.match(/lx__tag--(\w+)/) || [])[1])).filter(Boolean))];
    const corDe = (id, cid) => {
      const ps = projs(id), via = projOf(cid);
      return ps.includes("cerne") ? "cerne" : ps.includes(via) ? via : (ps[0] || via);
    };
    const hitsFor = q => [...terms.values()].filter(t => t.keys.includes(q)).sort((x, y) => x.name.localeCompare(y.name));

    /* lista da busca: termos encontrados, com o accent pela competência de chegada */
    function fill(hits, via){
      busca.replaceChildren(...hits.map(t => {
        const li = document.createElement("li");
        const b = t.btn.cloneNode(true);
        b.dataset.p = corDe(t.id, via || t.comps[0]);
        b.classList.remove("is-on");
        li.append(b);
        return li;
      }));
    }

    /* no celular, cada abertura desce sob o item que a abriu */
    /* e, para não haver excesso, os irmãos recolhem: aberta uma competência,
       as outras saem; aberto um termo, os outros também (.is-foco, .is-aberto) */
    function place(listEl, anchor, term){
      lists.forEach(l => { if (l.parentElement !== col2) col2.append(l); });
      evs.forEach(e => { if (e.parentElement !== col3) col3.append(e); });
      lx.querySelectorAll(".is-aberto").forEach(li => li.classList.remove("is-aberto"));
      const nest = stacked.matches && Boolean(listEl && anchor);
      lx.classList.toggle("is-foco-c", nest);
      lx.classList.toggle("is-foco-t", nest && Boolean(term));
      if (!nest) return;
      const li = compOf.get(anchor).parentElement;
      li.classList.add("is-aberto");
      li.append(listEl);
      const tb = term && listEl.querySelector(`.lx__i[data-t="${term}"]`);
      if (tb){
        tb.parentElement.classList.add("is-aberto");
        tb.parentElement.append(evs.get(term));
      }
    }

    function render(){
      const q = fold(lxInput.value);
      let listEl = null, path = [], live = null, hits = [];
      if (!q){
        if (sel.c){ listEl = lists.get(sel.c); path = [sel.c]; }
      } else {
        hits = hitsFor(q);
        live = new Set(compBtns.filter(b => fold(name(b)).includes(q)).map(b => b.dataset.c));
        hits.forEach(t => t.comps.forEach(c => live.add(c)));
        if (sel.c){
          const own = hits.filter(t => t.comps.includes(sel.c));
          if (own.length){ fill(own, sel.c); listEl = busca; }
          else listEl = lists.get(sel.c);
          path = [sel.c];
        } else if (hits.length){
          fill(hits, null);
          listEl = busca;
          if (sel.t) path = terms.get(sel.t).comps;
        }
      }
      const term = sel.t && listEl?.querySelector(`.lx__i[data-t="${sel.t}"]`) ? sel.t : null;
      if (!term) sel.t = null;

      compBtns.forEach(b => {
        const on = Boolean(listEl) && path.includes(b.dataset.c);
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-expanded", String(on));
        b.classList.toggle("is-fora", Boolean(live) && !live.has(b.dataset.c));
      });
      lists.forEach(l => { l.hidden = l !== listEl; });
      /* em repouso, a instrução de leitura ocupa as colunas vazias */
      lx.classList.toggle("tem-lista", Boolean(listEl));
      listEl?.querySelectorAll(".lx__i").forEach(b => {
        const on = b.dataset.t === term;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-expanded", String(on));
      });
      evs.forEach((e, id) => { e.hidden = id !== term; });
      place(listEl, path.length === 1 ? path[0] : null, term);

      if (!q) status.textContent = "";
      else if (!live.size) status.textContent = "No match";
      else status.textContent = `${live.size} ${live.size === 1 ? "competency" : "competencies"}, ${hits.length} ${hits.length === 1 ? "term" : "terms"}`;
      snap(lastro);
    }

    lx.addEventListener("click", ev => {
      const b = ev.target instanceof Element ? ev.target.closest(".lx__i") : null;
      if (!b) return;
      /* no celular, os irmãos recolhem: o item tocado fica onde estava na tela */
      const antes = stacked.matches ? b.getBoundingClientRect().top : null;
      if (b.dataset.c){
        /* de novo na mesma, recolhe; na busca, o termo inequívoco cede à competência escolhida */
        sel = sel.c === b.dataset.c ? {c:null, t:null} : {c:b.dataset.c, t:null};
      } else if (b.dataset.t){
        sel.t = sel.t === b.dataset.t ? null : b.dataset.t;
      }
      render();
      if (antes !== null && b.isConnected) scrollBy(0, b.getBoundingClientRect().top - antes);
      /* a lista da busca é refeita: o foco volta ao mesmo termo */
      if (b.dataset.t && !b.isConnected) lx.querySelector(`.lx__l:not([hidden]) .lx__i[data-t="${b.dataset.t}"]`)?.focus();
    });
    /* Esc recolhe a última coluna aberta e devolve o foco a quem a abriu */
    lx.addEventListener("keydown", ev => {
      if (ev.key !== "Escape") return;
      const q = fold(lxInput.value);
      if (sel.t){
        const id = sel.t;
        sel.t = null; render();
        lx.querySelector(`.lx__l:not([hidden]) .lx__i[data-t="${id}"]`)?.focus();
      } else if (sel.c){
        const id = sel.c;
        sel.c = null; render();
        compOf.get(id)?.focus();
      } else if (q){ lxInput.focus(); return; }
      else return;
      ev.preventDefault();
    });

    lxInput.addEventListener("input", () => {
      sel = {c:null, t:null};
      const q = fold(lxInput.value);
      if (q){
        const hits = hitsFor(q);
        const exact = hits.length === 1 ? hits[0] : hits.find(t => t.name === q || t.pt === q);
        if (exact) sel.t = exact.id;
      }
      render();
    });
    lxInput.addEventListener("keydown", ev => {
      if (ev.key !== "Escape" || !lxInput.value) return;
      ev.preventDefault();
      lxInput.value = "";
      lxInput.dispatchEvent(new Event("input"));
    });
    stacked.addEventListener?.("change", render);

    /* verbete antigo no endereço: abre o termo pela primeira competência que o
       cita, com a evidência revelada, e devolve o índice como destino */
    lastroHash = h => {
      const t = terms.get(String(h).replace(/^lx-/, ""));
      if (!t) return null;
      lxInput.value = "";
      sel = {c:t.comps[0], t:t.id};
      render();
      return lx;
    };
    lastroComp = cid => {
      if (!compOf.has(cid)) return null;
      lxInput.value = "";
      sel = {c:cid, t:null};
      render();
      return lx;
    };
    addEventListener("hashchange", () => {
      const alvo = lastroHash(decodeURIComponent(location.hash.slice(1)));
      alvo?.scrollIntoView({block:"start", behavior: reduce ? "instant" : "smooth"});
    });
    lastroHash(decodeURIComponent(location.hash.slice(1)));
  }
  /* a origem recolhida muda a altura da obra: o painel refaz as fileiras */
  home.addEventListener("toggle", e => {
    const panel = e.target instanceof Element ? e.target.closest(".hm-panel") : null;
    if (panel) snap(panel);
  }, true);
})();

/* Demandas: rotação defasada e flag contextual. */
(() => {
  const buttons = [...document.querySelectorAll(".hm .hm-demand")];
  if (!buttons.length) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const desktop = matchMedia("(min-width:901px)");
  const flag = document.createElement("div");
  flag.id = "hm-demand-flag";
  flag.className = "hm-demand-flag";
  flag.setAttribute("role", "tooltip");
  flag.hidden = true;
  document.body.append(flag);
  let owner = null, mode = "", x = 0, y = 0, turn = 0;
  const states = buttons.map(button => ({
    button, items:[...button.querySelectorAll(".hm-demand__q")], index:0,
    sincronizada: !!button.querySelector(".hm-demand__q[data-proj]")
  }));
  states.forEach(s => {
    if (!s.sincronizada) return;
    const atualiza = () => {
      s.index = Math.max(0,s.items.findIndex(q=>q.classList.contains("is-current")));
      if(owner===s){flag.textContent=active(s).dataset.answer;position();}
    };
    s.button.addEventListener("arco:demanda",atualiza);
    atualiza();
  });
  function active(s){ return s.items[s.index]; }
  function close(){
    if(owner){
      owner.button.setAttribute("aria-expanded","false");
      owner.button.removeAttribute("aria-describedby");
    }
    owner=null; mode=""; flag.hidden=true;
  }
  function position(){
    if(!owner || flag.hidden) return;
    const rect=owner.button.getBoundingClientRect();
    const vv=window.visualViewport;
    const left=vv?vv.offsetLeft:0, top=vv?vv.offsetTop:0;
    const width=vv?vv.width:document.documentElement.clientWidth;
    const height=vv?vv.height:window.innerHeight;
    if(!owner.button.getClientRects().length || rect.bottom<top || rect.top>top+height){close();return;}
    /* a resposta cabe numa linha: o limite é só a tela */
    flag.style.maxWidth=Math.max(120,width-24)+"px";
    const w=flag.offsetWidth,h=flag.offsetHeight;
    let px=mode==="cursor"?x+12:rect.left;
    let py=(mode==="cursor"?y:rect.top)-h-12;
    if(py<top+8) py=mode==="cursor"?y+18:rect.bottom+8;
    flag.style.left=Math.max(left+8,Math.min(px,left+width-w-8))+"px";
    flag.style.top=Math.max(top+8,Math.min(py,top+height-h-8))+"px";
  }
  function open(s,kind,e){
    if(owner!==s) close();
    owner=s;mode=kind;
    if(e){x=e.clientX;y=e.clientY;}
    flag.textContent=active(s).dataset.answer;
    flag.hidden=false;
    s.button.setAttribute("aria-expanded","true");
    s.button.setAttribute("aria-describedby",flag.id);
    position();
  }
  function next(s,step=1){
    if(s.sincronizada){
      s.button.dispatchEvent(new CustomEvent("arco:demanda-avanca",{detail:step}));
      return;
    }
    s.index=(s.index+step+s.items.length)%s.items.length;
    s.items.forEach((item,i)=>{
      item.classList.toggle("is-current",i===s.index);
      item.setAttribute("aria-hidden",String(i!==s.index));
    });
    s.button.setAttribute("aria-label",active(s).textContent);
    if(owner===s){flag.textContent=active(s).dataset.answer;position();}
  }
  function fit(){
    states.forEach(({button,items})=>{
      button.style.removeProperty("font-size");
      button.classList.remove("is-wrap");
      /* no cabeçalho do feixe (v3) a pergunta quebra em até duas linhas: sem ajuste */
      if(!desktop.matches || button.closest(".hm-fr--v3")) return;
      const style=getComputedStyle(button);
      const size=parseFloat(style.fontSize);
      const available=button.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
      if(available<=0) return;
      const range=document.createRange();
      const max=Math.max(...items.map(item=>{range.selectNodeContents(item);return range.getBoundingClientRect().width;}));
      if(max>available){
        const fitted=size*(available-2)/max;
        button.style.fontSize=Math.max(16,fitted)+"px";
        button.classList.toggle("is-wrap",fitted<16);
      }
    });
    position();
  }
  states.forEach(s=>{
    const b=s.button;
    b.setAttribute("aria-controls",flag.id);
    b.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")open(s,"cursor",e);});
    b.addEventListener("pointermove",e=>{if(owner===s && mode==="cursor"){x=e.clientX;y=e.clientY;position();}});
    b.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse"&&owner===s&&mode==="cursor")close();});
    b.addEventListener("focus",()=>{if(b.matches(":focus-visible"))open(s,"anchor");});
    b.addEventListener("blur",()=>{if(owner===s)close();});
    b.addEventListener("click",e=>{
      if(owner===s && mode==="cursor" && e.detail>0) return;
      if(owner===s && mode==="anchor")close();else open(s,"anchor");
    });
    b.addEventListener("keydown",e=>{
      if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();next(s,e.key==="ArrowRight"?1:-1);}
      if(e.key==="Escape")close();
    });
  });
  document.addEventListener("pointerdown",e=>{if(owner&&!owner.button.contains(e.target))close();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")close();});
  window.addEventListener("scroll",()=>{if(mode==="cursor")close();else position();},{passive:true,capture:true});
  window.addEventListener("resize",fit,{passive:true});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)close();});
  window.addEventListener("hashchange",close);
  window.addEventListener("popstate",close);
  if(window.visualViewport){visualViewport.addEventListener("resize",position);visualViewport.addEventListener("scroll",position);}
  if("ResizeObserver" in window){const ro=new ResizeObserver(fit);buttons.forEach(b=>ro.observe(b.parentElement));}
  if(document.fonts) document.fonts.ready.then(fit);
  fit();
  setInterval(()=>{
    if(reduced.matches || document.hidden || !buttons[0].getClientRects().length) return;
    const s=states[turn++%states.length];
    const rect=s.button.getBoundingClientRect();
    if(!s.sincronizada && rect.bottom>0 && rect.top<innerHeight && owner!==s && !s.button.matches(":focus-visible"))next(s);
  },3000);
})();
