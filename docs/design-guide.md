# Precision Minimalism — Design Guide v0.2.0

Baseado no guia e nos tokens originais propostos para nossos projetos. Este documento revisa e consolida as diretrizes; a fonte normativa dos valores é tokens/design.json.

## 1. Direção estética
- **Craft Dark (padrão web):** camadas obsidian/zinc, bordas sutis de 1px, foco no conteúdo. Referências estéticas: Linear, Raycast e Vercel.
- **Swiss Clean (claro):** tipografia rigorosa, espaço, legibilidade. Referências: Stripe, Notion e Apple.
- **Modular Bento & Telemetry:** cards modulares quando úteis; números tabulares para relógios, tabelas e métricas.

Evite preto absoluto como fundo integral, gradientes neon, excesso de glassmorphism e sombras pesadas no escuro. Lucide, traço de 1.75px, é a biblioteca sugerida; ícones nativos consistentes são aceitáveis no Android. Não misture bibliotecas na mesma interface. Não use ícones sem rótulos acessíveis.

## 2. Seis pilares
1. 90/9/1 é orientação estética, não métrica obrigatória: neutros dominam; accent sinaliza ação primária, seleção e foco. Erros e visualização de dados têm prioridade sobre a proporção.
2. No escuro, eleve luminosidade de Canvas → Surface → Elevated → Hover; use bordas sutis decorativas e bordas com contraste suficiente em controles.
3. Raios concêntricos só para contornos visualmente aninhados: max(0, raio externo - recuo). Não se aplica a todos os filhos de cards.
4. Horários, contadores e métricas usam tabular-nums; mono para dados técnicos, não para todo o conteúdo.
5. Espaçamento e alturas seguem grade de 4px; raios e bordas têm escalas próprias (1px de borda, raios 4/6/10/16/20px).
6. Movimento discreto, 150–220ms, ease-out; feedback de clique e foco visível. Respeite movimento reduzido e nunca dependa de animação para transmitir informação.

## 3. Tokens
Não duplique hexadecimais nos componentes. O JSON define tokens comuns, temas dark/light, accents blue/emerald/amber/mono e densidades. CSS e Android XML são gerados, não editados diretamente. Use accent-text para texto em superfícies, text-on-accent para botões preenchidos, border-focus para foco e border-control para limites necessários à identificação de controles.

Accent padrão blue; emerald para produtividade, amber para ferramentas industriais/QA, mono para portfólios. Amber padronizado nesta versão em #f59e0b no escuro, com variante mais escura no claro. Os tons semânticos são independentes dos accents. Combine cor com texto/ícone em status.

## 4. Tipografia
Inter/Geist com fallback de sistema; JetBrains Mono/Geist Mono para telemetria. Nenhuma fonte externa é baixada automaticamente. Títulos semibold, tracking -0.025em, line-height 1.15. Corpo 14px em apps, 16px no mobile/landing; compacto 13px. Labels 12px quando legíveis, com 500 de peso. Use rem no web, sp no Android. Não bloqueie zoom nem escala de fonte.

## 5. Componentes
- Botão primário: accent e texto de contraste validado; secundário/ghost; danger com texto e fundo semânticos. Estados hover, active, focus-visible, disabled. Ações destrutivas com confirmação proporcional.
- Cards: superfície, borda sutil, raio 16px; padding de acordo com densidade. Hover apenas quando interativos; cards acionáveis precisam de semântica real.
- Inputs e seleção: borda de controle (`border-control`), label persistente, foco visível, erro associado via `aria-describedby` e `aria-invalid` (`.field-error`). Checkboxes/radios (`.choice`) e switches (`.switch` com `role="switch"`) preservam área de toque mínima e contraste em `forced-colors`.
- Abas (`.tabs`, `.tab-list`, `.tab`): `role="tablist"`/`tab`/`tabpanel`, seleção com `--accent-subtle`, `--accent-text` e indicador `--accent-primary`, além de navegação por teclado (`ArrowLeft`, `ArrowRight`, `Home`, `End`).
- Overlays e diálogos: fundo sólido como fallback; blur discreto opcional. Prefira `<dialog class="dialog">` nativo com `showModal()`, `Escape`, retorno de foco e `aria-labelledby`. A classe visual sozinha não implementa comportamento de modal.
- Feedback e estados (`loading`/`empty`/`error`): banners semânticos `.feedback--success`, `.feedback--warning`, `.feedback--error` e `.feedback--info`; esqueleto no formato do conteúdo quando apropriado, texto de carregamento para leitores de tela, empty com orientação/ação, error com mensagem e retry quando possível. Não simule loading para ações instantâneas.

## 6. Layout e densidade
Confortável: padding 24px, gap 16px, controles 40px; compacta: 12px, gap 8px, controles 36px; mobile: 16px, gap 12px, controles 48px. Touch target web recomendado 44px (48px no mobile); Android 48dp. Compacto não justifica reduzir área interativa em toque. Container até 1200px, adapte a largura ao conteúdo e contexto. Use grids responsivos, respeite texto ampliado e ordem de leitura.

## 7. Checklist PR/QA
- [ ] Tokens semânticos e versão documentada.
- [ ] Espaçamento e raios apropriados; números tabulares quando necessário.
- [ ] CTA e status distinguíveis, sem depender só de cor.
- [ ] Hover, active, foco, disabled e estados assíncronos pertinentes.
- [ ] Teste teclado, leitores de tela, redução de movimento, zoom 200%, reflow e toque.
- [ ] Valide todos os temas/accents adotados, contraste e ausência de overflow.
- [ ] Em extensão, isole estilos de content script no Shadow DOM.
- [ ] Registre exceções justificadas; não comprometa acessibilidade pela estética.
