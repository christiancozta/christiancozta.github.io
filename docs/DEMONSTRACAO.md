# Demonstração de Legal Engineering (ATRIO → RATIO → TROIA) e o 4º estado (CERNE)

## Desenho atual: três campos (10/12/2026)

`replays.js` (artefato compilado do laboratório) foi substituído por um motor próprio, sem framework: `demonstracao.js` (motor), `partida.css` (estilo) e `partida-dados.js` (conteúdo PT e EN, extraído sem alteração do artefato anterior). O contrato com o ARCO (`demo-frame.js`, mensagens `open`, `stop`, `focus`, `layout`, `ready`, `close`, `face`) não mudou.

- Cada módulo tem campo, cor e código de leitura próprios; a paleta é a mesma (#2C2C2C, #FCFCFC, terracota do ATRIO). Papel é registro, grafite é processamento.
- ATRIO, a antessala: chão terracota com a retícula da home, documento fixo, cofre e backend em grafite. Índice em 3 × 3, as nove casas do rei.
- RATIO, o tabuleiro: chão grafite, relógio IA | Humano, coluna de seis casas (a linha da rainha). A jogada da IA (Martian Mono) e a resposta humana registrada (papel) dividem a tela fixa; no Parecer, as rotas não seguidas aparecem como variantes.
- TROIA, o tabuleiro virado: chão papel, fileiras quadriculadas em cima e embaixo, minuta ao lado com o trecho marcado, julgadores em casas (terracota derruba, hachura não derruba). Índice no salto do cavalo.
- Troca de módulo: batida do relógio (ATRIO → RATIO) e giro do tabuleiro (RATIO → TROIA), seguidos da abertura do capítulo. O sinal `face` agora acompanha quem age (IA ou humano), não apenas a troca de etapa.
- Mantidos: avanço automático, pausar e retomar, retroceder e avançar, índice clicável, teclado (espaço, setas, Esc), pausa fora de vista, movimento reduzido, revelação por palavras (5 por segundo) e a rolagem da folha até o trecho confrontado.

## Registro histórico

> Registro histórico do desenho da demonstração anterior ao isolamento. Consulte [a arquitetura atual](ARCO_ISOLAMENTO.md) para integração, rotas e execução.

Substitui a jornada gamificada (tabuleiro, peças, registradora, escolhas certas e erradas). A metáfora fica no repouso; o raciocínio assume o movimento.

## Repouso

- Só o relógio de xadrez do RATIO, na gravura de sempre (corpo, mostradores e botões preservados), centrado nas colunas 2 a 7 do painel `#legal-engineering`. Tem a mesma proeminência do foróptero do CERNE: a gravura tem a mesma altura do aparelho em qualquer largura (largura do relógio = largura do foróptero × 380/720 × 1376/970). O relógio inteiro é um `<button>`; abaixo dele, a indicação funcional "Iniciar demonstração", que só aparece quando o acionador está pronto.
- A superfície (`#demonstracao`) é um `div` vazio com `hidden`, logo após o painel: sem altura, linha ou espaço reservado.
- Arquivos carregados com a página: `assets/atrio/demonstracao/repouso.css` e `gatilho.js` (módulo ES, cerca de 8 KB sem compressão). Nada mais.

## Acionamento (`gatilho.js`)

1. No clique, pede em paralelo `demonstracao.js` (que importa `dados.js`) e `demonstracao.css`, por `import()` e `<link>` criado na hora.
2. A superfície grafite (`rgba(44,44,44,.96)`) desce a partir da base do painel, empurrando o conteúdo seguinte, enquanto a página a enquadra abaixo do cordão.
3. Só com a expansão concluída e os recursos carregados a reprodução começa.
4. Ao encerrar, a superfície recolhe pelo movimento inverso, a página volta ao relógio e o foco retorna a ele.

Decisões de implementação:

- A superfície mede uma viewport útil, `100dvh − --rail-h`: o cordão fixo cobriria o topo de uma superfície de `100dvh`. O espaço que ela ocupa na página fecha em quadrados inteiros da retícula (`padding-bottom` calculado), para que o painel do CERNE continue pousando numa linha.
- A superfície fica fora da grade do painel: `arco-home.js` fixa as fileiras dos painéis em pixels (`snap`), e uma superfície dentro da grade transbordaria.
- No cordão, RATIO e TROIA levam à âncora de Legal Engineering (`#legal-engineering`), como os demais projetos levam às suas áreas-mãe; não abrem a demonstração. O foróptero do painel AI Governance abre o capítulo do CERNE: `data-ld-ir="cerne"` (ou `"cerne@3"`, para retomar um passo), lido no momento do clique. O motor continua aceitando `data-ld-ir="ratio"` e `"troia"`.

## Reprodução (`demonstracao.js`)

- Linha do tempo única de 19 passos: ATRIO (9), RATIO (6 fases), TROIA (3 lentes e encaminhamento). Cada passo se executa animado ou de uma vez; ir a um passo remonta a cena do capítulo e aplica de uma vez os anteriores. Avançar, Retroceder, o percurso no cabeçalho e os índices de fases e lentes dão sempre o mesmo estado.
- `Tempo`: todos os intervalos e Web Animations passam por ele. Pausar congela os dois; encerrar cancela tudo. A reprodução pausa sozinha fora de vista (aba oculta ou superfície com menos de 30% visível) e retoma ao voltar, se a pausa foi automática.
- Controles: Retroceder, Pausar/Retomar (Recomeçar no fim), Avançar, Encerrar. Abaixo dos ícones, "Desgovernar" (nome acessível "Desgovernar: ir ao estado final") salta ao estado final, com todas as etapas concluídas; a chegada diz "Percurso saltado. O rastro permanece." (EN: "Ungovern"; "Path skipped. The trace remains."). A ironia é deliberada: o atalho pula o percurso, mas o estado final continua inteiramente governado, e os índices de fases e lentes guardam o rastro de cada passagem. Teclado dentro da superfície: Espaço, setas, Esc. Em pausa, Avançar e Retroceder mostram cada passo concluído.
- Movimento reduzido: nada se desloca, a superfície abre sem animação, os textos aparecem inteiros e as pausas de leitura permanecem.
- Revelação por palavras inteiras, 5 por segundo, com pausa maior depois de pontuação. A montagem da minuta (RI_05) lê ementa e dispositivo no ritmo de leitura e monta os demais parágrafos em ritmo acelerado.

## Rastro

"rastro", na frase de chegada do atalho, abre o registro das passagens na própria superfície, no lugar do palco (Esc ou "Voltar à reprodução" retornam). São 12 passagens, a estrutura da execução registrada: ATRIO (entrada, pseudonimização), RATIO (RI_01 a RI_06), TROIA (três lentes, encaminhamento). Cada uma traz o ator e o que ele registrou: o módulo, o humano, os julgadores e o estado. O conteúdo vem só dos outputs registrados; não há horários, hashes nem versões, que o site não tem, e a nota de limite diz isso. No ATRIO, o registro original usava a taxonomia anterior (PESSOA_01, EMPRESA_01); o rastro aplica a vigente (PARTE_01, CPARTE_PJ_01) e declara a troca.

Os arquivos originais da execução (`estado_do_caso.md`, RI_01 a RI_06, `troia/resultado_troia.md`) ainda não estão no site. Quando houver versões públicas e pseudonimizadas, basta colocá-las em `assets/data/lastro/` e listá-las em `arquivos` (`dados.js`), com `{ rotulo, href }`; o rastro passa a ligá-las no lugar de "ainda não publicados".

## Registros visuais

- Documentos (recurso, minuta, trechos citados): papel `#FCFCFC`, tinta.
- Manifestação da IA: texto aberto sobre o grafite, quadrado de accent no rótulo, formação por palavras.
- Intervenção humana registrada: moldura de traço branco e selo "Humano"; aparece inteira, como registro.
- Rodapé permanente: "Reprodução de execução registrada". O recurso traz "Recurso fictício · linhas ilustrativas".

## Conteúdo (`dados.js`)

- Outputs de RATIO e TROIA: os da jornada do caso 0012345 (25/11/2026; execução `EXE-20261125T1346140300-rodar-3b68957a`, contrato r3), preservados e só reorganizados (posições, matriz, rotas, conferência, adjudicação por julgador).
- RATIO trabalha sobre o documento pseudonimizado: as posições das partes aparecem como `PARTE_01` e `CPARTE_PJ_01`.
- RI_04: as três rotas ficam visíveis; a escolhida é marcada como deliberação humana registrada, com a nota de que não é a única decisão juridicamente admissível. Não há resposta certa ou errada.
- TROIA: em cada lente, a tese contraposta se forma, o trecho da minuta confrontado aparece (e é marcado na minuta ao lado), os dois julgadores automatizados votam em alternância, rodada a rodada, e o estado (resiste ou instável) é selado. A distinção confrontar ≠ auditar fecha o capítulo.
- Taxonomia: Christian da Costa → `PARTE_01`; Banco ECHO → `CPARTE_PJ_01`; CPF → `CPF_01`; endereço → `END_01`; CNPJ → `CNPJ_01`; conta → `CONTA_01`; telefone → `TEL_01`. Todos os valores são fictícios.
- O cofre representa a custódia das correspondências e a pasta de backend, a segregação. Não há imagem de cadeado nem menção a criptografia.
- Recurso e minuta ficam em português também na versão inglesa (`lang="pt-BR"`), como peças do processo.

## 4º estado: o CERNE (`cerne.js`, `cerne.css`, `dados-cerne.js`)

A mesma superfície, com linguagem própria e sem ligação no menu: o percurso ATRIO → RATIO → TROIA some do cabeçalho, a linha do tempo é outra (6 passos, contador próprio, Retroceder, Desgovernar e Recomeçar presos ao segmento) e o grafite dá lugar à retícula da home, que passa a ser o fundo.

- Entradas: o seletor acima do foróptero do painel AI Governance (`assets/cerne/js/cerne-lentes.js`) e, no fim da TROIA, "Continuar a rodada no CERNE". Encerrar no CERNE devolve a página ao painel AI Governance.
- Acima do foróptero, o seletor abre as quatro rodadas 5.0.0 ou o caso da jornada. A TROIA encaminha diretamente ao episódio 0012345. A seleção troca as lentes antes de abrir a impressora. O evento `ld:estado` mantém a retomada do episódio da jornada na aba.
- Desenho: o da tela oficial do CERNE 5 (`cerne5_ui`), com a tradução de cor da `cerne.html` pública e a tipografia do ARCO. Trilho "Rodada em acompanhamento" (status, cinco etapas com lâmpadas, contagens, ato examinado); impressora em peças; folha contínua que sai etapa por etapa (dobra que abre, 900 ms, mola), com carro e tracionadores que giram com o comprimento da folha; serrilha e tesoura no fim; a distinção "confrontar ≠ auditar" fora da folha, sobre a retícula. Gramática distinta da oficial: furos quadrados nas margens de tração, sem raio nos cartões, Martian Mono nos rótulos e números, Cabinet Grotesk nos títulos, Schibsted Grotesk nos textos.
- Cor: tinta #2C2C2C, papel #FCFCFC; azul do CERNE (#4F6BFF) onde há operação; amarelo #E8A628 só no achado (texto em #8A5B00).
- Passos: Admissibilidade, Segmentação, Formação (as 12 unidades, uma a uma), Tribunal (os 10 candidatos, na ordem do registro), Consolidação (tiras por parágrafo, marcas em 7, 8 e 12) e "O que ficou de pé?" (três perguntas com eixos e "o que enfrentar", contrato da fonte, contagens e legenda, ficha de execução, serrilha).
- Conteúdo: episódio `0012345-20261128-002759` (CERNE 5.1.0, cânone congelado, grau 1), registro e vista oficial exportados em `ATRIO\JORNADA\0012345\cerne`. Fora do site, por confidencialidade do método: argumentos de auditoria e contraposição, razões do decisor, prompts, sementes e modelos. HOLD e ABORT não aparecem; o estado público é achado ou afastado.
- Rastro: cinco passagens do CERNE (13 a 17) depois das da TROIA.

## Pendente

- Wireframe próprio da TROIA. A atual segue a direção do handoff (alternância, divergência, estabilidade, encaminhamento) e pode ser refeita sem mexer no motor: basta trocar `montaTroia` e os passos de `passosTroia`.
- Copy do 4º estado e da indicação do foróptero a fechar com Christian antes de publicar em `main`.

## Reproduções ATRIO, RATIO e TROIA: camada de integração em `replays.js`

`replays.js` é o artefato compilado do laboratório (Lovable). Duas camadas foram aplicadas diretamente nele, na função de montagem `nn()`, e precisam ser levadas aos arquivos-fonte (`scripts/arco-export/entry.tsx` e `replay-kit.tsx`) antes de qualquer nova exportação, sob pena de serem sobrescritas:

- **R1 (mobile, `@container (width < 48rem)`)**: documento visível no fluxo vertical, com rolagem própria; cabeçalho e rodapé fora do `sticky`.
- **D1 (01/12/2026, todas as larguras)**:
  - Causa corrigida: `.ld` tem `overflow:hidden` e, por isso, é o contêiner de referência do cabeçalho `sticky top:var(--rail-h)`. O cabeçalho descia `--rail-h` dentro da própria superfície, deixava uma faixa grafite vazia acima, cobria o título e a etapa 01 (que deixava de ser clicável) e empurrava o rodapé para fora da superfície em telas baixas. No fonte: `top-0` no `header` do `Nt` (replay-kit).
  - A reprodução ocupa exatamente a superfície (`100dvh − --rail-h`): cabeçalho e rodapé fixos no fluxo; índice, operação e documento rolam cada um no próprio quadro.
  - O documento ganha largura de objeto central: colunas `11.5rem | 1.2fr | minmax(21rem, 1fr)` (minuta: `1.15fr | minmax(27rem, 1fr)`); a altura do documento acompanha a da superfície, sem o teto de 520px.
  - Nenhum dado é truncado na área de operação (`.truncate` passa a quebrar linha): os dados localizados do ATRIO e os nomes das lentes da TROIA apareciam com reticências.
  - O documento acompanha a marcação: a cada etapa a folha volta ao início; quando surge um trecho marcado fora de vista (trecho confrontado pela TROIA, conferência do RATIO, dados localizados do ATRIO), a folha rola até ele dentro do próprio quadro, sem mover a página. Implementado por `MutationObserver` no shadow root, desligado em `destroi()`.
  - Inalterados: dados, ordem das etapas, tempos, aberturas, alternância cromática, continuidade automática e o motor do CERNE.

## Rodadas históricas no ARCO

As quatro amostras estão em `assets/cerne/casos/`, derivadas da mesa pública 5.0.0. Cada registro preserva ato, perguntas, contagens, identificação e comparação pós-embargos. O acionador carrega apenas o registro selecionado e entrega a prévia à lente. `cerne-historicos.js` reproduz os dados agregados com a folha, o painel e a cadência da mesa pública de 5.0.0. A interface bilíngue está em `assets/cerne/reproducao.html` e no estilo isolado `cerne-historico.css`. O relatório em `relatorio-cerne.html` cobre os 17 casos públicos e liga à mesa completa.
