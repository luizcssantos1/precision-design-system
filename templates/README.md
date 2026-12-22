# Templates iniciais

Starters mínimos sem dependência de framework para acelerar a adoção do Precision Design System com os padrões de isolamento, tokens semânticos e acessibilidade já configurados:

- [Web App (`templates/web-app/`)](web-app/README.md): dashboard/app HTML + CSS + JS puro com landmarks, skip link, troca de tema e validação acessível de formulário.
- [Extensão com Shadow DOM (`templates/extension-shadow-dom/`)](extension-shadow-dom/README.md): content script isolado usando `tokens-shadow.css` dentro de `ShadowRoot` e página de demonstração contra estilos globais de terceiros.
- [Android Java nativo (`templates/android-java/`)](android-java/README.md): tema base day/night, drawables e layout XML consumindo `@color/precision_*` (incluindo `#AARRGGBB`) e `@dimen/precision_*`.

O `playground/` continua servindo como catálogo interativo completo de temas, accents, densidades e estados.

## Governança no projeto consumidor
Cada projeto consumidor deve registrar em seu README (e instruções de agentes):
- Versão/tag ou SHA pinado do `precision-design-system`
- Plataforma, tema, accent e densidade adotados
- Exceções justificadas e checklist visual/acessibilidade validado

O consumo inicial é por cópia versionada dos recursos; não há pacote npm publicado nem alteração automática em projetos consumidores.
