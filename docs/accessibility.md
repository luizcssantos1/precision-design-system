# Acessibilidade

Meta: WCAG 2.2 AA para interfaces web, com práticas nativas Android. Referência: https://www.w3.org/TR/WCAG22/

O teste automático de tokens verifica 4.5:1 para texto normal em superfícies opacas, texto e status sobre `bg-glass` composto nas superfícies, texto/`accent-text` sobre `accent-subtle` composto nas superfícies, texto sobre accent (inclusive hover), estados semânticos, hover de botão danger e badges; 3:1 para foco, bordas de controles e contraste gráfico de `accent-primary` contra superfícies. Não confundir aprovação de tokens com conformidade de toda a aplicação.

Use border-control em controles cuja delimitação é necessária. border-subtle é decorativa. O foco usa outline opaco com offset, não apenas uma sombra translúcida. Accent-text e accent-primary são papéis distintos. Nunca sinalize sucesso ou erro exclusivamente com cor.

Mantenha rótulos de campos, nome acessível de ícones, ordem de tabulação, gerenciamento de foco em diálogos, leitores de tela, zoom/reflow, alvos de toque, modos de alto contraste e movimento reduzido. Valide manualmente combinações translúcidas e gráficos, estados reais de interação e sobreposições. Para Android, TalkBack, fonte ampliada e área mínima recomendada 48dp. Não usar o tamanho visual de um ícone como área clicável.

O CI combina verificações matemáticas de contraste e integridade dos arquivos gerados com testes Chromium e Axe para as combinações de tema, accent, densidade e templates. Capturas e comparação de PRs estão descritas em qa.md. A auditoria completa continua fora do escopo.
