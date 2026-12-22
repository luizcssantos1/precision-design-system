# Template — Android Java nativo (XML)

Starter mínimo de tema, drawables e layout XML consumindo os recursos gerados em `platforms/android/res/`.

## Como integrar em um projeto Android
1. Fixe uma tag/release ou SHA do `precision-design-system`.
2. Copie os recursos gerados de `platforms/android/res/` (`values/colors.xml`, `values/dimens.xml` e `values-night/colors.xml`) para `app/src/main/res/`.
3. Copie e adapte os arquivos deste template (`styles_precision.xml`, `bg_precision_card.xml`, `bg_precision_button_primary.xml`, `activity_precision_sample.xml`) para `app/src/main/res/`.
4. Para usar outro accent (ex.: `emerald`, `amber` ou `mono`), troque as referências `@color/precision_blue_*` pelas correspondentes `@color/precision_<accent>_*`.
5. Use `AppCompatDelegate.setDefaultNightMode(...)` ou a configuração do sistema para alternar automaticamente entre `values/` (Swiss Clean) e `values-night/` (Craft Dark). Em apps com tema fixo escuro, configure o modo night no contexto para não misturar cores light com dark.

## Notas de acessibilidade
- Mantenha textos em `sp` (`@dimen/precision_text_*`) e controles com área de toque mínima de `48dp` (`@dimen/precision_touch_target` / `@dimen/precision_mobile_control_height`).
- Em projetos de produção, extraia textos literais do layout para `strings.xml` e valide navegação com TalkBack e fonte ampliada.
- Substitua `bg_precision_button_primary.xml` por um `ripple` (API 21+) com estado pressionado/desabilitado conforme o tema do app.
