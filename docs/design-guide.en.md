# Precision Minimalism — Design Guide v0.2.0

Framework-independent visual foundation: Craft Dark, Swiss Clean and Modular Bento & Telemetry. The Portuguese guide is the detailed reference; tokens/design.json is the canonical source of values.

- Prefer layered neutral surfaces, subtle decorative borders and restrained accents. Treat 90/9/1 as a guideline, not an accessibility constraint.
- Use semantic tokens rather than hardcoded colors. Use accent-text for links and text-on-accent for filled controls. Do not rely on color alone for status.
- Space on a 4px grid. Use concentric radii only for genuinely nested contours, clamped to zero. Use tabular numbers in metrics and clocks.
- Use Inter/Geist and system fallbacks; mono for technical data. Respect text scaling and reflow.
- Use consistent icons (Lucide suggested, native equivalents where appropriate), semantic elements and visible focus.
- Keep animation brief; honor reduced motion. Use compact, comfortable or mobile density; maintain adequate touch targets.
- Provide relevant loading, empty, error and disabled states. Accessible names and error descriptions are required.
- Web dark by default, optional light. Android resources use the OS day/night configuration. Never globally style the host page of an extension.
- Test keyboard, screen readers, zoom, touch and every supported theme/accent. Document exceptions and pin a release version.
