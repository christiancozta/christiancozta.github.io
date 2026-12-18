# Demonstrativo do CERNE 6 | geração

Reconstrói, a partir das rodadas oficiais do CERNE 6.0.0.dev1, os 51 registros que o demonstrativo do ARCO reproduz (os 50 testes da amostra e o 0012345) e a gaveta que os seleciona. Nada aqui é servido pelo site: `scripts/` está no `exclude` do `_config.yml`.

## Percurso

1. **Extração**, no repositório do CERNE (ramo `cerne-6.0`), onde estão os bancos:

   ```
   python tools/extrair_demonstrativo.py
   ```

   Abre `dados/bancada6_6.0.0.dev1_extras.sqlite3` (F, R, V e 0012345) e `dados/bancada6_6.0.0.dev1.sqlite3` (matriz do Lote B) só para leitura e grava `dados/demonstrativo/rodadas.json`, fora do git. Rodada oficial: a primeira concluída de cada caso.

2. **Registros**, aqui:

   ```
   python3 scripts/cerne-demonstrativo/gerar_registros.py CAMINHO/rodadas.json
   ```

   Grava `assets/cerne/casos/<slug>.json` e `indice.json` (ao lado deste arquivo). A copy de cada caso, os títulos PT e EN e os pontos registrados estão em `configuracao.py`; as fichas do Lote B, em `loteb_fichas.json`.

3. **Gaveta**, aqui:

   ```
   python3 scripts/cerne-demonstrativo/montar_gaveta.py
   ```

   Reescreve a gaveta das rodadas em `arco.html` e `en/arco.html`, o seletor de `cerne.html` e `en/cerne.html`, as listas de casos de `assets/shared/js/demo-frame.js` e `assets/arco/js/arco-analytics.js` e as entradas correspondentes em `i18n/catalogs/arco.en.json` e `cerne.en.json`. Não sobrescreve chaves em `keep` nem termos invariantes.

4. **Conferência**:

   ```
   node i18n/build.mjs --check
   ```

   Deve terminar em "arquivos em dia", sem órfãs. Se a copy de uma página mudou, `node i18n/build.mjs` regenera o EN.

## O que muda em cada lugar

| Mudança | Onde |
|---|---|
| texto de um caso, título, ponto registrado, nota da régua | `configuracao.py`, depois passos 2 e 3 |
| ordem da gaveta, rótulos, filtros, tempo de reprodução | `montar_gaveta.py`, depois passo 3 |
| nova rodada oficial de um caso | passo 1 a 4 |
| motor da reprodução (linha do tempo, esteira) | `assets/cerne/js/cerne-historicos.js`; o tempo exibido na gaveta replica essa linha do tempo em `reproducao()` |
| gaveta "Método firme" (as três últimas versões, 11 de 12) | à mão em `arco.html`, entre `<!-- cl-ver:inicio -->` e `<!-- cl-ver:fim -->`, fora do trecho que `montar_gaveta.py` reescreve; estilo e comportamento em `cerne-lentes.css` e `cerne-lentes.js` (`.cl-ver`, `.cl-mf`); o cálculo do número em `assets/data/lastro/metricas_cerne_publica.md`, seção 7; depois `node i18n/build.mjs` |

## Garantias

- Bancos abertos só para leitura; a extração não grava em `dados/` fora de `dados/demonstrativo/`.
- Os textos de gabarito presentes em `configuracao.py` são os já publicados como ponto registrado dos V; nenhum gabarito reservado entra aqui.
- Em 17/12/2026, a extração refeita reproduziu os 51 registros publicados byte a byte, e a gaveta montada não alterou nenhum arquivo do site.
