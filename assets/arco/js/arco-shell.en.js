/* GERADO por i18n/build.mjs a partir de arco-shell.js | não editar à mão. */
/* ==========================================================================
   ARCO — casca da página (PT)
   --------------------------------------------------------------------------
   Reúne o que a página usa fora do arco arquitetônico:
   1) cordão → palco: histórico e âncoras;
   2) revelação em scroll, altura do cordão e largura da barra de rolagem;
   3) leituras conceituais (diálogos) e tooltip de lastro dos dados;
   4) indicador de progresso de rolagem;
   5) rodapé do portfólio.
   A composição da home (retícula, painéis, índice) vive em arco-home.js.
   ========================================================================== */
(() => {
  "use strict";
  const percurso = document.querySelector('.rail__link[data-view="home"]');
  const anchors = [...document.querySelectorAll(".rail--competencias .rail__link[data-anchor]")];
  const destinations = anchors.map(link => ({link, node: document.getElementById(link.dataset.anchor)})).filter(p => p.node);
  const stage = document.getElementById("stage");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const aliases = new Map([
    ["echo", "legal-operations"], ["play", "legal-operations"],
    ["atrio", "legal-engineering"], ["cerne", "ai-governance"]
  ]);
  let railRaf = 0;
  function syncRail() {
    railRaf = 0;
    let selected = null;
    const rail = document.querySelector(".rail");
    const marker = Math.max(0, rail?.getBoundingClientRect().bottom || 0) + Math.min(100, innerHeight * .12);
    for (const p of destinations) if (p.node.getBoundingClientRect().top <= marker) selected = p.link;
    if (scrollY > 0 && document.documentElement.scrollHeight - scrollY - innerHeight <= 2) selected = destinations.at(-1)?.link;
    anchors.forEach(link => {
      if (link === selected) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    percurso?.setAttribute("aria-current", String(!selected));
  }
  function scheduleRail() { if (!railRaf) railRaf = requestAnimationFrame(syncRail); }
  addEventListener("scroll", scheduleRail, { passive:true });
  addEventListener("resize", scheduleRail, { passive:true });
  addEventListener("hashchange", scheduleRail);
  addEventListener("load", scheduleRail);
  scheduleRail();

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

  function route() {
    const hash = location.hash.slice(1);
    const alias = aliases.get(hash);
    const alvo = document.getElementById(alias || hash);
    if (alias) history.replaceState(history.state, "", location.pathname + location.search + "#" + alias);
    if (alvo) {
      alvo.scrollIntoView({ block:"start", behavior:"instant" });
      stage.focus({ preventScroll:true });
    } else if (!hash || hash === "home") {
      scrollTo({ top:0, behavior:"instant" });
    }
    scheduleRail();
  }
  addEventListener("popstate", route);
  addEventListener("hashchange", () => { if (aliases.has(location.hash.slice(1))) route(); });
  if (location.hash) requestAnimationFrame(route);
  document.querySelectorAll("button[data-view=home]").forEach(button => {
    button.addEventListener("click", () => {
      if (location.hash) history.pushState({}, "", location.pathname + location.search);
      route();
      stage.focus({ preventScroll:true });
    });
  });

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
      if (location.hash !== "#" + id) history.pushState({view:"home"}, "", location.pathname + location.search + "#" + id);
      const target = document.getElementById(id);
      target?.scrollIntoView({block:"start", behavior: reduce ? "auto" : "smooth"});
    }));

  /* A troca de idioma preserva o painel em quadro. */
  document.querySelectorAll(".arco-lang a").forEach(link =>
    link.addEventListener("click", () => {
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
const arcoDuploCss = () => {
  const rail = '#progress-rail';
  const thumb = '.progress-rail__fill';
  const root = 'html';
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
    arcoDuploPaint(window,document,rail,fill);
  };
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(paint);};
  arcoDuploDrag(window,document,rail,fill);
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  addEventListener('load',schedule);
  document.fonts?.ready.then(schedule);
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

/* ---- Rodapé do portfólio ---- */
(() => {
  "use strict";

  const FOOTER_H = 84;
  const homeView = document.querySelector('.view[data-view="home"]');

  cleanupPreviousEndcap();
  installHomeFooter();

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

  function footerCss(){
    return `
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

`;
  }

  function installStyle(doc){
    if (doc.getElementById('arco-unified-footer-style')) return;
    const style = doc.createElement('style');
    style.id = 'arco-unified-footer-style';
    style.textContent = footerCss();
    doc.head.appendChild(style);
  }

  function installHomeFooter(){
    if (!homeView || homeView.querySelector(':scope > .arco-unified-footer')) return;
    installStyle(document);
    homeView.appendChild(footerMarkup());
  }

})();
