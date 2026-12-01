/* ==========================================================================
   Legal Engineering: a demonstração (módulo ES, importado só no clique).
   ATRIO, RATIO e TROIA usam as novas reproduções (replays.js, montadas num
   shadow root), em português e em inglês (o.en). O CERNE segue no motor
   anterior (demonstracao-classico.js), inalterado.
   ========================================================================== */
import * as classico from "./demonstracao-classico.js?v=20261201-d1";
import * as replays from "./replays.js?v=20261201-d1";

const SIMBOLOS = {
  ATRIO: new URL("../brand/atrio-rei.svg?v=20261201-brand", import.meta.url).href,
  RATIO: new URL("../brand/ratio-simbolo.svg?v=20261201-brand", import.meta.url).href,
  TROIA: new URL("../brand/troia-simbolo.svg?v=20261201-brand", import.meta.url).href
};

function aplicaMarca(sombra) {
  const montagem = sombra.lastElementChild;
  const estilo = document.createElement("style");
  estilo.textContent = `
    .arco-replay-shell > header {
      background-color: var(--paper);
      color: var(--graphite);
      --ink: var(--graphite);
    }
    .arco-replay-shell > header > div > .self-start { align-self: auto; padding: 0; }
    .arco-replay-wordmark__r { color: #d94f2d; }
  `;
  sombra.append(estilo);

  // Cada troca de capítulo monta um novo quadro com abertura e cabeçalho.
  const atualiza = () => {
    const quadro = montagem.firstElementChild;
    if (!quadro) return;
    const marcas = quadro.querySelectorAll(":scope > header .font-display, :scope > [role='status'] .font-display");
    for (const marca of marcas) {
      const nome = marca.textContent;
      const simbolo = SIMBOLOS[nome];
      if (!simbolo) continue;
      marca.previousElementSibling.src = simbolo;
      const [antes, depois] = nome.split("R");
      const letra = document.createElement("span");
      letra.className = "arco-replay-wordmark__r";
      letra.textContent = "R";
      marca.replaceChildren(antes, letra, depois);
    }
  };
  const observador = new MutationObserver(atualiza);
  observador.observe(montagem, { childList: true });
  atualiza();
  return () => observador.disconnect();
}

export function cria(o) {
  const ini = String(o.inicio || "");
  if (ini.startsWith("cerne")) return classico.cria(o);
  delete o.sup.dataset.cap;
  const controle = replays.cria(o);
  const limpaMarca = aplicaMarca(o.sup.firstElementChild.shadowRoot);
  return {
    ...controle,
    destroi() {
      limpaMarca();
      controle.destroi();
    }
  };
}
