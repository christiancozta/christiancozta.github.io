/* Integração visual do painel de reprodução do ATRIO. */
import * as replays from "./replays.js?v=20261209-isolamento";

const SIMBOLOS = {
  ATRIO: new URL("../brand/atrio-rei.svg?v=20261201-brand", import.meta.url).href,
  RATIO: new URL("../brand/ratio-simbolo.svg?v=20261201-brand", import.meta.url).href,
  TROIA: new URL("../brand/troia-simbolo.svg?v=20261201-brand", import.meta.url).href
};

function preparaReplay(sombra, sinalizaFace) {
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
    @container (width >= 48rem) {
      [data-replay] .arco-replay-workspace:has(> aside) {
        /* Os dois intervalos entre as colunas somam 3rem. */
        --painel-min: var(--largura-painel, 16rem);
        grid-template-columns: minmax(0, 11.5rem) minmax(var(--painel-min), var(--painel-fr, 1.2fr))
          minmax(clamp(0px, calc(100% - 11.5rem - var(--painel-min) - 3rem), var(--folha-max, 21rem)), 1fr);
      }
      [data-replay="ATRIO"] .arco-replay-workspace {
        --folha-max: 27rem;
        --largura-painel: 18.5rem;
        --painel-fr: 1.15fr;
      }
    }
    /* A lista usa a largura do painel central, que também divide espaço com a folha. */
    .arco-replay-shell[data-replay="ATRIO"] main ul[class~="@3xl:grid-cols-2"] {
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
    }
    .arco-replay-shell[data-replay="ATRIO"] main ul[class~="@3xl:grid-cols-2"] > li {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: .25rem .75rem;
    }
    [data-replay="ATRIO"] main .truncate { overflow-wrap: break-word; }
    .arco-replay-workspace > main { container: replay-main / inline-size; }

    /* O cabeçalho do cofre compartilha as colunas dos pares original/etiqueta. */
    [data-replay="ATRIO"] main div:has(> [class~="grid-cols-[minmax(0,1fr)_minmax(0,9rem)]"]) {
      display: grid;
      grid-template-columns: minmax(0, 1fr) max-content;
      column-gap: 2px;
    }
    [data-replay="ATRIO"] main [class~="grid-cols-[minmax(0,1fr)_minmax(0,9rem)]"] {
      grid-column: 1 / -1;
      grid-template-columns: subgrid;
    }
    [data-replay="ATRIO"] main [class~="grid-cols-[minmax(0,1fr)_minmax(0,9rem)]"] > :nth-child(even) {
      white-space: nowrap;
    }
    [data-replay="ATRIO"] main div:has(> [class~="grid-cols-[minmax(0,1fr)_minmax(0,9rem)]"]) > p {
      grid-column: 1 / -1;
    }

    @container replay-main (width < 18rem) {
      [data-replay="ATRIO"] main [class~="grid-cols-[minmax(0,1fr)_minmax(0,9rem)]"]:nth-child(2) {
        grid-template-columns: minmax(0, 1fr);
        row-gap: 0;
      }
      [data-replay="ATRIO"] main [class~="grid-cols-[minmax(0,1fr)_minmax(0,9rem)]"]:nth-child(2) > :nth-child(odd) {
        padding-bottom: 0;
      }
      [data-replay="ATRIO"] main [class~="grid-cols-[minmax(0,1fr)_minmax(0,9rem)]"]:nth-child(2) > :nth-child(even) {
        padding-top: .25rem;
        margin-bottom: 2px;
      }
    }
    @container replay-main (width < 25rem) {
      [data-replay="ATRIO"] main [class~="grid-cols-[minmax(0,1fr)_minmax(0,9rem)]"] > span {
        padding-inline: .5rem;
      }
      [data-replay="RATIO"] main dl:is([class~="grid-cols-[minmax(0,8rem)_minmax(0,1fr)]"],
        [class~="grid-cols-[minmax(0,7rem)_minmax(0,1fr)]"],
        [class~="grid-cols-[minmax(0,7rem)_minmax(0,1fr)_auto]"]) {
        grid-template-columns: minmax(0, 1fr);
      }
      [data-replay="TROIA"] main [class~="grid-cols-[6.5rem_repeat(3,minmax(0,1fr))_3rem]"] {
        grid-template-columns: repeat(3, minmax(0, 1fr)) max-content;
      }
      [data-replay="TROIA"] main [class~="grid-cols-[6.5rem_repeat(3,minmax(0,1fr))_3rem]"] > span {
        padding-inline: .375rem;
      }
      [data-replay="TROIA"] main [class~="grid-cols-[minmax(0,1fr)_auto_auto_auto]"] {
        grid-template-columns: repeat(2, max-content) minmax(0, 1fr);
      }
      [data-replay="TROIA"] main :is([class~="grid-cols-[6.5rem_repeat(3,minmax(0,1fr))_3rem]"],
        [class~="grid-cols-[minmax(0,1fr)_auto_auto_auto]"]) > :first-child {
        grid-column: 1 / -1;
      }
    }
  `;
  sombra.append(estilo);

  // Cada troca de capítulo monta um novo quadro com abertura e cabeçalho.
  const atualiza = () => {
    const quadro = montagem.firstElementChild;
    if (!quadro) return;
    const marcas = quadro.querySelectorAll(":scope > header .font-display, :scope > [role='status'] .font-display");
    const nome = marcas[0]?.textContent;
    const simbolo = SIMBOLOS[nome];
    if (!simbolo) return;
    quadro.dataset.replay = nome;
    const [antes, depois] = nome.split("R");
    for (const marca of marcas) {
      marca.previousElementSibling.src = simbolo;
      const letra = document.createElement("span");
      letra.className = "arco-replay-wordmark__r";
      letra.textContent = "R";
      marca.replaceChildren(antes, letra, depois);
    }
  };
  const observador = new MutationObserver(atualiza);
  observador.observe(montagem, { childList: true });
  atualiza();
  let anterior, face = "humano";
  const acompanha = new MutationObserver(() => {
    const partes = sombra.querySelector("header")?.textContent.match(/(ATRIO|RATIO|TROIA)\s*(\d{2})\s*\|/);
    const passo = partes && partes[1] + partes[2];
    if (!passo || passo === anterior) return;
    if (anterior) {
      face = face === "humano" ? "ia" : "humano";
      sinalizaFace?.(face);
    }
    anterior = passo;
  });
  acompanha.observe(montagem, { childList: true, subtree: true, characterData: true });
  return () => { observador.disconnect(); acompanha.disconnect(); };
}

export function cria(o) {
  const controle = replays.cria(o);
  const limpaReplay = preparaReplay(o.sup.firstElementChild.shadowRoot, o.sinalizaFace);
  return {
    ...controle,
    destroi() {
      limpaReplay();
      controle.destroi();
    }
  };
}
