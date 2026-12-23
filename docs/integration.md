# Integração com projetos

Fixe uma tag/release ou SHA do Precision Design System. Não importe arquivos de main em runtime. Copie apenas os recursos necessários durante o build (ou mantenha uma cópia versionada e documentada). Não dependa de CDN ou internet para a interface funcionar.

## Web e extensão em página própria
Copie platforms/web/tokens.css, base.css e components.css; carregue nessa ordem. Coloque class="precision-ui" e data-theme/data-accent/data-density no MESMO elemento raiz; em HTML, use o elemento html e remova margin padrão do body no CSS do projeto. Subárvores com data-theme="dark" ou data-theme="light" (combinando data-accent no mesmo elemento quando necessário) também são suportadas. Os tokens não carregam fontes. Tema dark/blue/confortável é o padrão.

**Atenção a nomes de CSS custom properties (v0.x):** as variáveis CSS geradas (`--bg-canvas`, `--space-4`, `--text-sm`, `--radius-md`, etc.) não possuem prefixo nesta fase pré-v1. Ao integrar em projetos existentes que usam Tailwind v4, Radix, shadcn ou CSS próprio com variáveis globais no `:root`, valide se há colisão de nomes ou isole o trecho em um contêiner/Shadow DOM dedicado.

## Content scripts e overlays em páginas de terceiros
Crie um ShadowRoot e carregue tokens-shadow.css, base.css, components.css dentro dele. Configure atributos data-theme, data-accent e data-density no host; coloque uma raiz .precision-ui dentro do ShadowRoot. Não injete tokens.css global na página visitada. Shadow DOM é isolamento de estilos, não uma fronteira de segurança. Se usar iframe, configure a raiz como página própria.

## Android Java nativo
Copie platforms/android/res/values/colors.xml, dimens.xml e values-night/colors.xml para app/src/main/res. Cores light padrão e dark sob night; selecione modo de tema pelo mecanismo nativo. Os nomes têm prefixo precision_ (ex.: precision_bg_surface, precision_border_subtle, precision_emerald_accent_primary, precision_emerald_text_on_accent). Cores translúcidas `rgba(...)` do JSON (bordas sutis, glass e accent-subtle/border) são exportadas no formato nativo `#AARRGGBB`; medidas mobile (`precision_touch_target`, `precision_mobile_control_height`, `precision_mobile_card_padding`, `precision_mobile_grid_gap`) são geradas diretamente de `densities.mobile`. Use Context.getColor(R.color...) ou recursos de tema e getDimensionPixelSize para dp; use sp para texto. Em app com tema fixo escuro, configure também a configuração night do contexto, não misture light com dark por acidente. Integre estilos e widgets nativos do projeto; os XML são fundações de cor/medida, não uma biblioteca completa de componentes Android. Sombras CSS e fontes não são convertidas automaticamente.

## Atualizações
Leia CHANGELOG, rode npm test e compare visualmente as telas. Registre a versão/commit, accent e density no README e nas instruções de agentes do consumidor. Não substitua cores locais indiscriminadamente; preserve semântica e comportamento.
