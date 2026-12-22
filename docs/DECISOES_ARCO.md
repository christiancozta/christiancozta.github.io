# Registro de decisões do ARCO

Fonte única das decisões de copy e estrutura do `arco.html`. Cada entrada traz a data, o item, a decisão e a copy final (PT e EN). Decisões novas entram ao fim.

## Ajustes após a leitura de recrutador (dez/2026)

Origem: handoff de 02/12/2026, r1. Uma decisão por item, fechada por Christian.

### A6. Terminologia

**Corpus (02/12/2026).** O conjunto de 115.114 passa a se chamar "registros processuais" em todo o site, por coincidir com o hero, a seção Legal Engineering, o Rastro e `diagnostico_corpus_publico.md`. "Julgados" sai porque o diagnóstico público não sustenta que todos os registros sejam decisões.
- Faixa do ATRIO: "registros processuais no corpus" / "case records in the corpus".
- Lastro: "Corpus de 115.114 registros processuais do TJPR: …" / "A corpus of 115,114 TJPR case records: …".
- Reconfirmado em 03/12/2026, depois do diagnóstico completo do `corpus_coda.jsonl` (carga de 23/07/2026): 102.051 acórdãos e 13.063 decisões monocráticas, uma linha por número CNJ. A unidade é o processo, não a decisão; "julgados" exigiria ressalva. Fica "registros processuais", sem mudança no site.

**CERNE (03/12/2026).** "Atos" é a unidade auditada; "rodada" fica só onde o texto fala de execução (tempo de rodada por ato, a falha que encerra a rodada). Base: `cerne_rodadas_derivada.csv`, 17 linhas, uma por ato.
- Faixa: "17 atos auditados" / "17 rulings audited".
- Link: "Relatório dos 17 atos" / "Report on the 17 rulings".
- Lastro: "Dezessete atos do TJPR e do STJ auditados: quinze concluídos na primeira tentativa; …" / "Seventeen TJPR and STJ rulings audited: fifteen completed on the first attempt; …".
- Pendente fora do escopo: o título de `relatorio-cerne.html` segue "Relatório das 17 rodadas públicas".

**ECHO (03/12/2026).** O conjunto do 56% (4ª TR) passa a se chamar "fila" em PT e "backlog" em EN, nos quatro pontos que o descrevem. "Acervo" é termo de tribunal; "estoque" também (estoque processual do CNJ) e já designa, na página, o estoque sem despacho da 2ª TR. "Acervo" permanece onde tem outro sentido: narrativa da instância recursal, "acervo documental", "acervo recursal" no Lastro.
- Faixa: "56% da fila destinada antes do fluxo" / "of the backlog routed before the workflow".
- Seção Legal Operations: "56% da fila triada e destinada antes de entrar no fluxo (1.192 processos)" / "of the backlog triaged and routed before entering the workflow (1,192 cases)".
- Rastro: "Parcela da fila triada antes do fluxo" / "Share of the backlog triaged before the workflow"; fórmula "1.192 ÷ total da fila (documento interno, não divulgado)" / "1,192 ÷ total backlog (…)".
- Exceção ao glossário do i18n (acervo → caseload) para este conjunto.
- Pendente fora do escopo: `echo.html` mantém "Fluxo recursal | acervo triado".

### A1. Três feixes: escopo e desenho na faixa, resultado nos fechamentos

**ECHO (03/12/2026).** A faixa deixa de contar o mesmo fato duas vezes (1.192 e 56%) e de apresentar uma decisão de desenho como ganho (−90,2%).
- "1.192 / processos triados" sai (segue na legenda do 56% e no Rastro). Entra "631 / temas de precedentes catalogados" / "precedent topics catalogued" (Rastro, direta, `precedentes_publico.xlsx`). "30 dias" foi descartado por colidir com o teto de 30 dias do ATRIO.
- "−90,2% / dispersão categorial (102 → 10)" passa a "10 / categorias no lugar de 102 assuntos" / "categories replacing 102 subjects". A forma aprovada antes ("102 → 10 / assuntos reclassificados em categorias") invadia a coluna vizinha em até 11 px entre 1200 e 1300 px. O 90,2% segue no Rastro e no Lastro.
- 56% e 2.758 ficam.

**ATRIO (03/12/2026).** As fichas definem o "6" e o "12" como travas automáticas, não como validação humana: `FT_CORPUS.md` (6 interrupções: duplicado, texto insuficiente, erro de extração, erro de OCR, OCR abaixo do mínimo, segredo de justiça) e `FT_LUX.md` (12 hard stops que preservam o trecho original).
- Aba ATRIO: "6 / condições que interrompem a entrada" / "conditions that halt intake"; "12 / hard stops que preservam o texto original" / "hard stops that preserve the original text". 115.114 e 8 ficam.
- Lista única para os três estados (ATRIO, RATIO, TROIA): os números do ATRIO ficam fixos; as listas próprias de RATIO (3 vias, 18 fases, 9 validações humanas, 10 min) e TROIA (4 frentes, 6 gatilhos, 8 hard stops) saem da faixa. Motivo: o TROIA não tem número com lastro, e os "8 hard stops" coincidiam com os da ficha do CERNE.
- Rastro: saem as três linhas do TROIA (fonte "Três feixes (valor declarado)"). As linhas do RATIO ficam; as de 3, 18 e 9 têm a ficha técnica como fonte.
- Lastro do tempo do RATIO resolvido em 03/12/2026: ver "RATIO, tempo até a primeira minuta" ao fim deste registro.
- Observação de grade, anterior a este ajuste: "115.114" invade a coluna vizinha em até 6 px entre 1200 e 1260 px.

**CERNE (03/12/2026).** "67 / perguntas entregues ao revisor" / "questions delivered to the reviewer". "17 atos auditados" (A6) e "11,1 min / mediana por ato" ficam. "11 lentes de auditoria" aguarda o A12c (reserva da contagem de lentes em `METRICAS_CERNE_5.0.md`).

### A2. Atribuição dos números de fechamento (03/12/2026)

Proposta A. Uma linha em Martian Mono acima de cada número, dentro do mesmo bloco (`.hm-res__op`), para que a autoria apareça antes do resultado. Preserva a decisão de 27/11: um número por sistema, resultado da operação que Christian geriu. Janelas e Turmas conferidas com a legenda do Rastro.
- 56%: "Operação da 4ª Turma Recursal, set a nov/2025" / "4th Appellate Panel operation, Sep to Nov 2025" (datas revistas no A12a).
- −24%: "Operação da 2ª Turma Recursal, jan a abr/2026" / "2nd Appellate Panel operation, Jan to Apr 2026". A legenda perde a janela repetida: "de estoque sem despacho, sob o teto de 30 dias que instituí" / "in cases awaiting a judicial order, under the 30-day limit I instituted".
- +23%: "Operação da 2ª Turma Recursal, jan a abr/2026" (mesmo EN).

### A3. Operação e pós-TJPR (03/12/2026)

Fatos confirmados por Christian: ATRIO em uso na 2ª TR de nov/2025 a mai/2026, só com modelos online; APIs do RATIO e do CERNE construídas depois da operação, em 2026; o CERNE existia na operação como módulo do ATRIO; nenhum módulo opera hoje, e o site não diz isso (marca só o período de operação).

Frase acrescentada ao fim da coluna "O sistema" de cada seção:
- ECHO: "Em operação na 4ª Turma Recursal do TJPR, de set a nov/2025." / "In operation at the TJPR 4th Appellate Panel, Sep to Nov 2025." (datas revistas no A12a)
- ATRIO: "Em operação na 2ª Turma Recursal do TJPR, de nov/2025 a mai/2026, sobre modelos online. A API foi construída depois, em 2026." / "In operation at the TJPR 2nd Appellate Panel, Nov 2025 to May 2026, on online models. The API was built afterwards, in 2026." Se o A9 tirar a API da seção, a segunda frase sai.
- CERNE: "Nasceu na operação, como módulo do ATRIO. A versão atual, com API, foi desenvolvida em 2026, após o TJPR." / "Born in the operation as an ATRIO module. The current version, with an API, was developed in 2026, after the TJPR." Sem "contraposição", que na página define o TROIA (tese contraposta a cada hipótese).

### A4. Métrica de qualidade de avaliação no CERNE (03/12/2026)

Proposta A, com correção de denominador. Os 17 atos do lote tinham vício reconhecido em embargos; os 12 são os que tinham o vício ao alcance do texto do ato (os 5 "fora do teste" dependiam dos autos). Fonte: `metricas_cerne_publica.md`, seção Validação.
- "O que mediu": "Em 12 atos com o vício legível no texto e depois reconhecido em embargos, 7 receberam pergunta sobre o ponto corrigido e 2, sobre outro ponto corroborado. 15 de 17 atos concluídos na primeira tentativa." / "In 12 rulings whose defect was legible in the text and later recognized on a motion for clarification, 7 received a question on the corrected point and 2 on another, corroborated point. 15 of 17 rulings completed on the first attempt."
- Não entraram: a linha de base (7 contra 2,1 esperadas ao acaso) e o grupo AVALIAÇÃO na Fronteira.
- Fora do site, só registro: o passo seguinte da frente é uma rodada de controle negativo (atos sem vício), a decidir por Christian.

### A5. Rótulos e narrativa das seções

**A5a (03/12/2026).** Na seção do ATRIO, o rótulo "O que mediu" passa a "O que construiu" / "What it built": corpus e API são inventário. O CERNE mantém "O que mediu". O texto da coluna fica para o A9.

**A5b (03/12/2026).** Mantido. A seção não tem pergunta única: alterna quatro perguntas de demanda (documentos, dados pessoais, origem das conclusões, fragilidades da tese), e a de LGPD é uma delas. Nenhuma foi trocada ou acrescentada.

**A5c (03/12/2026).** O gatilho da aceleração fica só no ATRIO. A primeira coluna do CERNE passa a "Quem revisava as minutas precisava de critério para examinar o raciocínio, além do texto." / "Those reviewing the drafts needed criteria to examine the reasoning, beyond the text." A troca também tira da página "fila de correções", que colidia com "fila" (A6).

### A9. Defensabilidade da API (03/12/2026)

Proposta B: a API fica na seção, declarada. Coerente com `FT_ATRIO.md`, que já registra implementação com apoio intensivo de IA (Claude Code e Codex), sob especificação e revisão do autor.
- "O que construiu": "Corpus de 115.114 registros processuais do TJPR e API especificada em OpenAPI 3.1 e implementada com assistência de IA: 31 rotas e 188 testes automatizados." / "A corpus of 115,114 TJPR case records and an API specified in OpenAPI 3.1 and implemented with AI assistance: 31 routes and 188 automated tests."
- A frase do A3 "A API foi construída depois, em 2026." permanece.
- Lastro e Rastro mantêm a API como estão.

### A7. Vocabulário de mercado (03/12/2026)

Proposta A. O dicionário `ARCO-equivalencias.pdf` não está no repositório, e o Lastro não tinha chave para backlog, throughput ou SLA; valeram os termos que o EN do site já usava.
- −24%: "de estoque sem despacho (backlog), sob o teto de 30 dias (SLA) que instituí" / "in the backlog awaiting a judicial order, under the 30-day SLA I instituted".
- +23%: "de vazão (throughput), métrica acompanhada ao longo da trajetória até revelar a necessidade de governar o raciocínio" (EN já dizia "throughput").
- 56%: sem mudança; "fila" / "backlog" desde o A6.
- "Ponto embargável" permanece no Lastro e no Rastro: é conceito jurídico, e o EN já traduz.

### A8. Fronteira em linguagem plana (03/12/2026)

Fato conferido no diagnóstico do `corpus_coda.jsonl` (carga de 23/07/2026, base DuckDB validada): o corpus está consolidado e preparado para consulta e busca textual, mas não há mecanismo de recuperação (RAG ou busca semântica) construído nem medido. Abertura ("Declarar a fronteira custa menos do que deixá-la ser descoberta.") e listas mantidas.
- Corpo: "Ainda não demonstrado. A face financeira de Legal Ops não fez parte da operação de tribunal, e uma analogia com ela não seria experiência. Em recuperação, o corpus foi preparado para RAG e busca semântica, mas o mecanismo ainda não foi construído nem medido." / "Not yet demonstrated. The financial side of Legal Ops was not part of the court operation, and an analogy with it would not be experience. In retrieval, the corpus was prepared for RAG and semantic search, but the mechanism has not yet been built or measured."
- Subtítulos: "fora da operação de tribunal" / "outside the court operation"; "corpus preparado, mecanismo por construir" / "corpus prepared, mechanism yet to be built".
- Sem grupo AVALIAÇÃO (o A4 ficou na proposta A).
- Fora do site, só registro: um projeto pequeno de recuperação sobre os dados públicos do lastro, avaliado pelo CERNE, fecharia a lacuna de RAG. Não anunciar antes de existir.

### A10. Base de dados e autorização (03/12/2026)

Conferência: a nota do Rastro tratava só da `jurimetria.xlsx` (indicadores), sem misturar bases; o corpus aparecia como público apenas no Lastro. Fatos confirmados por Christian nesta data: implantação no gabinete mediante autorização judicial; corpus só de fontes públicas (portal de jurisprudência do TJPR e API do DataJud); extração dos indicadores feita por ele, no exercício da função, com acesso regular ao sistema, sem autorização específica para publicação.

Proposta A:
- Nota do Rastro: "Projeto autoral em contexto profissional, não oficial do TJPR, implantado no gabinete mediante autorização judicial. O corpus reúne jurisprudência de acesso público, do portal do TJPR e da API do DataJud. Os indicadores vêm de extração própria, feita no exercício da função, com acesso regular ao sistema interno; como contêm dados de terceiros, a base não integra os artefatos públicos, que trazem só derivados agregados e o hash de integridade da fonte." / "An independent project developed in a professional context; not an official TJPR publication; deployed in chambers under judicial authorization. The corpus gathers publicly accessible case law, from the TJPR portal and the DataJud API. The indicators come from my own extraction, made in the course of my duties, with regular access to the internal system; because they contain third-party data, the base is excluded from the public artifacts, which carry only aggregated derivatives and the source integrity hash."
- A nota não afirma autorização para publicar os agregados.

### A11. Linha de objetivo (03/12/2026)

Não aplicado: Christian não quer sinalizar publicamente o que busca. Observação da conferência: a lista de contatos fica na seção Contato, ao fim da página, não no hero.

### A12. Conferências de consistência (03/12/2026)

**A12a. CV e site.** O "16,2 p.p." do CV está no Rastro (+16,18 p.p., 60,39 − 44,21, aba Finalização); os demais números conferem. Datas: Christian confirmou as do CV, 4ª TR de set a nov/2025 e 2ª TR de nov/2025 a mai/2026. Reaplicado no rótulo do 56% (A2), na frase do ECHO (A3) e na legenda do Rastro ("set a nov/2025" / "Sep to Nov 2025"; "nov/2025 a mai/2026" / "Nov 2025 to May 2026"). Pendente no CV, em tarefa separada: "115.114 julgados deduplicados" (site: registros processuais) e "direcionamento automático de 56% do estoque" (site: fila destinada antes do fluxo).

**A12b. Busca do Lastro.** Adiado. Sem resultado em PT e EN: controladoria, controladoria jurídica, legal ops, backlog, throughput, avaliação de IA, red teaming, RAG. Com resultado: SLA, LGPD, AI evaluation. Proposta guardada: sinônimos em `data-k` (KPI Management: controladoria jurídica, Legal Ops, throughput, vazão; SLA & Aging: backlog, estoque sem despacho; LLM & Output Evaluation: avaliação de IA; Adversarial Review: red teaming) e aviso da Fronteira para RAG e demais itens dela. Defeito anotado: sem correspondência, a lista da busca mantém os resultados da consulta anterior.

**A12c. Contagem de lentes.** Pública. "11 lentes de auditoria" fica na faixa; `metricas_cerne_publica.md` passa a reservar só "a composição das lentes".

**A12d. Links.** Todos os internos respondem 200 em PT e EN (lastro, hash, relatório do CERNE, fichas, cópias locais dos CVs). Externos (github.io e DOI) não verificáveis daqui por bloqueio de rede; conferir no domínio publicado.

Fora do escopo, anotado: o rodapé de `data.html` (PT e EN) mantém a nota antiga sobre a base, anterior ao A10.

### RATIO, tempo até a primeira minuta (03/12/2026)

Pendência do A1 fechada com a reapuração v2 de Christian (22.10.2026). Derivado conferido: hash `67e59dc6…aa8f` confere; `ratio_estatisticas.py` reproduz a nota (52 conversas, 26 com minuta, mediana de 10,6 min, IC 95% de 4,3 a 38,0).
- Rastro: "10,6 min / Janela mediana até a primeira minuta (26 de 52 conversas; IC 95% de 4,3 a 38,0 min) / RATIO / Derivada / `metricas_ratio_publica.md`" / "10.6 min / Median window to first draft (26 of 52 conversations; 95% CI 4.3 to 38.0 min)". Substitui "10 min … Três feixes (valor declarado)".
- Lastro: `ratio_minuta_derivada.csv`, `ratio_minuta_derivada.sha256`, `ratio_estatisticas.py` e `metricas_ratio_publica.md`; README atualizado.
- Christian escolheu publicar a mediana da nota (10,6), com as 2 conversas de decisão colada declaradas como limite (sem elas: 11,9 min em 24, IC 4,6 a 43,2).
- Os scripts que leem o export (`indexar.py`, `analisar.py`, `ratio_gpt.py`) não saem.
- Pendente no CV, em tarefa separada: "primeira minuta em cerca de 10 min (mediana)" omite que metade das conversas chegou à minuta e a largura do intervalo.

### Auditoria de design (03/12/2026)

Auditoria do `arco.html` com o critério anti-slop, restrita ao que o handoff deixa mexer (paleta, tipografia, retícula e grade travadas). Christian escolheu aplicar 1, 2 e 4; o 3 (contraste do "≠" amarelo, 1,71:1) fica fora por tocar a paleta.

**1. Ponto médio.** "Caso da jornada · 0012345" → "Caso da jornada 0012345" / "Journey case 0012345" (menu de casos do CERNE).

**2. Travessão nos nomes acessíveis.** "—" → ":" nos `aria-label` dos botões OPS, ENG e GOV, nos `title` dos iframes (ECHO, playbook, ATRIO, CERNE) e nos rótulos das seções de playbook e CERNE, em PT e EN. Sem mudança visual.

**4. Alvos de toque.** Escolhido por Christian, interrompido antes da aplicação. Pendente: área de clique de 24 px (WCAG 2.2, 2.5.8) por pseudo-elemento invisível nos links do hero (frentes e contatos), nos arquivos do Rastro, nos links do rodapé do Rastro, no DOI, no seletor PT/EN e no CV PT/EN do Contato, sem mudança visual. O link "rastro" dentro do texto fica de fora (exceção do critério).

### Legendas dos resultados (03/12/2026)

Revoga o A2. O rótulo da operação acima dos números sai (span `hm-res__op` e seu CSS removidos), e a operação passa para o fim da legenda, com o texto de Christian aplicado literalmente:
- 56%: "da fila triada e destinada antes de entrar no fluxo, sendo 1.192 processos (4ª Turma Recursal, set a nov/2025)" / "of the backlog triaged and routed before entering the workflow, totaling 1,192 cases (4th Appellate Panel, Sep to Nov 2025)".
- −24%: "de estoque sem despacho (backlog), sob o teto de 30 dias (SLA) que instituí (2ª Turma Recursal TJPR, jan a abr/2026)" / "… under the 30-day SLA I instituted (2nd Appellate Panel, TJPR, Jan to Apr 2026)".
- +23%: "de vazão (throughput), métrica acompanhada ao longo da trajetória até revelar a necessidade de governar o raciocínio (2ª Turma Recursal TJPR, jan a abr/2026)" / "in throughput, tracked until it revealed the need to govern reasoning (2nd Appellate Panel, TJPR, Jan to Apr 2026)".

### Três feixes: produtividade e qualidade (04/12/2026)

Decisão de Christian: as faixas levam só métricas de produtividade e de qualidade, no máximo duas por faixa; as de volume ficam no Rastro. A distribuição segue a unidade e o período em que cada número foi medido, não a área. Copy das legendas fechada com ele.
- ECHO: "−90% / de assuntos na classificação (de 102 para 10 categorias)" e "56% / da fila destinada antes do fluxo (1.192 processos, set a nov/2025)".
- ATRIO: "−42% / na parcela acima de 30 dias (de 11,7% para 6,7%, fev a abr/2026)" e "10 min / de mediana até a primeira minuta". O −42% é a versão sem o recesso: janeiro (36,5%) carrega o acúmulo do recesso forense, e o −82% de jan a abr não entra nas faixas.
- CERNE: "+37% / na finalização da equipe (de 44,2% para 60,4%, dez/2025 a abr/2026)" e "58% / dos atos com pergunta no ponto corrigido em embargos (7 de 12; 2,1 ao acaso)". A linha de base, antes fora (ver acima), entra ao lado do 58%.
- Resultado do ECHO: o 56% sobe para a faixa e o fechamento passa a "60,1% / de finalização em abril mesmo sem os servidores que entraram no meio: resultado do método, não da composição da equipe (2ª Turma Recursal TJPR, abr/2026)". A citação e o modal da origem ficam. O número vai com uma casa decimal porque 60,11% não cabia na coluna do número até cerca de 1.900 px; o Rastro mantém 60,11%.
- Saem das faixas: 631, 2.758, 10 de 102, 115.114, 8, 6, 12, 17, 67, 11 e 11,1 min. "6 condições que interrompem a entrada" sai da página (sem fonte publicada).
- Rastro: novas linhas para +36,6% e −42,5% (variações relativas dos números das faixas), 8 tipos de identificador, 12 hard stops (ficha do LUX), 11 lentes (página do CERNE) e 0 de 4 rodadas com falha entregues como relatório parcial. A linha de base corrigida de 2,2 para 2,1 (soma da cobertura: 2,1451), no índice e no README do lastro. Contadores: 30 diretas, 27 derivadas (antes diziam 29 e 25, já defasados).
- Pendente: as fichas "O que construiu" (ATRIO) e "O que mediu" (CERNE) ainda trazem números; a copy nova fica para fechar com Christian.

### Isolamento dos demonstrativos (09/12/2026)

PR #45. Decisões de Christian:
- Fim da TROIA: a jornada termina na própria superfície. Sai o botão "Continuar no CERNE" / "Continue in CERNE", e "CERNE" no cabeçalho da jornada passa a ser indicação temática, sem clique. A nota final fica: "A minuta segue inteira para o CERNE, que a audita sem receber o resultado da TROIA." / "The whole draft goes on to CERNE, which audits it without receiving TROIA's result." Copy aprovada como está.
- Visitas diretas: `atrio.html`, `cerne.html` e `echo.html`, abertos fora do ARCO, sem fragmento e sem `?avulso`, voltam aos painéis `#legal-engineering`, `#ai-governance` e `#legal-operations`, como antes do isolamento. A demo avulsa fica em `?avulso`.

### Lastro em 11 competências (21/12/2026)

Regra de Christian: o Lastro e o CV têm as mesmas 11 competências, e nada entra no CV que não esteja no Lastro. Cada nome é o termo praticado no mercado, conferido em dez vagas de Legal Engineer e em anúncios brasileiros de Legal Ops, controladoria, legaltech e governança de IA; sem termo único, vale o mais usual. Copy fechada por autorização dele.
- Competências (PT / EN): Gestão de equipes e operações jurídicas / Team and legal operations management; Triagem e distribuição de demandas / Legal intake, triage, and distribution; Mapeamento e melhoria de processos / Process mapping and improvement; Gestão do conhecimento / Knowledge management; Indicadores de desempenho / Performance indicators; Revisão e qualidade de peças jurídicas / Quality assurance; Desenho de fluxos de trabalho com IA / AI workflow design; Modelos e automação de documentos / Templates and document automation; Tratamento e qualidade de dados jurídicos / Legal data processing and quality; Avaliação de respostas de IA / AI evaluation; Governança de dados e IA / Data and AI governance.
- Termos: 52, cada um numa só competência. Entram Legal Operations, Team Management, Legal Intake & Triage, High-Volume Litigation, Legal Analytics, Quality Assurance, Legal Drafting e AI Adoption; LLM & Output Evaluation passa a AI Evaluation. Saem Product Thinking, Adversarial Review e Quality Gates: os dois últimos não aparecem nas dez vagas, descrevem o método nas realizações e seguem como sinônimos de busca em `data-k`.
- Etiqueta nova `1º grau` (`lx__tag--grau`, em tinta) para realizações na operação de execuções fiscais, fora dos sistemas; o termo provado só por ela fica em tinta na segunda coluna. Só a revisão das 1.543 execuções tem arquivo público no Rastro; as demais provas do 1º grau são relato do autor, também presente no CV.
- O que é posterior ao TJPR passa a dizer "Após o TJPR (2026)": pseudonimização, API, inventários, OCR, trilha de eventos, três vias e dezoito fases.
- Medidas alinhadas ao CV: SLA & Aging traz −42% (fev a abr/2026) e −24% (jan a abr); o −29,78 p.p. segue no Rastro. KPI Management cita a finalização de 44,2% para 60,4%, com etiqueta CERNE, como na faixa (04/12/2026). AI Evaluation declara que a conferência dos resultados foi do autor, sem avaliador independente. Corpus Engineering: a API do DataJud enriqueceu os registros e não é a fonte da base.
- Abertura (Narro): ECHO aponta para triagem, processos e conhecimento; ATRIO, para fluxos com IA, dados jurídicos e governança de dados e IA; CERNE, para avaliação de respostas de IA e revisão de peças.
- A área do CERNE passa a "AI Evaluation & Governance" no título, na abertura, no feixe, no menu, na legenda do menu e nas descrições; o menu mostra EVALUATION / EVAL. O id `#ai-governance` permanece por causa dos links dos CVs.
- CVs para download (`CV-Christian_daCosta.pdf` e `CV-Christian_daCosta-EN.pdf`) trocados pelas versões Legal Engineering de 21/12/2026, com título LEGAL ENGINEERING | AI EVALUATION | LEGAL OPERATIONS.
- Pendente: data do saneamento de 2 mil processos em 90 dias; 30 dias (portfólio) ou três semanas (LinkedIn) para o desenho do ECHO; 600 saneados (Rastro) e 257 extinções (CV) na mesma frente.

### Fonte das 36 mil (21/12/2026)

Decisão de Christian: vale o que está no decreto, cerca de 36 mil execuções fiscais de todo o estado. Fonte: Decreto Judiciário Conjunto 508/2023 (assinado em 27/07/2023, Diário 3487 de 04/08/2023), cujo anexo prevê cerca de 36.000 processos em quatro fases de três meses, ao Núcleo 4.0 (com adesão ao Juízo 100% Digital) ou às varas de execuções fiscais estaduais de Curitiba; a Resolução 377/2023 estendeu a competência dessas varas a todo o estado.
- Lastro, High-Volume Litigation: "Cerca de 36 mil execuções fiscais de todo o estado, redistribuídas pelo Decreto Judiciário Conjunto 508/2023 ao Núcleo 4.0 e às varas de execuções fiscais estaduais de Curitiba: coordenação da entrada no gabinete e treinamento de outro gabinete no fluxo." / "About 36,000 tax enforcement cases from across the state, redistributed under Joint Judicial Decree 508/2023 to the Núcleo 4.0 unit and to the state tax enforcement courts of Curitiba: coordination of intake in the chambers and training of another chambers team in the workflow." Sai "desde antes de 2023".
- Rastro: linha nova "36.000 · Execuções fiscais de todo o estado previstas para redistribuição (aproximado) · 1º G · Direta · Decreto Judiciário Conjunto 508/2023, anexo", com link para a Pesquisa Única de Athos do TJPR. Contador de diretas: 31.
