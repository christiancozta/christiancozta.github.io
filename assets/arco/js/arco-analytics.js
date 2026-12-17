/* ARCO Intelligence v2 — observação sem alteração de apresentação. */
(() => {
  "use strict";
  const api=window.ArcoAnalytics;if(!api?.enabled)return;
  const projects={"legal-operations":"echo","legal-engineering":"atrio","ai-governance":"cerne"};
  const ids=["frentes","legal-operations","legal-engineering","ai-governance","lastro","rastro","fronteira","contato"];
  const emit=api.emit, sectionParams=section=>({section,project:projects[section]});
  const recorded=new Set(),since=new Map(),sections=ids.map(id=>document.getElementById(id)).filter(Boolean);
  function sample(){
    const now=performance.now(),vh=window.innerHeight;
    for(const el of sections){
      if(recorded.has(el.id))continue;
      const r=el.getBoundingClientRect(),overlap=Math.max(0,Math.min(r.bottom,vh)-Math.max(r.top,0));
      const visible=document.visibilityState==="visible"&&!document.querySelector("dialog[open]")&&r.height>0&&overlap>=Math.min(vh,r.height)*0.5;
      if(!visible){since.delete(el.id);continue;}
      if(!since.has(el.id))since.set(el.id,now);
      if(now-since.get(el.id)>=2000){recorded.add(el.id);since.delete(el.id);emit("section_view",sectionParams(el.id));}
    }
  }
  if(sections.length){
    setInterval(sample,200);
    document.addEventListener("visibilitychange",()=>since.clear());
    addEventListener("scroll",sample,{passive:true});addEventListener("resize",sample,{passive:true});
  }
  const cases=new Set(["stf-indenizacao-previa-saneamento","stf-tutela-inibitoria-sem-lucro","stf-ementa-reclamacao","stf-provido-ou-desprovido","stf-iss-franquia-postal","stf-anuidades-inscricao","stf-desempate-defensoria","stf-exclusividade-policia-civil","stf-teto-rpv-ampliado","stf-anterioridade-beneficio-fiscal","stj-previdencia-coisa-julgada","stj-atraso-obra-sfh","stj-responsabilidade-pre-contratual","stj-desapropriacao-honorarios","stj-arrematacao-preco-vil","tjpr-seguro-protecao-financeira","tjpr-tarifa-avaliacao","tjpr-tarifa-avaliacao-laudo","tjpr-poupanca-plano-verao","tjpr-cartao-consignado-rmc","tjpr-honorarios-sem-advogado","tjpr-cartao-consignado-tarifa-emissao","ficticio-vinculo-28-meses","ficticio-remuneracao-base-calculo","ficticio-dobro-recurso-fornecedora","ficticio-preliminar-pericia","ficticio-credito-midia-paga","ficticio-protecoes-sem-rol","ficticio-execucao-afastada-mantida","ficticio-imoveis-sem-fraude","ficticio-torre-servico-restrito","ficticio-multa-40-em-20","ficticio-aviso-previo-fora-recurso","ficticio-prescricao-seis-anos","ficticio-dano-moral-afastado","ficticio-advertencias-poder-disciplinar","ficticio-honorarios-sem-advogado","ficticio-grupo-economico-124","ficticio-cessao-gratuita","ficticio-reducao-20-desprovido","voto-vinculo-pessoa-juridica","voto-software-consumo","voto-marketing-digital-insumo","voto-representante-comercial","voto-desconsideracao-execucao-fiscal","voto-torre-compartilhada","voto-multa-fgts-culpa-reciproca","voto-loteamento-inspecao-solo","voto-multa-locacao-transferencia","voto-suspensao-alvara-decreto","0012345"]);
  const project=v=>["echo","atrio","cerne"].includes(v)?v:undefined;
  document.addEventListener("click",event=>{
    if(!event.isTrusted||!(event.target instanceof Element))return;
    const el=event.target,nav=el.closest("[data-anchor],a[data-hm-go]");
    if(nav){const dest=nav.dataset.anchor||nav.getAttribute("href")?.slice(1);
      if(projects[dest])emit("project_open",{...sectionParams(dest),interaction_source:nav.closest(".rail")?"rail":"panel"});}
    const comp=el.closest("[data-lx] button[data-c]");
    if(comp&&comp.getAttribute("aria-expanded")!=="true")emit("competency_open",{section:"lastro",project:project(comp.dataset.p),element_id:comp.dataset.c,interaction_source:"index"});
    const term=el.closest("[data-lx] button[data-t]");
    if(term&&term.getAttribute("aria-expanded")!=="true"){
      const p={section:"lastro",project:project(term.dataset.p),element_id:term.dataset.t,interaction_source:"index"};
      emit("market_term_select",p);
      queueMicrotask(()=>{const ev=document.getElementById("lx-"+term.dataset.t);if(ev&&!ev.closest("[hidden]"))emit("evidence_open",p);});
    }
    const cross=el.closest("a[data-lx-c]");
    if(cross)emit("competency_open",{section:"lastro",element_id:cross.dataset.lxC,interaction_source:"cross_link"});
    const tab=el.closest("#rastro [role=tab]");
    if(tab&&tab.getAttribute("aria-selected")!=="true")emit("metric_open",{section:"rastro",element_id:tab.id,interaction_source:"tab"});
    const filter=el.closest("#rastro button[data-tag]");
    if(filter&&filter.getAttribute("aria-pressed")!=="true")emit("metric_open",{section:"rastro",element_id:filter.dataset.tag,interaction_source:"filter"});
    const origin=el.closest("[data-hm-origem]");
    if(origin)emit("methodology_open",{project:project(origin.dataset.hmOrigem?.replace(/^origem-/,"")),element_id:"origin",interaction_source:"panel"});
    const cb=el.closest("[data-cl-caso]");
    if(cb&&cases.has(cb.dataset.clCaso))emit("demo_case_select",{section:"ai-governance",project:"cerne",demo:"round",case_id:cb.dataset.clCaso==="0012345"?"default":cb.dataset.clCaso,interaction_source:"menu",interaction_type:"select"});
    const a=el.closest("a[href]");if(!a)return;
    let u;try{u=new URL(a.href,location.href);}catch{return;}
    const path=u.pathname.toLowerCase(),parent=a.closest("section[id]"),section=parent&&ids.includes(parent.id)?parent.id:undefined;
    if(u.origin===location.origin&&/\/cv-christian_dacosta(?:-en)?\.pdf$/.test(path))emit("cv_download",{section,element_id:path.endsWith("-en.pdf")?"cv-en":"cv-pt",interaction_source:"link"});
    else if(u.protocol==="mailto:"||u.hostname==="wa.me"||/(^|\.)linkedin\.com$/.test(u.hostname))emit("contact_click",{section,element_id:u.protocol==="mailto:"?"email":u.hostname==="wa.me"?"whatsapp":"linkedin",interaction_source:"link"});
    else if(u.origin===location.origin&&/\/relatorio-cerne\.html$/.test(path))emit("report_open",{section,project:"cerne",element_id:"cerne-report"});
    else if(u.origin===location.origin&&path.includes("/assets/data/lastro/")){
      const filename=path.split("/").pop().replace(/\.[a-z0-9]+$/,"").replace(/[^a-z0-9_-]/g,"-");
      emit("evidence_open",{section,element_id:filename,interaction_source:"source_link"});
      if(section==="rastro")emit("metric_open",{section,element_id:filename,interaction_source:"source_link"});
    }else if(/^(?:doi\.org|(?:[a-z0-9-]+\.)?ufpr\.br)$/.test(u.hostname))emit("publication_click",{section,interaction_source:"link"});
  },true);
})();
