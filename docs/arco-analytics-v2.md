# ARCO Intelligence — implantação parcial v2

Base auditada: dd0f0b50265c828e776c2f056b3793971b50e878 (main). Data: 2026-12-10. Identificador observado: G-GD0Q3Z4KQ9. Configuração privada GA4 não inspecionada.

- Bootstrap único em PT/EN: impede carga da tag em iframe, ambientes locais, modo privado e redirecionamentos. `?analytics=off` persiste por sessão; `?analytics=on` limpa a preferência; `?analytics=test` classifica eventos como automated_test e liga debug_mode.
- Seção: 50% da menor altura seção/viewport por 2 s, documento visível; uma vez por carregamento. Não é prova de leitura.
- Cliques de projetos, Lastro, Rastro, origem, CV, contato, relatório e casos: ações confiáveis do usuário; identificadores estáveis, sem conteúdo livre. Clique de CV não confirma download.
- UTMs preservadas nos redirecionamentos alterados, navegação por hash do ARCO e mudança de idioma; valores alfanuméricos, hífen e sublinhado, até 80 caracteres. Atribuição nativa a validar.
- Não foram alterados CSS, conteúdo editorial, composição, motores demonstrativos nem dados históricos.
- Verificação sintática dos dois scripts de coleta; validação funcional em navegador ainda pendente.
- Pendências: contrato analítico de iframe (ciclos e progresso), refinamento de métricas por indicador, confirmação em navegador, inventário de artefatos de build, filtros IP, medição otimizada, eventos principais, dimensões personalizadas, retenção, consentimento, painel Data Studio e exploração. Não remover eventos históricos. Não ativar filtros permanentes sem validação.
