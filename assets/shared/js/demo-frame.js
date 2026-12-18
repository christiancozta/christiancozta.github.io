/* Presentation state and strictly typed analytical signals. */
const channel = "arco-demo/v1";
const viewport = (value) => typeof value === "number" && Number.isFinite(value) && value > 0 && value <= 32768;
const empty = (value) => value === null;
const oneOf = (...values) => (value) => values.includes(value);

const toDemo = {
  layout: (value) => Array.isArray(value) && value.length === 3 && value.every(viewport),
  open: empty, stop: empty, focus: empty,
  format: oneOf("quadro", "folha"),
  view: oneOf("partitura", "montador")
};
const semantic = value => typeof value === "string" && /^[a-z0-9][a-z0-9_-]{0,59}$/.test(value);
const analytics = value => value && typeof value === "object" && Object.keys(value).length === 4 &&
  ["interaction","progress","complete","restart"].includes(value.kind) && semantic(value.id) &&
  ["manual","automatic","skip"].includes(value.mode) && ["echo","atrio","ratio","troia","cerne"].includes(value.module);
const toHost = {
  analytics,
  ready: empty, close: empty, error: empty, back: empty,
  face: oneOf("humano", "ia"),
  view: toDemo.view
};

function connect(peer, token, incoming, outgoing, receive) {
  const origin = location.origin;
  const listen = (event) => {
    if (event.origin !== origin || !peer() || event.source !== peer()) return;
    const data = event.data;
    if (!data || typeof data !== "object" || Object.keys(data).length !== 4 ||
        data.channel !== channel || data.token !== token || typeof data.type !== "string" ||
        !Object.hasOwn(incoming, data.type) ||
        !incoming[data.type](data.value)) return;
    receive(data.type, data.value);
  };
  addEventListener("message", listen);
  return {
    send(type, value = null) {
      if (Object.hasOwn(outgoing, type) && outgoing[type](value)) {
        peer()?.postMessage({ channel, token, type, value }, origin);
      }
    },
    dispose() { removeEventListener("message", listen); }
  };
}

function identity(url) {
  const project={"echo.html":"echo","atrio.html":"atrio","cerne.html":"cerne"}[url.pathname.split("/").pop()];
  if(!project)return null;
  const allowed=["stf-indenizacao-previa-saneamento","stf-tutela-inibitoria-sem-lucro","stf-ementa-reclamacao","stf-provido-ou-desprovido","stf-iss-franquia-postal","stf-anuidades-inscricao","stf-desempate-defensoria","stf-exclusividade-policia-civil","stf-teto-rpv-ampliado","stf-anterioridade-beneficio-fiscal","stj-previdencia-coisa-julgada","stj-atraso-obra-sfh","stj-responsabilidade-pre-contratual","stj-desapropriacao-honorarios","stj-arrematacao-preco-vil","tjpr-seguro-protecao-financeira","tjpr-tarifa-avaliacao","tjpr-tarifa-avaliacao-laudo","tjpr-poupanca-plano-verao","tjpr-cartao-consignado-rmc","tjpr-honorarios-sem-advogado","tjpr-cartao-consignado-tarifa-emissao","ficticio-vinculo-28-meses","ficticio-remuneracao-base-calculo","ficticio-dobro-recurso-fornecedora","ficticio-preliminar-pericia","ficticio-credito-midia-paga","ficticio-protecoes-sem-rol","ficticio-execucao-afastada-mantida","ficticio-imoveis-sem-fraude","ficticio-torre-servico-restrito","ficticio-multa-40-em-20","ficticio-aviso-previo-fora-recurso","ficticio-prescricao-seis-anos","ficticio-dano-moral-afastado","ficticio-advertencias-poder-disciplinar","ficticio-honorarios-sem-advogado","ficticio-grupo-economico-124","ficticio-cessao-gratuita","ficticio-reducao-20-desprovido","voto-vinculo-pessoa-juridica","voto-software-consumo","voto-marketing-digital-insumo","voto-representante-comercial","voto-desconsideracao-execucao-fiscal","voto-torre-compartilhada","voto-multa-fgts-culpa-reciproca","voto-loteamento-inspecao-solo","voto-multa-locacao-transferencia","voto-suspensao-alvara-decreto"];
  const selected=url.searchParams.get("caso");
  return {project,section:{"echo":"legal-operations","atrio":"legal-engineering","cerne":"ai-governance"}[project],
    demo:{"echo":"playbook","atrio":"journey","cerne":"round"}[project],
    case_id:project==="cerne"?(allowed.includes(selected)?selected:"default"):undefined};
}
function cycle(info,source){
  let started=false,finished=false;const seen=new Set();
  const emit=(event,params={})=>window.ArcoAnalytics?.emit(event,{...info,interaction_source:source,...params});
  function start(id){if(!info||started)return;started=true;finished=false;seen.clear();emit("demo_start",{element_id:id,interaction_type:"open"});}
  function exit(reason){if(!started)return;emit("demo_exit",{interaction_type:reason,element_id:finished?"complete":"incomplete"});started=false;}
  function signal(v){
    if(!info||!analytics(v)||!started)return;
    if(v.kind==="restart"){exit("restart");start(v.id);return;}
    if(v.kind==="complete"){if(!finished){finished=true;emit("demo_complete",{module:v.module,element_id:v.id,interaction_type:v.mode});}return;}
    const key=v.module+":"+v.id+":"+v.mode;
    if(v.kind==="progress"&&seen.has(key))return;
    if(v.kind==="progress")seen.add(key);
    emit("demo_interaction",{module:v.module,element_id:v.id,interaction_type:v.kind==="progress"?(v.mode==="automatic"?"automatic_progress":"manual_progress"):v.mode});
  }
  return {start,exit,signal,get started(){return started;}};
}
export function embed(frame, src, receive) {
  const url = new URL(src, location.href);
  if (url.origin !== location.origin) throw new Error("Expected a same-origin demo");
  const token = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
  url.searchParams.set("arco-frame", token);
  const mode=window.ArcoAnalytics?.mode;
  if(mode==="off"||mode==="test")url.searchParams.set("analytics",mode);
  const info=identity(url),measure=cycle(info,"frame");
  let view;
  function surface(value){
    if(info?.project!=="echo")return;
    if(!measure.started){view=value;measure.start(value);return;}
    if(view!==value){view=value;measure.signal({kind:"interaction",id:value,mode:"manual",module:"echo"});}
  }
  const link=connect(()=>frame.contentWindow,token,toHost,toDemo,(type,value)=>{
    if(type==="analytics"){measure.signal(value);return;}
    if(type==="view"&&measure.started)surface(value);
    receive(type,value);
  });
  const leave=event=>{if(!event.persisted)measure.exit("pagehide");};
  addEventListener("pagehide",leave);
  frame.src=url.href;
  return {
    send(type,value=null){if(type==="open")measure.start(info?.demo);if(type==="view")surface(value);if(type==="stop")measure.exit("close");link.send(type,value);},
    dispose(){measure.exit("dispose");removeEventListener("pagehide",leave);link.dispose();}
  };
}
export function acceptHost(receive){
  const token=new URLSearchParams(location.search).get("arco-frame");
  const link=parent!==window&&/^[a-f0-9]{32}$/.test(token||"")?connect(()=>parent,token,toDemo,toHost,receive):null;
  const info=identity(new URL(location.href)),local=cycle(info,"standalone");
  function signal(v){
    if(!analytics(v))return;
    if(link)link.send("analytics",v);
    else if(parent===window){if(!local.started&&v.mode==="manual")local.start(info?.demo);local.signal(v);}
  }
  addEventListener("arco:demo-analytics",event=>signal(event.detail));
  document.addEventListener("click",event=>{
    if(!event.isTrusted||!(event.target instanceof Element)||!info)return;
    const el=event.target;let id;
    if(info.project==="echo"){
      const voice=el.closest(".voz[data-id] .nm"),template=el.closest("#t-list button[data-id]"),tab=el.closest("button[data-tab]");
      if(voice)id="voice-"+voice.closest(".voz").dataset.id;
      else if(template)id="template-"+template.dataset.id;
      else if(tab)id="tab-"+tab.dataset.tab;
      else if(el.closest("[data-eco-virar]"))id="montador";
      else if(el.closest("[data-eco-voltar]"))id="partitura";
      else if(el.closest("#t-copy"))id="copy-template";
      else if(el.closest("#leitor-baixa"))id="download-material";
    }else if(info.project==="cerne"){
      const ctl=el.closest("button[data-ctl]");
      if(ctl&&ctl.dataset.ctl!=="fecha")id="control-"+ctl.dataset.ctl;
      else if(el.closest(".ld-desg"))id="skip";
      else if(el.closest(".ld-saltado__a"))id="findings";
    }else if(el.closest("button[data-ac=toggle]"))id="toggle";
    if(semantic(id))signal({kind:"interaction",id,mode:"manual",module:info.project});
  },true);
  if(parent===window)addEventListener("pagehide",event=>{if(!event.persisted)local.exit("pagehide");});
  return link;
}
