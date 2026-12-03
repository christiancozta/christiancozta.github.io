# RATIO ▪ tempo até a primeira minuta ▪ lastro público

Christian da Costa ▪ reapuração de 22.10.2026 (v2) ▪ derivado: `ratio_minuta_derivada.csv`

Este documento sustenta o número do RATIO publicado no Rastro do ARCO. O número se recalcula a partir do derivado público com `ratio_estatisticas.py`. O export de conversas e os scripts que o leem ficam reservados: o export contém o texto das conversas.

## 1. Por que a primeira apuração foi descartada

A v1 (mediana de 11,49 min em 171 conversas) media a janela até a última ocorrência de quatro expressões em qualquer conversa do período. A reapuração mostrou:

- **Só 33 das 171 conversas eram do RATIO.** As demais eram uso geral, LUX, projetos de desenvolvimento e outros GPTs.
- **Em 56 das 171, a primeira mensagem do usuário já trazia uma das expressões**, isto é, uma decisão colada. As três menores janelas (0 s) eram decisões coladas; uma delas, de outra Turma.
- A expressão regular de "É o relatório" capturava também a conjunção "e o relatório" (2 casos na última ocorrência; impacto pequeno, mas erro de método).

A v1 media a presença de linguagem decisória no histórico de conversas, não o funcionamento do RATIO.

## 2. Método (v2)

| Elemento | Definição |
|---|---|
| Fonte | Export das conversas da conta do autor, processado localmente, somente leitura |
| Universo | Conversas do GPT do RATIO, identificado pelo modelo de conversa no export; o próprio sistema se identifica como "RATIO, Fase N" nas respostas |
| Recorte | Início entre 17.10.2025 e 31.05.2026; na prática, abr. e mai. de 2026 (52 conversas) |
| Início | Primeira mensagem do usuário |
| Fim | Primeira resposta do RATIO com minuta com dispositivo: mais de 1.500 caracteres e "Ante o exposto" na parte final do texto |
| Tempo com pausas cortadas | Soma dos intervalos entre mensagens até a minuta, com cada pausa limitada a 30 min |
| Turnos | Mensagens do usuário antes da minuta |

Na conferência da heurística, 18 das 26 minutas trazem também fórmula de voto ou "relatório dispensado".

## 3. Resultados

| Medida | Valor |
|---|---|
| Conversas do RATIO no período | 52 |
| Chegaram à minuta | 26 (50%) |
| Janela até a primeira minuta | mediana de **10,6 min**; P25 4,2; P75 41,9; IC 95% da mediana de 4,3 a 38,0 min |
| Tempo com pausas acima de 30 min cortadas | mediana de 10,6 min; P75 33,6; máximo de 85,7 min |
| Turnos do usuário até a minuta | mediana de 3 (P25 2,2; P75 4) |

As conversas que não chegaram à minuta terminaram nas fases anteriores (intake e admissibilidade) ou foram interrompidas. O export não permite distinguir os dois casos.

## 4. Limites de interpretação

- **Amostra pequena (26 minutas).** O intervalo de confiança da mediana vai de cerca de 4 a 38 minutos; o número de referência não sustenta precisão decimal.
- **Decisões coladas no recorte.** Em 2 das 26 conversas com minuta, a primeira mensagem já trazia texto com dispositivo (coluna `texto_colado_com_dispositivo`). Elas permanecem na mediana publicada. Sem elas, a mediana é de 11,9 min em 24 minutas (IC 95% de 4,6 a 43,2 min).
- **Conta do autor.** O export cobre só o uso individual na conta do autor, não o uso coletivo da equipe.
- **Heurística de texto.** A minuta é identificada por padrão de texto, não por marcação do sistema; 8 das 26 não trazem fórmula de voto reconhecível.
- **Janela de interação, não trabalho.** A medida não inclui leitura dos autos, revisão posterior nem a finalização jurídica da minuta, e não se compara a um tempo sem IA.

## 5. Como conferir

1. Conferir o hash do derivado: `sha256sum ratio_minuta_derivada.csv` deve resultar em `67e59dc641ce9ccb84549e65bdd9df03fe400145f30cb53a4f7420b6a0ebaa8f`.
2. Rodar `python3 ratio_estatisticas.py` no mesmo diretório: recalcula a tabela da seção 3.
3. O derivado traz uma linha por conversa, sem conteúdo e sem identificador original: ordem, mês de início, se chegou à minuta, janela, tempo com pausas cortadas, turnos e a marca de texto colado com dispositivo.
