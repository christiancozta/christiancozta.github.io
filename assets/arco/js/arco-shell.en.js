/* GERADO por i18n/build.mjs a partir de arco-shell.js | não editar à mão. */
/* ==========================================================================
   ARCO — casca da página (PT)
   --------------------------------------------------------------------------
   Reúne o que a página usa fora do arco arquitetônico:
   1) cordão → palco: vistas, histórico, âncoras, filhos em iframe;
   2) revelação em scroll, altura do cordão e largura da barra de rolagem;
   3) leituras conceituais (diálogos) e tooltip de lastro dos dados;
   4) indicador de progresso de rolagem;
   5) rodapé comum e barra estrutural dos filhos.
   A composição da home (retícula, painéis, índice) vive em arco-home.js.
   ========================================================================== */
(() => {
  "use strict";
  const VIEWS = ["home","echo","play","atrio","cerne"];
  const views = [...document.querySelectorAll(".view")];
  const railLinks = [...document.querySelectorAll(".rail__link[data-view]")];
  const anchors = [...document.querySelectorAll(".rail--competencias .rail__link[data-anchor]")];
  const destinations = anchors.map(link=>({link,node:document.getElementById(link.dataset.anchor)})).filter(p=>p.node);
  let railRaf=0;
  function syncRail(){
    railRaf=0;
    if(!destinations.length) return;
    const view=document.querySelector('.view[data-active="true"]')?.dataset.view;
    let selected=null;
    if(view==="home"){
      const rail=document.querySelector(".rail");
      const marker=Math.max(0,rail?.getBoundingClientRect().bottom||0)+Math.min(100,innerHeight*.12);
      for(const p of destinations) if(p.node.getBoundingClientRect().top<=marker) selected=p.link;
      if(window.scrollY>0 && document.documentElement.scrollHeight-window.scrollY-innerHeight<=2) selected=destinations.at(-1).link;
    }else{
      const project=view==="play"?"echo":view;
      selected=anchors.find(link=>link.dataset.proj===project)||null;
    }
    anchors.forEach(link=>{if(link===selected)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current");});
    railLinks.forEach(link=>link.setAttribute("aria-current",String(!selected&&link.dataset.view===view)));
  }
  function scheduleRail(){if(!railRaf)railRaf=requestAnimationFrame(syncRail);}
  window.addEventListener("scroll",scheduleRail,{passive:true});
  window.addEventListener("resize",scheduleRail,{passive:true});
  window.addEventListener("hashchange",scheduleRail);
  window.addEventListener("load",scheduleRail);
  scheduleRail();
  const childLinks = [...document.querySelectorAll(".rail__seclink[data-child]")];
  const railModules = [...document.querySelectorAll(".rail__modlink[data-module]")];
  const stage = document.getElementById("stage");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const childKey = view => `arco:child:${view}`;
  function rememberedChild(view){
    let target = "";
    try { target = sessionStorage.getItem(childKey(view)) || ""; } catch {}
    return childLinks.some(link => link.dataset.child === view && link.dataset.target === target)
      ? target : "";
  }
  function setChildActive(view, target, {persist = true} = {}){
    childLinks.forEach(link => {
      if (link.dataset.child !== view) return;
      if (link.dataset.target === target) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    if (persist){
    try {
      if (target) sessionStorage.setItem(childKey(view), target);
      else sessionStorage.removeItem(childKey(view));
    } catch {}
  }
  }

  /* ---- Revelação em scroll (IntersectionObserver, nunca listener de scroll) ----
     Fica ANTES da rota: show() chama revealNow() e não pode achar io na zona morta. */
  let io = null;
  if (!reduce && "IntersectionObserver" in window){
    document.documentElement.classList.add("js-reveal");
    io = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        obs.unobserve(e.target);
      });
    }, {threshold:.15, rootMargin:"0px 0px -6% 0px"});
  }
  function revealNow(){
    const items = document.querySelectorAll('.view[data-active="true"] [data-reveal]:not(.is-in)');
    if (!io){ items.forEach(i => i.classList.add("is-in")); return; }
    items.forEach(i => io.observe(i));
  }
  revealNow();
  /* rede de segurança: aba oculta ou observer que não dispara não pode deixar a
     página em branco — passados 2s sem nenhuma revelação, tudo aparece */
  setTimeout(() => {
    if (document.querySelector("[data-reveal].is-in")) return;   // observer vivo: não interferir
    document.querySelectorAll("[data-reveal]").forEach(i => i.classList.add("is-in"));
  }, 2000);

  /* ---- Casca: cordão → palco ---- */
  function show(view, {push = true} = {}){
    if (!VIEWS.includes(view)) view = "home";
    const current = views.find(v => v.dataset.active === "true");
    if (current && current.dataset.view !== view) document.documentElement.classList.add("view-swap");
    /* Ao sair do PLAY ou do ECHO (o playbook), pausar a partitura; ocultar o iframe não emite visibilitychange. */
    if (["play","echo"].includes(current?.dataset.view) && view !== current.dataset.view) {
      const playFrame = current.querySelector("iframe");
      if (playFrame && playFrame.getAttribute("src") !== "about:blank") {
        try { playFrame.contentWindow?.postMessage({ type: "ARCO_VIEW_ACTIVE", active: false }, location.origin); } catch {}
      }
    }
    for (const section of views) {
      const active = section.dataset.view === view;
      section.dataset.active = String(active);
      section.inert = !active;
    }
    railLinks.forEach(l => l.setAttribute("aria-current", String(l.dataset.view === view)));

    const frame = document.querySelector('.view[data-active="true"] iframe');
    /* destino de uma só vez: a página avulsa que redireciona ao ARCO (ou a
       vitrine no celular) deixa aqui a âncora interna, ex.: play → templates */
    let alvoUnico = "";
    try { alvoUnico = sessionStorage.getItem("arco:alvo:" + view) || ""; sessionStorage.removeItem("arco:alvo:" + view); } catch {}
    if (frame && alvoUnico && frame.getAttribute("src") !== "about:blank"){
      try { frame.contentWindow.location.hash = alvoUnico; } catch {}
    }
    if (frame && frame.dataset.src && frame.getAttribute("src") === "about:blank"){
      const remembered = alvoUnico || rememberedChild(view);
      if (remembered){
        const base = frame.dataset.src.split("#")[0];
        frame.dataset.src = base + "#" + remembered;
        if (!alvoUnico) setChildActive(view, remembered, {persist:false});
      }
      const child = frame.closest(".child");
      child.dataset.loading = "true";
      frame.addEventListener("load", () => child.dataset.loading = "false", {once:true});
      frame.src = frame.dataset.src;
    }

    document.querySelectorAll('.rail__sec[data-sec]')
      .forEach(s => s.dataset.on = String(s.dataset.sec === view));

    const wanted = view === "home" ? "" : view;
    if (push && location.hash.replace("#","") !== wanted){
      history.pushState({view}, "", wanted ? "#" + wanted : location.pathname);
    }
    window.scrollTo(0,0);
    stage.focus({preventScroll:true});
    revealNow();
    scheduleRail();
  }

  document.querySelectorAll("[data-child]").forEach(btn =>
    btn.addEventListener("click", () => {
      const view = btn.dataset.child, alvo = btn.dataset.target;
      setChildActive(view, alvo);
      const frame = document.querySelector(`.view[data-view="${view}"] iframe`);
      const base = frame ? (frame.dataset.src || "").split("#")[0] : "";
      const virgem = frame && frame.getAttribute("src") === "about:blank";
      if (virgem) frame.dataset.src = base + "#" + alvo;
      show(view);
      if (!frame || virgem) return;
      try {
        if (frame.contentDocument.readyState === "complete" &&
            frame.contentWindow.location.hash !== "#" + alvo) frame.contentWindow.location.hash = alvo;
      } catch {}
      let tentativas = 0;
      const pousar = () => {
        let sec = null;
        try { sec = frame.contentDocument && frame.contentDocument.getElementById(alvo); }
        catch { return; }
        if (sec){
          sec.scrollIntoView({block:"start"});
          if (Math.abs(sec.getBoundingClientRect().top) < 4) return;
        }
        if (++tentativas < 15) setTimeout(pousar, 200);
      };
      pousar();
      /* O modulo so e acionado depois que a secao ja esta em quadro: a jogada
         precisa acontecer sob o olho, nunca durante o trajeto. */
      const modulo = btn.dataset.module;
      if (modulo){
        railModules.forEach(item =>
          item.setAttribute("aria-current", item === btn ? "true" : "false"));
        let espera = 0;
        const acionar = () => {
          let fn = null;
          try { fn = frame.contentWindow && frame.contentWindow.atrioActivateModule; }
          catch { return; }
          if (typeof fn === "function"){ fn(modulo); return; }
          if (++espera < 20) setTimeout(acionar, 200);
        };
        acionar();
      }
    }));

  /* ---- Subseção corrente dos filhos: clique, hash e rolagem usam o mesmo estado ---- */
  const childTracking = new WeakMap();
  function bindChildTracking(frame){
    const view = frame.closest(".view")?.dataset.view;
    if (!childLinks.some(link => link.dataset.child === view)) return;

    let win, doc;
    try { win = frame.contentWindow; doc = frame.contentDocument; }
    catch { return; }
    if (!win || !doc) return;

    const sections = childLinks
      .filter(link => link.dataset.child === view)
      .map(link => ({id:link.dataset.target, node:doc.getElementById(link.dataset.target)}))
      .filter(item => item.node);
    if (!sections.length) return;

    const previous = childTracking.get(frame);
    if (previous){
      previous.win.removeEventListener("scroll", previous.schedule);
      previous.win.removeEventListener("hashchange", previous.schedule);
    }

    let raf = 0;
    const sync = () => {
      raf = 0;
      const marker = Math.min(160, Math.max(72, win.innerHeight * .18));
      let active = null;
    for (const section of sections){
      if (section.node.getBoundingClientRect().top <= marker) active = section;
      else break;
    }
    setChildActive(view, active ? active.id : "");
    };
    const schedule = () => {
      if (!raf) raf = win.requestAnimationFrame(sync);
    };

    win.addEventListener("scroll", schedule, {passive:true});
    win.addEventListener("hashchange", schedule);
    childTracking.set(frame, {win, schedule});
    schedule();
  }

  document.querySelectorAll('.view iframe.child__frame')
    .forEach(frame => frame.addEventListener("load", () => bindChildTracking(frame)));

  /* O ATRIO já publica a seção realmente visível. A mãe passa a consumir esse
     sinal para que um estado lembrado (por exemplo, Autoria) nunca permaneça
     colorido depois que o iframe voltou a outra seção. */
  addEventListener("message", event => {
    if (event.origin !== location.origin) return;
    const frame = document.querySelector('.view[data-view="atrio"] iframe');
    if (!frame || event.source !== frame.contentWindow) return;
    const data = event.data;
    if (!data || data.type !== "ATRIO_SECTION") return;
    if (data.section === "hero"){
      setChildActive("atrio", "");
      return;
    }
    const valid = childLinks.some(link =>
      link.dataset.child === "atrio" && link.dataset.target === data.section);
    if (valid) setChildActive("atrio", data.section);
  });

  /* só os controles: as próprias .view também carregam data-view e não podem
     capturar o clique que borbulha de dentro delas */
  document.querySelectorAll("button[data-view], a[data-view]").forEach(el =>
    el.addEventListener("click", () => show(el.dataset.view)));

  /* o hash serve a dois donos: nomeia uma view (#echo, #atrio) ou uma seção da
     home (#repertorio, vindo do cordão das páginas-filhas). Sem esta separação
     o roteador tratava a âncora como view inválida, caía na home e o
     scrollTo(0,0) engolia o salto que o navegador ia dar. */
  function route(){
    const h = location.hash.slice(1);
    if (!h || VIEWS.includes(h)) return show(h || "home", {push:false});
    show("home", {push:false});
    const target = document.getElementById(h);
    if (!target) return;
    requestAnimationFrame(() => target.scrollIntoView({block:"start"}));
  }
  addEventListener("popstate", route);
  if (location.hash) requestAnimationFrame(route);

  /* ---- Altura do cordão no mobile: o palco desce inteiro, sem rolagem dupla ---- */
  const rail = document.querySelector(".rail");
  /* mede sempre; quem decide se usa é o CSS (só a media query do mobile lê) */
  const setRailH = () => document.documentElement.style.setProperty(
    "--rail-h", rail.getBoundingClientRect().height + "px");
  if ("ResizeObserver" in window) new ResizeObserver(setRailH).observe(rail);
  addEventListener("resize", setRailH);
  setRailH();

  /* ---- Largura da barra de rolagem: 100vw a conta, a arcada não ----
     Sem isto o arco mede a viewport inteira e o pé direito pousa além da
     margem, exatamente a largura da barra (15px no Windows, 0 no macOS com
     barra sobreposta). O CSS tem fallback 0px, então sem JS nada quebra. */
  const setScrollbarW = () => document.documentElement.style.setProperty(
    "--sbw", (window.innerWidth - document.documentElement.clientWidth) + "px");
  addEventListener("resize", setScrollbarW);
  setScrollbarW();

  /* ---- Âncoras internas da home (os projetos no cordão) ----
     Não é view: volta para a home, desce até o painel da área-mãe e deixa a
     âncora no endereço (#legal-operations, #legal-engineering, #ai-governance). */
  document.querySelectorAll("[data-anchor]").forEach(el =>
    el.addEventListener("click", () => {
      const id = el.dataset.anchor;
      show("home", {push:false});
      if (location.hash !== "#" + id) history.pushState({view:"home"}, "", "#" + id);
      const target = document.getElementById(id);
      target?.scrollIntoView({block:"start", behavior: reduce ? "auto" : "smooth"});
    }));

  /* A troca de idioma preserva o contexto: numa view (#atrio, #echo...), leva à
     mesma view no outro idioma; na home, ao repertório se ele estiver em quadro. */
  document.querySelectorAll(".arco-lang a").forEach(link =>
    link.addEventListener("click", () => {
      const view = document.querySelector('.view[data-active="true"]')?.dataset.view;
      if (view && view !== "home"){
        const target = new URL(link.href, location.href);
        target.hash = view;
        link.href = target.href;
        return;
      }
      syncRail();
      const current = anchors.find(a=>a.getAttribute("aria-current")==="location");
      if(current){
        const target = new URL(link.href, location.href);
        target.hash=current.dataset.anchor;
        link.href=target.href;
        return;
      }
      const repertoire = document.getElementById("repertorio");
      if (!repertoire) return;
      const rect = repertoire.getBoundingClientRect();
      if (rect.top >= innerHeight || rect.bottom <= 0) return;
      const target = new URL(link.href, location.href);
      target.hash = "repertorio";
      link.href = target.href;
    }));


})();

/* ---- Duplo mínimo: filete global de navegação (2 CSS px) ---- */
const arcoDuploCss = (embedded = false) => {
  const rail = embedded ? '#arco-child-scrollbar' : '#progress-rail';
  const thumb = embedded ? '.arco-child-scrollbar__fill' : '.progress-rail__fill';
  const root = embedded ? 'html[data-arco-embedded="true"]' : 'html';
  const native = `${root}{scrollbar-width:none!important;-ms-overflow-style:none!important}
${root}::-webkit-scrollbar,${root} body::-webkit-scrollbar{width:0!important;height:0!important;display:none!important}`;
  return `${native}
${rail}{
  position:fixed;top:0;bottom:0;right:0;width:12px;
  z-index:2147483000;pointer-events:auto;overflow:hidden;
  background:transparent;cursor:default;
}
${rail}[hidden]{display:none!important}
${rail}::before{
  content:"";position:absolute;top:0;bottom:0;right:0;width:.5px;
  background:#CFCFCF;pointer-events:none;
}
${rail} ${thumb}{
  position:absolute;top:0;right:1.5px;left:auto;width:.5px;height:0;
  background:#2C2C2C;transform:none;box-shadow:none;
  transition:none!important;pointer-events:none;
}
${rail} .progress-rail__track,${rail} .progress-rail__head,${rail} .progress-rail__mark{display:none!important}
${rail}[data-mode="echo"],${rail}[data-mode="atrio"]{top:0;bottom:0;right:0}
@media(max-width:719px), (pointer:coarse), (forced-colors:active){
  ${rail}{display:none!important}
  ${root}{scrollbar-width:auto!important;-ms-overflow-style:auto!important}
  ${root}::-webkit-scrollbar,${root} body::-webkit-scrollbar{width:initial!important;height:initial!important;display:initial!important}
}`;
};

function arcoDuploMetrics(win,doc){
  const root=doc.scrollingElement || doc.documentElement;
  const viewport=root.clientHeight || win.innerHeight;
  const height=root.scrollHeight;
  const max=Math.max(0,height-viewport);
  const fraction=height>0 ? Math.min(1,viewport/height) : 1;
  const ratio=max>0 ? Math.min(1,Math.max(0,root.scrollTop/max)) : 0;
  return {root,max,fraction,ratio};
}
function arcoDuploPaint(win,doc,rail,fill){
  const {max,fraction,ratio}=arcoDuploMetrics(win,doc);
  rail.hidden=max<=0;
  fill.style.height=(fraction*100)+'%';
  fill.style.top=(ratio*(1-fraction)*100)+'%';
  fill.style.transform='none';
}
function arcoDuploDrag(win,doc,rail,fill){
  let drag=null;
  const seek=(event)=>{
    const {root,max,fraction}=arcoDuploMetrics(win,doc);
    const rect=rail.getBoundingClientRect();
    const travel=rect.height*(1-fraction);
    if(!drag||travel<=0||max<=0)return;
    const ratio=Math.max(0,Math.min(1,(event.clientY-rect.top-drag.offset)/travel));
    root.scrollTop=ratio*max;
  };
  const down=(event)=>{
    if(event.button!==0||event.pointerType==='touch')return;
    const thumb=fill.getBoundingClientRect();
    const onThumb=event.clientY>=thumb.top&&event.clientY<=thumb.bottom;
    drag={id:event.pointerId,offset:onThumb?event.clientY-thumb.top:thumb.height/2};
    event.preventDefault();
    rail.setPointerCapture(event.pointerId);
    seek(event);
  };
  const move=(event)=>{if(drag?.id===event.pointerId)seek(event);};
  const stop=(event)=>{if(drag?.id===event.pointerId)drag=null;};
  rail.addEventListener('pointerdown',down);
  rail.addEventListener('pointermove',move);
  rail.addEventListener('pointerup',stop);
  rail.addEventListener('pointercancel',stop);
  rail.addEventListener('lostpointercapture',stop);
  return ()=>{
    rail.removeEventListener('pointerdown',down);
    rail.removeEventListener('pointermove',move);
    rail.removeEventListener('pointerup',stop);
    rail.removeEventListener('pointercancel',stop);
    rail.removeEventListener('lostpointercapture',stop);
  };
}

(() => {
  "use strict";
  const rail=document.getElementById('progress-rail');
  const fill=document.getElementById('progress-rail-fill');
  if(!rail||!fill)return;
  const style=document.createElement('style');
  style.id='arco-duplo-minimo';
  style.textContent=arcoDuploCss();
  document.head.appendChild(style);
  let raf=0;
  const paint=()=>{
    raf=0;
    if(document.querySelector('.view[data-active="true"]')?.dataset.view!=='home'){
      rail.hidden=true;
      return;
    }
    arcoDuploPaint(window,document,rail,fill);
  };
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(paint);};
  arcoDuploDrag(window,document,rail,fill);
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  addEventListener('load',schedule);
  document.fonts?.ready.then(schedule);
  const observer=new MutationObserver(schedule);
  document.querySelectorAll('.view').forEach(view=>observer.observe(view,{attributes:true,attributeFilter:['data-active']}));
  if(typeof ResizeObserver==='function'){
    const resize=new ResizeObserver(schedule);
    resize.observe(document.body);
    resize.observe(document.documentElement);
  }
  rail.dataset.ready='true';
  schedule();
})();

/* Camada de comprovação: um tooltip compartilhado por todas as métricas. */
(() => {
  "use strict";

  const tooltip = document.getElementById("data-tooltip");
  if (!tooltip) return;

  const REGIMES = {
    lastro: { nome: "Documentary trace", campos: ["SOURCE", "COUNT", "POPULATION", "TIMEFRAME", "SEE IN"] },
    derivacao: { nome: "Derived trace", campos: ["DERIVED FROM", "COUNT", "POPULATION", "TIMEFRAME", "SEE IN"] }
  };
  const TIP_KEYS = ["source", "numerator", "denominator", "period", "detail"];
  const LASTRO_KEYS = ["numerator", "denominator", "period"];
  const SLOT_ORDER = ["source", "detail", "numerator", "denominator", "period"];
  const DATUM_SELECTOR = "[data-datum][data-regime]";
  const tipFields = {};
  const tipLabels = {};
  const tipSlots = {};
  TIP_KEYS.forEach((key) => {
    tipFields[key] = tooltip.querySelector(`[data-tip-${key}]`);
    tipLabels[key] = tooltip.querySelector(`[data-tip-label="${key}"]`);
    tipSlots[key] = tooltip.querySelector(`[data-tip-slot="${key}"]`);
  });
  const lastroHead = tooltip.querySelector("[data-tip-lastro]");
  let activeDatum = null;

  const datumFrom = node => node instanceof Element ? node.closest(DATUM_SELECTOR) : null;

  const positionTooltip = target => {
    if (tooltip.hidden) return;
    const rect = target.getBoundingClientRect();
    const gap = 12;
    const tipRect = tooltip.getBoundingClientRect();
    let left = rect.left + (rect.width - tipRect.width) / 2;
    let top = rect.top - tipRect.height - gap;

    left = Math.max(gap, Math.min(left, window.innerWidth - tipRect.width - gap));
    if (top < gap) top = Math.min(window.innerHeight - tipRect.height - gap, rect.bottom + gap);

    tooltip.style.left = left + "px";
    tooltip.style.top = top + "px";
  };

  const showTooltip = target => {
    const regime = REGIMES[target.dataset.regime];
    if (!regime) return;
    if (activeDatum && activeDatum !== target) activeDatum.removeAttribute("aria-describedby");
    activeDatum = target;
    tooltip.className = "data-tooltip is-" + target.dataset.regime;
    tooltip.querySelector("[data-tip-regime]").textContent = regime.nome;
    TIP_KEYS.forEach((key, index) => {
      const value = target.dataset[key] || "";
      if (tipLabels[key]) tipLabels[key].textContent = regime.campos[index];
      if (tipFields[key]) tipFields[key].textContent = value;
      if (tipSlots[key]) tipSlots[key].hidden = !value;
    });
    lastroHead.hidden = !LASTRO_KEYS.some((key) => target.dataset[key]);
    let lastVisible = null;
    SLOT_ORDER.forEach((key) => {
      const slot = tipSlots[key];
      if (!slot) return;
      slot.classList.remove("is-last");
      if (!slot.hidden) lastVisible = slot;
    });
    if (lastVisible) lastVisible.classList.add("is-last");
    target.setAttribute("aria-describedby", tooltip.id);
    tooltip.hidden = false;
    requestAnimationFrame(() => positionTooltip(target));
  };

  const hideTooltip = () => {
    if (activeDatum) activeDatum.removeAttribute("aria-describedby");
    activeDatum = null;
    tooltip.hidden = true;
  };

  document.addEventListener("mouseover", event => {
    const target = datumFrom(event.target);
    if (!target || target === datumFrom(event.relatedTarget)) return;
    showTooltip(target);
  });
  document.addEventListener("mouseout", event => {
    const target = datumFrom(event.target);
    if (!target || target !== activeDatum) return;
    const next = datumFrom(event.relatedTarget);
    if (next && next !== target) showTooltip(next);
    else if (!next) hideTooltip();
  });
  document.addEventListener("focusin", event => {
    const target = datumFrom(event.target);
    if (target) showTooltip(target);
  });
  document.addEventListener("focusout", event => {
    const target = datumFrom(event.target);
    if (!target || target !== activeDatum) return;
    const next = datumFrom(event.relatedTarget);
    if (next) showTooltip(next);
    else hideTooltip();
  });
// M3: no toque nao ha hover. O ponteiro abre sobre o dado e fecha fora dele.
  document.addEventListener("pointerdown", event => {
    const target = datumFrom(event.target);
    if (target) showTooltip(target);
    else if (activeDatum) hideTooltip();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") hideTooltip();
  });
  window.addEventListener("scroll", hideTooltip, { passive: true });
  window.addEventListener("resize", hideTooltip, { passive: true });
})();

/* ---- Rodapé comum e filhos ---- */
(() => {
  "use strict";

  const FOOTER_H = 84;
  const homeView = document.querySelector('.view[data-view="home"]');
  const stage = document.querySelector('.stage');
  const childStates = new WeakMap();

  cleanupPreviousEndcap();
  installHostProgressOverride();
  installHomeFooter();
  installChildFooters();

  function cleanupPreviousEndcap(){
    document.querySelector('.arco-global-footer')?.remove();
    document.querySelectorAll('.arco-global-footer-spacer').forEach(node => node.remove());
    document.getElementById('arco-global-footer-style')?.remove();
    document.documentElement.classList.remove('arco-endcap-visible');
  }

  function footerMarkup(){
    const footer = document.createElement('footer');
    footer.className = 'arco-unified-footer';
    footer.setAttribute('aria-label','Portfolio closing');
    footer.innerHTML = `
      <p class="arco-unified-footer__label"><span>Traffic tracked</span> <i aria-hidden="true">|</i> <span>Google&nbsp;Analytics</span></p>
      <p class="arco-unified-footer__seal">daCosta © <time datetime="2026">2026</time></p>`;
    return footer;
  }

  function footerCss({embedded = false} = {}){
    return `
${embedded ? `
@font-face{
  font-family:"Martian Mono";
  src:url("/assets/fonts/martian-mono-latin.woff2") format("woff2");
  font-style:normal; font-weight:100 800; font-stretch:75% 112.5%; font-display:swap;
  unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;
}
@font-face{
  font-family:"Martian Mono";
  src:url("/assets/fonts/martian-mono-latin-ext.woff2") format("woff2");
  font-style:normal; font-weight:100 800; font-stretch:75% 112.5%; font-display:swap;
  unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;
}
` : ''}
.arco-unified-footer{
  box-sizing:border-box;
  position:relative;
  display:flex;align-items:center;justify-content:space-between;gap:1rem;
  width:100%;height:${FOOTER_H}px;min-height:${FOOTER_H}px;
  margin:0;
  padding:0 max(clamp(1.35rem,5vw,4.5rem),env(safe-area-inset-right,0px),env(safe-area-inset-left,0px));
  overflow:hidden;
  background:#2C2C2C!important;color:#FCFCFC!important;
  border:0!important;
}
.arco-unified-footer__label,
.arco-unified-footer__seal{
  box-sizing:border-box;
  margin:0;padding:0;
  font-family:"Martian Mono",ui-monospace,monospace;
  font-style:normal;font-stretch:100%;line-height:1.4;
  letter-spacing:.12em;text-transform:uppercase;white-space:nowrap;
}
.arco-unified-footer__label{
  font-size:.468rem;font-weight:400;
  text-align:left;color:rgba(255,255,255,.66)!important;
  min-width:0;
}
.arco-unified-footer__label i{font-style:normal}
.arco-unified-footer__seal{
  display:flex;align-items:center;justify-content:flex-end;gap:.35em;flex:none;
  min-width:3.96rem;min-height:1.44rem;
  padding-left:1.035rem;border-left:1px solid rgba(255,255,255,.22);
  font-size:.594rem;font-weight:600;
  color:#FCFCFC!important;text-align:right;
}
@media(max-width:820px){
  .arco-unified-footer__label,.arco-unified-footer__seal{font-size:.54rem}
  .arco-unified-footer__label{white-space:normal}
}
@media(max-width:380px){
  .arco-unified-footer__label i{display:none}
  .arco-unified-footer__label span{display:block}
}

${embedded ? 'html[data-arco-embedded="true"] footer.page-footer{display:none!important}' : ''}
`;
  }

  function installStyle(doc, embedded){
    if (doc.getElementById('arco-unified-footer-style')) return;
    const style = doc.createElement('style');
    style.id = 'arco-unified-footer-style';
    style.textContent = footerCss({embedded});
    doc.head.appendChild(style);
  }

  function installHomeFooter(){
    if (!homeView || homeView.querySelector(':scope > .arco-unified-footer')) return;
    installStyle(document,false);
    homeView.appendChild(footerMarkup());
  }

  function installHostProgressOverride(){
    if (!document.getElementById('arco-child-progress-host-style')){
      const style = document.createElement('style');
      style.id = 'arco-child-progress-host-style';
      style.textContent = 'html[data-arco-child-active="true"] #progress-rail{display:none!important}';
      document.head.appendChild(style);
    }

    const sync = () => {
      const active = document.querySelector('.view[data-active="true"]')?.dataset.view || 'home';
      document.documentElement.dataset.arcoChildActive = String(active !== 'home');
    };
    sync();
    if (stage){
      new MutationObserver(sync).observe(stage,{
        subtree:true,
        attributes:true,
        attributeFilter:['data-active']
      });
    }
  }

  function installChildFooters(){
    document.querySelectorAll('iframe.child__frame').forEach(frame => {
      const prepare = () => {
        let win,doc;
        try {
          win = frame.contentWindow;
          doc = frame.contentDocument;
        } catch {
          return;
        }
        if (!win || !doc?.documentElement || !doc.body) return;

        const view = frame.closest('.view')?.dataset.view;
        if (!view || !['echo','play','atrio','cerne','data'].includes(view)) return;

        doc.documentElement.dataset.arcoEmbedded = 'true';
        installStyle(doc,true);

        /* O shell é o dono da navegação entre projetos. Nunca deixar ARCO
           carregar dentro do próprio iframe. */
        doc.querySelectorAll('a[href="arco.html"],a[href^="arco.html#"]').forEach(link => {
          link.setAttribute('target','_top');
        });

        cleanupChild(view,doc);

        if (!doc.body.querySelector(':scope > .arco-unified-footer')){
          doc.body.appendChild(footerMarkup());
        }

        prepareChildScrollbar(frame,win,doc,view);
      };

      frame.addEventListener('load',prepare);
      try {
        if (frame.contentDocument?.readyState === 'complete' && frame.getAttribute('src') !== 'about:blank') prepare();
      } catch {}
    });
  }

  function cleanupChild(view,doc){
    if (view === 'echo'){
      const ecosystemLabel = [...doc.querySelectorAll('p')]
        .find(node => node.textContent.trim() === 'Ecosystem');
      const ecosystemBlock = ecosystemLabel?.closest('div[data-reveal]') || ecosystemLabel?.parentElement;
      ecosystemBlock?.remove();

      const legacyFooter = [...doc.querySelectorAll('div')].find(node => {
        const children = [...node.children];
        if (children.length !== 3 || children.some(child => child.tagName !== 'SPAN')) return false;
        return children[0].textContent.trim() === 'ECHO' &&
          children[1].textContent.trim() === 'Christian da Costa, Curitiba, Brazil' &&
          children[2].textContent.trim() === '2026';
      });
      legacyFooter?.remove();
    }

  }

  function prepareChildScrollbar(frame,win,doc,view){
    const previous = childStates.get(frame);
    if (previous){
      previous.win.removeEventListener('scroll',previous.schedule);
      previous.win.removeEventListener('resize',previous.schedule);
      previous.resizeObserver?.disconnect();
      previous.cleanupObserver?.disconnect();
      previous.disposeDrag?.();
    }

    installChildScrollbarStyle(view,doc);
    const progress = ensureChildScrollbar(view,doc);
    const disposeDrag = arcoDuploDrag(win,doc,progress.rail,progress.fill);

    let raf = 0;
    const update = () => {
      raf = 0;
      arcoDuploPaint(win,doc,progress.rail,progress.fill);
    };
    const schedule = () => {
      if (raf) return;
      raf = win.requestAnimationFrame(update);
    };

    win.addEventListener('scroll',schedule,{passive:true});
    win.addEventListener('resize',schedule,{passive:true});

    let resizeObserver = null;
    if ('ResizeObserver' in win){
      resizeObserver = new win.ResizeObserver(schedule);
      resizeObserver.observe(doc.documentElement);
      resizeObserver.observe(doc.body);
    }

    /* ECHO é montado por runtime. Durante a estabilização inicial, qualquer
       recomposição que tente devolver os blocos legados é limpa novamente. */
    let cleanupRaf = 0;
    const scheduleCleanup = () => {
      if (cleanupRaf) return;
      cleanupRaf = win.requestAnimationFrame(() => {
        cleanupRaf = 0;
        cleanupChild(view,doc);
        schedule();
      });
    };
    let cleanupObserver = null;
    if ('MutationObserver' in win){
      cleanupObserver = new win.MutationObserver(scheduleCleanup);
      cleanupObserver.observe(doc.body,{childList:true,subtree:true});
      win.setTimeout(() => cleanupObserver?.disconnect(),4000);
    }

    childStates.set(frame,{win,doc,schedule,resizeObserver,cleanupObserver,disposeDrag});
    schedule();
    [60,260,900,2200].forEach(delay => win.setTimeout(scheduleCleanup,delay));
  }

  function installChildScrollbarStyle(view,doc){
    let style = doc.getElementById('arco-child-scrollbar-style');
    if (!style){
      style = doc.createElement('style');
      style.id = 'arco-child-scrollbar-style';
      style.textContent = arcoDuploCss(true) + `
html[data-arco-embedded="true"] .atrio-progress,
html[data-arco-embedded="true"] .echo-trace{
  display:none!important;
}`;
      doc.head.appendChild(style);
    }
  }

  function ensureChildScrollbar(view,doc){
    let rail = doc.getElementById('arco-child-scrollbar');
    if (!rail){
      rail = doc.createElement('div');
      rail.id = 'arco-child-scrollbar';
      rail.className = 'arco-child-scrollbar';
      rail.setAttribute('aria-hidden','true');
      rail.innerHTML = '<span class="arco-child-scrollbar__fill"></span>';
      doc.body.appendChild(rail);
    }
    return {rail,fill:rail.querySelector('.arco-child-scrollbar__fill')};
  }

})();
