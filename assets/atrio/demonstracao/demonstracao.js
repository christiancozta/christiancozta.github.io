/* ==========================================================================
   Legal Engineering: a demonstração (módulo ES, importado só no clique).
   ATRIO, RATIO e TROIA (versão em português) usam as novas reproduções
   (replays.js, montadas num shadow root). O CERNE e a versão inglesa seguem
   no motor anterior (demonstracao-classico.js), inalterado.
   ========================================================================== */
import * as classico from "./demonstracao-classico.js?v=20261130-replays";
import * as replays from "./replays.js?v=20261130-replays";

export function cria(o) {
  const ini = String(o.inicio || "");
  if (o.en || ini.startsWith("cerne")) return classico.cria(o);
  delete o.sup.dataset.cap;
  return replays.cria(o);
}
