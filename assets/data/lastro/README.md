# DATA | lastro público

Este diretório reúne derivados públicos mínimos das fontes usadas nas métricas de DATA, ATRIO e ECHO. A base bruta `jurimetria.xlsx`, extraída de sistema interno, contém dados de terceiros e não integra os artefatos públicos atuais. Os indicadores são formulações autorais e não constituem dado oficial do TJPR.

## Arquivos

- `jurimetria_derivada.csv`: agregados mínimos da 2ª Turma Recursal necessários para conferir série mensal, universos, denominadores, teste adversarial, testes de robustez, tempos médios publicados e o indicador individual do autor e a parcela mensal fora do teto de 30 dias, sem linhas processuais nem dados individuais de terceiros.
- `exec_fiscais_res547_derivada.csv`: frente de revisão de execuções fiscais (03.07.2024 a 04.09.2024) sob a Resolução CNJ 547/2024: carteira triada, encaminhamentos à extinção, saneáveis identificados e taxa de saneamento, com o SHA-256 da planilha de origem; sem números de processo nem nomes.
- `exec_fiscais_res547_derivada.sha256`: SHA-256 do derivado das execuções fiscais.
- `jurimetria.sha256`: SHA-256 da base original usada nos cálculos. O hash registra a integridade dos bytes da fonte; não prova, por si só, a fidelidade da extração ao sistema de origem.
- `ementario_publico.xlsx`: 2.758 ementas; somente estrutura de classificação.
- `acervo_publico.xlsx`: 1.192 registros; somente ID sequencial, classe, agrupador e núcleo.
- `precedentes_publico.xlsx`: 631 temas; somente dimensões categóricas, códigos de assunto e presença de tese.
- `mapa_tematico_publico.pdf`: síntese do indicador de 90,2% e da estrutura operacional.
- `diagnostico_corpus_publico.md`: síntese do total de 115.114 registros únicos.
- `operacao_atrio_publica.md`: síntese de rotas, testes, eixos, fases e módulos.
- `cerne_rodadas_derivada.csv`: uma linha por rodada do CERNE 5.0 reproduzida na demonstração (17 atos); tempos, contagens de dúvidas, estados, perguntas, cobertura, tentativas e classificação na régua, sem texto dos atos, prompts nem dados por lente.
- `cerne_rodadas_derivada.sha256`: SHA-256 do derivado do CERNE.
- `metricas_cerne_publica.md`: método, definições, resultados, linha de base ao acaso e limites das métricas do CERNE.
- `ratio_minuta_derivada.csv`: uma linha por conversa do RATIO (52, abr. e mai. de 2026); se chegou à minuta, janela, tempo com pausas cortadas, turnos e marca de texto colado, sem conteúdo nem identificador original.
- `ratio_minuta_derivada.sha256`: SHA-256 do derivado do RATIO.
- `ratio_estatisticas.py`: recalcula as medidas do RATIO a partir do derivado.
- `metricas_ratio_publica.md`: método, resultados e limites do tempo até a primeira minuta.

## Métricas reproduzidas

| Métrica | Natureza | Lastro público |
|---|---|---|
| 899 votos / 1.761 despachos = 51,05% | derivada | `jurimetria_derivada.csv` |
| 881 / 1.711 = 51,49% no recorte integral | derivada | `jurimetria_derivada.csv` |
| 899 / 1.896 = 47,42% como denominador adversarial rejeitado | derivada | `jurimetria_derivada.csv` |
| série mensal NOV/25–MAI/26 e amplitude de +16,18 p.p. (+36,6% em termos relativos: 60,39 ÷ 44,21 − 1) | derivada | `jurimetria_derivada.csv` |
| abril sem entrantes = 60,11%, diferença de −0,28 p.p. | agregada | `jurimetria_derivada.csv` |
| 0 de 6 servidores presentes nas duas pontas recuaram | agregada | `jurimetria_derivada.csv` |
| 13,2 d / 6,9 d / 10,1 d de fila média publicada | agregada | `jurimetria_derivada.csv` |
| fora do teto de 30 dias: 36,5% (jan) → 6,7% (abr), −29,8 p.p.; −5,0 p.p. de fev a abr, sem o recesso (−42,5% em termos relativos: 6,72 ÷ 11,68 − 1) | derivada | `jurimetria_derivada.csv` |
| 600 saneados em 1.543 triados = 38,9% (256 encaminhados à extinção + 344 saneáveis identificados) | derivada | `exec_fiscais_res547_derivada.csv` |
| 153 / 258 = 59,30% do autor | derivada | `jurimetria_derivada.csv` |
| 2.758 ementas catalogadas | direta | `ementario_publico.xlsx` |
| 1.192 registros triados | direta | `acervo_publico.xlsx` |
| 90,2% de redução categorial | derivada | `mapa_tematico_publico.pdf` |
| 631 temas catalogados | direta | `precedentes_publico.xlsx` |
| 483 temas com tese firmada | direta | `precedentes_publico.xlsx` |
| 76,5% com tese firmada | derivada | `precedentes_publico.xlsx` |
| 10,6 min de mediana até a primeira minuta do RATIO (26 de 52 conversas; IC 95% de 4,3 a 38,0) | derivada | `ratio_minuta_derivada.csv` |
| 245 códigos, 9 matérias, 3 ramos e 10 situações | direta | `precedentes_publico.xlsx` |
| 115.114 registros únicos | direta | `diagnostico_corpus_publico.md` |
| 31 rotas, 33 operações HTTP e 188 testes | declarada/agregada | `operacao_atrio_publica.md` |
| 11,1 min de mediana e 12,2 min de média por rodada do CERNE | derivada | `cerne_rodadas_derivada.csv` |
| 37,6 s de crivo por dúvida | derivada | `cerne_rodadas_derivada.csv` |
| 218 dúvidas, 11 afastadas, 67 perguntas | direta | `cerne_rodadas_derivada.csv` |
| 15 de 17 atos concluídos na primeira tentativa | direta | `cerne_rodadas_derivada.csv` |
| 9 de 12 com ponto embargável; 7 de 12 (58,33%) no ponto corrigido, contra 2,1 esperados ao acaso (soma da cobertura: 2,1451) | direta/derivada | `cerne_rodadas_derivada.csv` |
| 0 de 4 rodadas com falha entregues como relatório parcial | direta | `metricas_cerne_publica.md` |

## Limites da verificação

O derivado público permite recalcular as figuras agregadas cuja contagem foi preservada. O teste de abril sem entrantes é publicado como resultado agregado (60,11%) porque as linhas individualizadas necessárias à recomposição foram excluídas por privacidade; o teste dos seis servidores preserva somente a contagem final de recuos. Os tempos de fila também são publicados apenas como agregados, sem linhas individuais. O hash SHA-256 comprova que uma determinada sequência de bytes corresponde à fonte usada, mas não autentica a extração perante o sistema de origem.

A contagem de 31 rotas (33 operações HTTP) e 188 testes registra a versão corrente confirmada pelo autor; os antigos 23 caminhos sob `/v1` e 175 testes eram de uma versão anterior do ATRIO e não valem mais; o código-fonte completo necessário para recontagem independente não integra este derivado público. O lastro, portanto, documenta a declaração sem apresentá-la como verificação externa autônoma.

## Exclusões de privacidade

Foram excluídos nomes, iniciais de pessoas, números de processo, origens processuais, textos integrais, análises, observações, referências internas, credenciais, caminhos de infraestrutura e dados individualizados de produtividade de terceiros.
