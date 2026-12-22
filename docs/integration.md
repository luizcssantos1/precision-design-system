# Integração com projetos

Fixe uma tag/release ou SHA do Precision Design System. Não importe arquivos de main em runtime. Copie apenas os recursos necessários durante o build (ou mantenha uma cópia versionada e documentada). Não dependa de CDN ou internet para a interface funcionar.

## Web e extensão em página própria
Copie platforms/web/tokens.css, base.css e components.css; carregue nessa ordem. Coloque class="precision-ui" e data-theme/data-accent/data-density no MESMO elemento raiz; em HTML, use o elemento html e remova margin padrão do body no CSS do projeto. Os tokens não carregam fontes. Tema dark/blue/confortável é o padrão.

## Content scripts e overlays em páginas de terceiros
Crie um ShadowRoot e carregue tokens-shadow.css, base.css, components.css dentro dele. Configure atributos data-theme, data-accent e data-density no host; coloque uma raiz .precision-ui dentro do ShadowRoot. Não injete tokens.css global na página visitada. Shadow DOM é isolamento de estilos, não uma fronteira de segurança. Se usar iframe, configure a raiz como página própria.

## Android Java nativo
Copie platforms/android/res/values/colors.xml, dimens.xml e values-night/colors.xml para app/src/main/res. Cores light padrão e dark sob night; selecione modo de tema pelo mecanismo nativo. Os nomes têm prefixo precision_ (ex.: precision_bg_surface, precision_emerald_accent_primary, precision_emerald_text_on_accent). Use Context.getColor(R.color...) ou recursos de tema e getDimensionPixelSize para dp; use sp para texto. Em app com tema fixo escuro, configure também a configuração night do contexto, não misture light com dark por acidente. Integre estilos e widgets nativos do projeto; os XML são fundações de cor/medida, não uma biblioteca completa de componentes Android. Valores CSS como rgba, sombras e fontes não são convertidos automaticamente.

## Atualizações
Leia CHANGELOG, rode npm test e compare visualmente as telas. Registre a versão/commit, accent e density no README e nas instruções de agentes do consumidor. Não substitua cores locais indiscriminadamente; preserve semântica e comportamento.
