---
version: alpha
name: Tuite Minimal (Tenant-Themed)
description: A bright, high-clarity, Apple-inspired system with restrained chrome and generous whitespace. Neutrals, type, spacing and shape are fixed; brand colour is supplied per tenant at runtime.
colors:
  # ── Tenant-controlled (never hardcode; always reference the CSS variable) ──
  primary: "var(--tuite-color-primary)"          # default #4F46E5
  primary-light: "var(--tuite-color-primary-light)"
  primary-dark: "var(--tuite-color-primary-dark)"
  secondary: "var(--tuite-color-secondary)"      # default #0D9488
  secondary-light: "var(--tuite-color-secondary-light)"
  secondary-dark: "var(--tuite-color-secondary-dark)"
  # ── Fixed system colours (identical for every tenant) ──
  neutral: "#FFFFFF"
  surface: "#F5F5F7"
  on-surface: "#1D1D1F"
  muted: "#6E6E73"
  border: "#E5E7EB"
  success: "#16A34A"
  warning: "#F59E0B"
  error: "#D92D20"
typography:
  fontFamily: "'Inter', system-ui, -apple-system, 'SF Pro Text', 'Segoe UI', sans-serif"
  fontFamilyDisplay: "'Outfit', 'Inter', system-ui, -apple-system, 'SF Pro Display', sans-serif"
  headline-display: { fontSize: "48px", fontWeight: 700, lineHeight: 1.1, letterSpacing: "-0.01em" }
  headline-lg: { fontSize: "40px", fontWeight: 700, lineHeight: "48px", letterSpacing: "-0.01em" }
  headline-md: { fontSize: "32px", fontWeight: 600, lineHeight: "40px", letterSpacing: "-0.374px" }
  headline-sm: { fontSize: "24px", fontWeight: 600, lineHeight: "32px", letterSpacing: "0px" }
  body-lg: { fontSize: "18px", fontWeight: 400, lineHeight: "28px" }
  body-md: { fontSize: "16px", fontWeight: 400, lineHeight: "24px" }
  body-sm: { fontSize: "14px", fontWeight: 400, lineHeight: "20px", letterSpacing: "0.01em" }
  label-lg: { fontSize: "16px", fontWeight: 500, lineHeight: "24px" }
  label-md: { fontSize: "14px", fontWeight: 500, lineHeight: "20px" }
  label-sm: { fontSize: "12px", fontWeight: 600, lineHeight: "16px", letterSpacing: "0.04em" }
  eyebrow: { fontSize: "12px", fontWeight: 600, lineHeight: "16px", letterSpacing: "0.08em" }
rounded:
  none: 0px
  sm: 6px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  section: 80px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    typography: "{typography.label-lg}"
    rounded: "{rounded.full}"
    padding: "10px 22px"
    height: "44px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    border: "1.5px solid {colors.primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.full}"
    padding: "10px 22px"
    height: "44px"
  button-tertiary:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.none}"
    padding: "0px"
  button-danger:
    backgroundColor: "{colors.error}"
    textColor: "#FFFFFF"
    rounded: "{rounded.full}"
  card:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.on-surface}"
    border: "1px solid {colors.border}"
    rounded: "{rounded.lg}"
    padding: "24px"
  input:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.on-surface}"
    border: "1px solid {colors.border}"
    focusBorder: "{colors.primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: "12px"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: "6px 12px"
  chip-active:
    backgroundColor: "{colors.primary-light}"
    textColor: "{colors.primary-dark}"
---

# Tuite Minimal (Tenant-Themed)

## Overview

Premium, calm and intentional: a light, spacious canvas with restrained UI chrome. Hierarchy comes from whitespace, type and a single accent colour, not from borders, shadows or decoration. The tone is professional rather than playful, which suits an education product used daily by owners, staff and parents.

**The one rule that overrides everything else:** Tuite is white-labelled. Each tenant has its own `primaryColor` and `secondaryColor`, applied at runtime by `ThemeProvider` ([theme-provider.tsx](apps/admin-web/src/lib/theme-provider.tsx)). This design system styles *everything except* the brand hue. It must look polished with any reasonable tenant colour, not just one blue.

## Theming Contract (do not break)

How tenant theming works today, and what this system must preserve:

1. `ThemeProvider` loads the tenant profile (cached in `localStorage` under `tuite_tenant_profile` to avoid a default-theme flash) and calls `brandColorsCssVars()` from `@tuite/design-tokens`.
2. That sets `--tuite-color-primary`, `--tuite-color-secondary` and their `-light` / `-dark` variants on `document.documentElement`.
3. Components read these variables. Static defaults live in `:root` in [globals.css](apps/admin-web/src/app/globals.css) as fallbacks.

Rules that follow:

- **Never hardcode a brand colour** (no `#0071E3`, `#4F46E5`, etc.) in components or CSS. Use `var(--tuite-color-primary)` or the `cssVar()` helper.
- **Only brand-coloured elements may change per tenant:** primary buttons, links, focus rings, active nav/tab/chip states, key icons, progress indicators, and the logo.
- **Everything else is fixed:** page background, text, borders, muted text, semantic colours, spacing, radii, fonts. Do not derive these from tenant colours.
- **Keep the variable names.** The existing `--tuite-*` names stay; this restyle only changes values and adds new neutral tokens (see Implementation Notes). Do not rename `--tuite-color-*`.
- **Semantic colours are not brand colours.** Success, warning and error stay constant, even if a tenant picks green or red as primary.
- **White-label assets:** show the tenant logo (`logoUrl`) and name; fall back to initials on a neutral surface when missing.

## Colors

Brand (tenant-supplied):

- **Primary (`--tuite-color-primary`):** Strongest call to action: primary buttons, active states, focus rings, inline links. Default Indigo `#4F46E5`.
- **Primary light / dark:** Tints for selected rows, active chips and hover states (light), and pressed/hover on filled buttons (dark).
- **Secondary (`--tuite-color-secondary`):** Complementary accent, used sparingly (secondary badges, charts, supporting highlights). It must never compete with primary. Default Teal `#0D9488`.

Fixed:

- **Neutral `#FFFFFF`:** Page content, cards, inputs.
- **Surface `#F5F5F7`:** App background and subtle banding (replaces the current `gray-50` page background for a warmer Apple-style canvas).
- **On-surface `#1D1D1F`:** Headings and body text. Crisp charcoal, not pure black.
- **Muted `#6E6E73`:** Secondary text, captions, de-emphasised navigation.
- **Border `#E5E7EB`:** Card, input and divider lines.
- **Success / Warning / Error:** Status only. Error `#D92D20` is for validation and destructive actions, used sparingly.

### Contrast guard for tenant colours

Tenant colours are user-chosen, so assume some will be poor. Requirements:

- Text on a filled primary surface needs at least 4.5:1. Default is white text; if the tenant colour is light (relative luminance above ~0.5), switch to `on-surface` text. Compute this once when applying the theme, rather than per component.
- Primary used as *text or link* on white needs at least 4.5:1. If it fails, fall back to `primary-dark`.
- `primary-light` / `primary-dark` should be derived from the tenant's `primaryColor` (lighten/darken), not left at the Indigo defaults. **Today `applyThemeToDOM` only overrides `primary` and `secondary`, so the light/dark variants stay Indigo/Teal for every tenant. Fixing this is part of the rollout** (see Implementation Notes).

## Typography

- **Fonts:** Inter for UI and body, Outfit for display headlines, both already loaded in `globals.css`. SF Pro is listed in the fallback stack so Apple devices get the native feel, but we do not depend on it (it cannot be licensed for web use on non-Apple platforms).
- **Scale:** Large, bold, tightly tracked headlines (`headline-display` to `headline-sm`) carry page and section titles. Body copy is 16px with a comfortable 24px line height. Dense data (tables) uses `body-sm`.
- Sentence case everywhere. Uppercase is limited to `eyebrow` and `label-sm`.
- Text colour is `on-surface` for primary content and `muted` for supporting content. Tenant colours are never used for body text.

## Layout

- Centred, vertically stacked, with generous breathing room. Prefer whitespace over dividers.
- Spacing follows 4 / 8 / 16 / 24 / 32 / 48 px, with `section` (80px) for large page bands. Compact clusters (button pairs, nav items) stay tight; separate sections generously.
- Dashboard content sits in a max-width container; text blocks stay narrow enough to avoid long line lengths.
- Tables and forms may use the full container width, but keep 24px+ padding around them.

## Elevation & Depth

Mostly flat. Separate surfaces with the `surface` background and a 1px `border`, not drop shadows. Use `--tuite-shadow-sm` at most on cards, and `--tuite-shadow-lg` only for floating layers (modals, dropdowns). No layered or coloured shadows. Tenant colour must never drive a shadow.

## Shapes

- Buttons and chips: pill (`rounded.full`). This is a key part of the look.
- Cards: `rounded.lg` (12px). Inputs: `rounded.md` (8px). Modals: `rounded.xl` (16px).
- No square buttons, and no mixed radii within one component.

## Components

- **Buttons:** `button-primary` is a filled brand pill with high-contrast text, for the single highest-priority action per view. `button-secondary` is an outlined brand pill. `button-tertiary` is a text link for low-emphasis actions. `button-danger` is the fixed error colour. Height is about 44px (36px for the `sm` size in dense tables). States are subtle: darken to `primary-dark` on hover, reduce opacity when disabled, show a spinner when loading.
- **Cards:** White, 1px `border`, `rounded.lg`, 24px padding, little or no shadow. Use them to group content, not to wrap every element.
- **Inputs:** White, 1px `border`, `rounded.md`. Focus is shown by switching the border and ring to `primary`, with no shadow glow. Errors use the `error` border with helper text beneath.
- **Chips / badges:** Muted `surface` fill, pill-shaped. The active state uses `primary-light` fill with `primary-dark` text. Status badges use the semantic light/dark pairs.
- **Navigation / sidebar:** White or `surface` background, `on-surface` text, compact items. The active item uses `primary-light` fill with `primary` text/icon, plus the tenant logo at the top. No heavy underlines. Links default to `primary`.
- **Tables:** No zebra stripes. 1px row dividers in `border`, `surface` header row, `muted` header text in `label-sm`. Row hover uses `surface`.
- **Modals:** `rounded.xl`, white, centred, over a soft dark overlay. One primary action, aligned right.

## Do's and Don'ts

- Do keep the interface spacious so content stays the focus.
- Do reference brand colour only through `--tuite-color-*` variables, so every tenant theme keeps working.
- Do use brand colour only for actionable elements and active states.
- Do check the UI with at least three tenant palettes: the default Indigo, a light colour (e.g. yellow), and a dark colour (e.g. navy).
- Do favour flat surfaces, thin borders and whitespace over shadows.
- Don't hardcode brand hexes or use `#0071E3`; that was the reference palette, not a Tuite colour.
- Don't tint neutrals, backgrounds or text with the tenant colour.
- Don't introduce extra saturated accents beyond brand, secondary and the semantic colours.
- Don't use square or heavy buttons.
- Don't rely on drop shadows to separate layout.

## Implementation Notes

A phased rollout keeps tenant theming working throughout. Each step is independently shippable.

1. **Add neutral tokens to `:root`** in `globals.css`: `--tuite-surface: #F5F5F7`, `--tuite-text: #1D1D1F`, `--tuite-text-muted: #6E6E73`, `--tuite-border: #E5E7EB`. Mirror them in `@tuite/design-tokens`. These are fixed, and `ThemeProvider` must not touch them.
2. **Derive `primaryLight/Dark` and `secondaryLight/Dark`** from the tenant's colours inside `applyThemeToDOM`, and compute an `--tuite-color-on-primary` (white or charcoal) for contrast. Today only `primary` and `secondary` are passed, so the variants are always the defaults.
3. **Restyle the shared UI primitives** in `apps/admin-web/src/components/ui/` (`Button`, `Input`, `Modal`, `DataTable`, `MultiSelect`): pill buttons, `on-primary` text colour instead of the hardcoded `#FFFFFF`, 12px card radius, border-over-shadow. Pages inherit the change.
4. **Update page chrome** (`dashboard/layout.tsx`, login pages): `surface` background, white cards, spacious padding.
5. **Verify** the login page and dashboard with several tenant colours, and confirm there is no default-theme flash on reload (cached tenant profile still applies before first paint).
