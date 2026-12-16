/* ARCO Intelligence — autoridade única de coleta. */
(() => {
  "use strict";
  if (window.ArcoAnalytics) return;
  const id="G-GD0Q3Z4KQ9", key="arco.analytics.mode";
  const url=new URL(location.href), embedded=window.top!==window.self;
  const campaign=["utm_source","utm_medium","utm_campaign","utm_content","utm_term","utm_id"];
  const valid=v=>typeof v==="string" && /^[a-z0-9][a-z0-9_-]{0,79}$/i.test(v);
  let mode="on";
  try { mode=sessionStorage.getItem(key)||"on"; } catch {}
  const requested=url.searchParams.get("analytics");
  if(!embedded && ["on","off","test"].includes(requested)){
    mode=requested;
    try { if(mode==="on")sessionStorage.removeItem(key);else sessionStorage.setItem(key,mode); } catch {}
  }
  if(!["on","off","test"].includes(mode))mode="off";
  const enabled=!embedded && !window.__arcoRedirecting && mode!=="off" &&
    ["christiancozta.github.io","christian-pro.is-a.dev"].includes(location.hostname) &&
    !["vitrine","inteira","estante"].some(k=>url.searchParams.has(k));
  const clean=new URL(url.origin+url.pathname);
  for(const k of campaign){const v=url.searchParams.get(k);if(valid(v))clean.searchParams.set(k,v);}
  const defaults={content_language:document.documentElement.lang.toLowerCase().startsWith("en")?"en":"pt",
    traffic_context:mode==="test"?"automated_test":"external",tracking_version:"v2",page_location:clean.href};
  const events=new Set(["section_view","project_open","demo_start","demo_interaction","demo_complete","demo_exit","demo_case_select","competency_open","market_term_select","evidence_open","metric_open","methodology_open","report_open","publication_click","cv_download","contact_click"]);
  const fields=new Set(["section","project","module","demo","case_id","element_id","interaction_source","interaction_type"]);
  function emit(event,params={}){
    if(!enabled||!events.has(event)||typeof window.gtag!=="function")return;
    const p={...defaults};
    for(const [k,v] of Object.entries(params))if(fields.has(k)&&valid(v))p[k]=v.toLowerCase();
    try{window.gtag("event",event,p);}catch{}
  }
  window.ArcoAnalytics=Object.freeze({mode,enabled,emit});
  if(!embedded)document.addEventListener("click",event=>{
    const a=event.target instanceof Element&&event.target.closest("a[href]");
    if(!a)return;
    let target;try{target=new URL(a.href,location.href);}catch{return;}
    if(target.origin!==url.origin||!/\.html$/.test(target.pathname)||target.pathname===url.pathname)return;
    if(mode!=="on"&&!target.searchParams.has("analytics"))target.searchParams.set("analytics",mode);
    if(target.pathname.replace(/^\/en\//,"/")===url.pathname.replace(/^\/en\//,"/"))
      for(const k of campaign)if(!target.searchParams.has(k)&&clean.searchParams.has(k))target.searchParams.set(k,clean.searchParams.get(k));
    if(target.href!==a.href)a.href=target.href;
  },true);
  if(!enabled)return;
  window.dataLayer=window.dataLayer||[];
  window.gtag=function(){window.dataLayer.push(arguments);};
  window.gtag("js",new Date());
  window.gtag("set",defaults);
  const config={...defaults,allow_google_signals:false,allow_ad_personalization_signals:false};
  if(mode==="test")config.debug_mode=true;
  window.gtag("config",id,config);
  const script=document.createElement("script");
  script.async=true;script.src="https://www.googletagmanager.com/gtag/js?id="+id;
  document.head.appendChild(script);
})();
