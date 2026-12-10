# Isolamento dos demonstrativos do ARCO

## Referência e diagnóstico

A base é o commit `74b36852f128529217a617c22a977c6ac3068939` da `main`. Os HTMLs PT e EN obtidos do GitHub Pages coincidiam byte a byte com o checkout. O estado de referência foi servido sem modificações em outra árvore Git.

- ECHO abria o PLAY em `play.html?estante`. O modal acessava o documento do iframe para consultar classes, comandar a troca de abas e alternar a apresentação fixa e a folha rolável.
- O acionador `gatilho.js` montava ATRIO e CERNE no ARCO. ATRIO executava a reprodução em Shadow DOM e a página-mãe lia o cabeçalho para alternar o mostrador do relógio. O CERNE 0012345 executava no DOM da página-mãe. Os históricos já usavam um iframe interno para isolar o CSS da impressora e o leitor.
- O antigo acionador importava os estilos e o motor combinado. A opção no fim da TROIA e o item CERNE do cabeçalho podiam trocar de superfície. A retomada da rodada 0012345 ficava no módulo editorial do foróptero.
- Quatro vistas antigas (`echo`, `play`, `atrio` e `cerne`) ainda declaravam iframes. Os hashes ativavam as vistas e o shell injetava estilos e rodapé, acompanhava a subseção e lia o DOM dos filhos. A navegação principal já usava as âncoras dos painéis.
- PLAY era produzido pelo build em Python. O gerador i18n localizava a saída e os scripts. O relatório do CERNE e o Lastro ainda tinham links para conteúdos que não aparecem na rodada 0012345 nem nos quatro casos de amostra.

## Arquitetura resultante

| Documento | Responsabilidade |
| --- | --- |
| `arco.html` | Conteúdo editorial, navegação, metrônomo, relógio, foróptero, prévias e animações de inserção e remoção. |
| `echo.html` | Partitura, Montador, áudio do Playbook, busca, ferramentas e leitores. Produzido pelo mesmo build do PLAY. |
| `atrio.html` | Execução local da jornada ATRIO → RATIO → TROIA e dos controles da reprodução. |
| `cerne.html` | Seleção, reprodução e retomada do caso 0012345, além da execução dos quatro históricos. |

As páginas em `en/` são geradas das mesmas fontes. O ARCO define a altura do ATRIO e do CERNE pela viewport útil, descontando o cordão. O preenchimento do ATRIO e o recálculo do painel do CERNE mantêm a retícula. O ECHO preserva a folha A4 escalada no quadro fixo e a rolagem já existente no modo para telas estreitas.

O CERNE abre diretamente no caso 0012345. A página avulsa (`cerne.html?avulso`) oferece um seletor para os cinco casos. No ARCO, a escolha é feita acima do foróptero e determina a URL inicial do iframe. O foróptero lê as prévias públicas dos registros históricos para sua animação. Os registros de execução e a retomada são responsabilidade do documento CERNE. O Rastro do caso 0012345 conserva as 17 passagens registradas, inclusive a descrição estática das etapas anteriores à auditoria.

A TROIA termina na própria superfície. O texto de encaminhamento descreve o registro apresentado. A indicação CERNE no cabeçalho é temática e deixou de ser um controle. Arquivos, dados em memória e minutas da reprodução do ATRIO ficam no ATRIO.

## Contrato de incorporação

`assets/shared/js/demo-frame.js` implementa o contrato. O ARCO atribui a URL ao abrir a superfície e gera um identificador aleatório por montagem em `arco-frame`. A configuração inicial de caso usa o parâmetro `caso`. Sem anfitrião e com `?avulso`, os documentos inicializam pelos próprios controles. O protocolo utiliza apenas mensagens com origem exata, janela remetente esperada, identificador da montagem e estrutura validada. Os quatro campos são `channel: "arco-demo/v1"`, `token`, `type` e `value`.

| Sentido | Mensagem | Valor e efeito |
| --- | --- | --- |
| Demo → ARCO | `ready` | `null`. A página está pronta. |
| ARCO → ATRIO/CERNE | `layout` | `[largura, altura, célula]` em CSS px. Preserva medidas que antes vinham da viewport do ARCO. |
| ARCO → ATRIO/CERNE | `open` | `null`. Inicia após a expansão e a prontidão. |
| ARCO → demo | `stop` | `null`. Interrompe temporizadores ou áudio antes de recolher a superfície. |
| ARCO → demo | `focus` | `null`. Entrega o foco à superfície ativa quando solicitado. |
| Demo → ARCO | `close` | `null`. Recolhe o iframe e o ARCO devolve o foco ao acionador. |
| Demo → ARCO | `error` | `null`. Mostra a falha de carregamento da superfície. |

Aos 15 s sem `ready`, o aviso de carregamento continua e ganha o botão de saída: rede lenta não conta como falha. A falha vem do `error` declarado pelo documento ou do documento já carregado que não responde em 20 s.
| ARCO → ECHO | `format` | `quadro` ou `folha`. Seleciona o enquadramento. |
| ARCO ↔ ECHO | `view` | `partitura` ou `montador`. Sincroniza as abas editoriais. |
| ATRIO → ARCO | `face` | `humano` ou `ia`. Atualiza o mostrador do relógio. |

O reset de incorporação ocorre pelo descarte da instância e uma nova URL ao reabrir. O reinício durante a reprodução continua nos controles do demonstrativo. O progresso do CERNE 0012345 pode ser retomado na mesma aba. Ao fechar, o ARCO remove o listener e descarrega o documento. O iframe interno dos históricos fica restrito ao documento CERNE e preserva o leitor com diálogo e seu CSS próprio.

## Saneamento e compatibilidade

| Área | Arquivos e destino |
| --- | --- |
| Apresentação | `arco.html`, `arco-shell.js`, `arco-home.js`, `arco-partitura.js`, `arco.css`, `arco-home.css` e `repouso.css`. `arco-demonstracoes.js` coordena as superfícies do relógio e do foróptero. |
| Execução do ATRIO | `atrio.html` e `atrio-demo.js`. `demonstracao.js` é o motor da reprodução (três campos, desde 10/12/2026), com estilo em `partida.css` e conteúdo em `partida-dados.js`. |
| Execução do CERNE | `cerne.html`, `cerne-demo.js`, `cerne-casos.js`, `cerne-replay.js`, `cerne.js`, `cerne-historicos.js`, `demonstracao.css` e `cerne.css`. `cerne-lentes.js` ficou com a apresentação do foróptero. O replay retém o formato público da rodada e o Rastro. |
| Execução do ECHO | `echo.html`, `echo-demo.js`, fontes do build em `assets/play/fonte/build/` e saída `play.js` e `play.css`. `play.html` tornou-se um redirecionador leve. |
| Apoio | `demo-frame.js`, `pagina.css`, variantes EN e catálogos i18n. |
| Remoções | Vistas antigas e o código de estilos, carregamento, título e rodapé dos filhos. Arquivos `arco-rail-final.js`, `gatilho.js`, `play-vitrine.js` e `demonstracao-classico.js`. O replay próprio do CERNE sucede a parte ainda ativa do motor clássico. O ECHO institucional anterior já redirecionava a visita direta ao ARCO e não era montado nas vistas existentes. |
| Arquivos de referência | `atrio-arquivo.html` mantém a arquitetura e os registros técnicos anteriores. `cerne-mesa.html` mantém a mesa dos 17 atos e as referências do relatório e do Lastro. Ambos têm variante EN. |

`arco.html#echo` e `#play` resolvem em `#legal-operations`, `#atrio` em `#legal-engineering`, e `#cerne` em `#ai-governance`. Os aliases preservam o idioma. `play.html` sem destino específico vai à seção do ECHO. Seus fragmentos continuam na implementação única em `echo.html`, incluindo `#templates`. Fragmentos institucionais do ATRIO e da mesa do CERNE redirecionam para os arquivos correspondentes. Sem fragmento, a visita direta a `atrio.html`, `cerne.html` ou `echo.html`, fora do ARCO e sem `?avulso`, volta ao painel correspondente (`#legal-engineering`, `#ai-governance`, `#legal-operations`), como antes do isolamento. O mesmo vale para `atrio.html#atrio`, `#ratio` e `#troia`. As demos autônomas ficam em `?avulso`.

## Reprodução da validação

O build permanece estático. Execute `python3 assets/play/fonte/build/build.py`, `node i18n/build.mjs --check` e `node scripts/check-correspondencias.mjs`. Sirva a referência e a branch separadamente via HTTP. Os scripts incluídos no pacote de evidências usam Playwright com Chromium. `ARCO_URL`, `CHROMIUM` e `PLAYWRIGHT_MODULE` permitem apontar o teste funcional para a URL, navegador e instalação local correspondentes.

O pacote de revisão inclui pares PNG em PT e EN com viewport de 1440 × 1000 e 390 × 844, a página de comparação e o resultado da execução. As capturas usam movimento reduzido para alinhar os estados. A validação funcional também percorre aberturas e recolhimentos com movimento normal.

### Resultado funcional

Chromium 155.0.8059.79, quatro combinações de idioma e viewport. A matriz passou em PT e EN, com movimento padrão no desktop e reduzido no mobile. Foram exercitados carregamento sob demanda, retorno de foco, redimensionamento, abas e ferramentas do ECHO, troca de capítulos e reinício do ATRIO, fim da TROIA sem abertura do CERNE, cinco casos do CERNE, consulta do ato, Rastro, execução avulsa e as rotas de compatibilidade. Os testes adicionais abriram as bases de Fundamentos e do Ementário e acionaram o áudio e o metrônomo. A matriz verificou erros JavaScript e requisições locais com falha. O envio de telemetria foi suprimido apenas no navegador de teste.

### Limites da revisão

A validação visual usa Chromium com escala 1. Os painéis editoriais foram comparados em repouso após carregar as imagens e as fontes. A comparação de reprodução inclui a rasterização em um documento separado e eventuais diferenças de subpixel ou enquadramento interno. O histórico 5.0.0 conserva seu leitor em iframe interno. Sua ação de impressão foi verificada por teclado na matriz e por clique do ponteiro no caso de seguro em desktop. Safari, Firefox e dispositivos físicos ficaram fora desta validação.
