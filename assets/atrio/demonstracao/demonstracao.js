/* ==========================================================================
   Legal Engineering: a demonstração (módulo ES, importado só no clique).
   ATRIO, RATIO e TROIA usam as novas reproduções (replays.js, montadas num
   shadow root), em português e em inglês (o.en). O CERNE segue no motor
   anterior (demonstracao-classico.js), inalterado.
   ========================================================================== */
import * as classico from "./demonstracao-classico.js?v=20261130-r1-mobile";
import * as replays from "./replays.js?v=20261130-r1-mobile";

export function cria(o) {
  const ini = String(o.inicio || "");
  if (ini.startsWith("cerne")) return classico.cria(o);
  delete o.sup.dataset.cap;
  return replays.cria(o);
}
