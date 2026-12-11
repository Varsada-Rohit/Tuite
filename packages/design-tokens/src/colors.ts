// ─────────────────────────────────────────────────────────────────────────────
// @tuite/design-tokens — Color Tokens (Phase 1 Foundation)
// ─────────────────────────────────────────────────────────────────────────────
//
// White-labeling strategy:
//   Web  → CSS custom properties (--tuite-color-primary, etc.) override defaults
//   Mobile → React Context provides a runtime ThemeColors override object
//
// Consumers should treat `defaultBrandColors` as fallbacks.  The actual brand
// colors are resolved at runtime per tenant.
// ─────────────────────────────────────────────────────────────────────────────

// ---------------------------------------------------------------------------
// Neutral palette
// ---------------------------------------------------------------------------

export const neutralColors = {
  white: '#FFFFFF',
  black: '#000000',

  gray50: '#FAFAFA',
  gray100: '#F5F5F5',
  gray200: '#E5E5E5',
  gray300: '#D4D4D4',
  gray400: '#A3A3A3',
  gray500: '#737373',
  gray600: '#525252',
  gray700: '#404040',
  gray800: '#262626',
  gray900: '#171717',
  gray950: '#0A0A0A',
} as const;

export type NeutralColor = keyof typeof neutralColors;

// ---------------------------------------------------------------------------
// Semantic / feedback colors
// ---------------------------------------------------------------------------

export const semanticColors = {
  success: '#16A34A',
  successLight: '#DCFCE7',
  successDark: '#166534',

  error: '#DC2626',
  errorLight: '#FEE2E2',
  errorDark: '#991B1B',

  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  warningDark: '#92400E',

  info: '#2563EB',
  infoLight: '#DBEAFE',
  infoDark: '#1E40AF',
} as const;

export type SemanticColor = keyof typeof semanticColors;

// ---------------------------------------------------------------------------
// Brand / white-label colors  (tenant-overridable)
// ---------------------------------------------------------------------------

/**
 * Shape of the brand colors each tenant can customise.
 *
 * On **web** these map 1:1 to CSS custom properties:
 *   --tuite-color-primary, --tuite-color-primary-light, …
 *
 * On **mobile** they are provided through a `<ThemeProvider>` React Context.
 */
export interface BrandColors {
  /** Main CTA / accent colour */
  primary: string;
  primaryLight: string;
  primaryDark: string;

  /** Secondary accent — used for complementary surfaces */
  secondary: string;
  secondaryLight: string;
  secondaryDark: string;
}

/**
 * Sensible defaults used when a tenant has not configured custom branding.
 * Indigo / Teal palette — professional & education-friendly.
 */
export const defaultBrandColors: BrandColors = {
  primary: '#4F46E5',      // Indigo-600
  primaryLight: '#E0E7FF', // Indigo-100
  primaryDark: '#3730A3',  // Indigo-800

  secondary: '#0D9488',      // Teal-600
  secondaryLight: '#CCFBF1', // Teal-100
  secondaryDark: '#115E59',  // Teal-800
} as const;

// ---------------------------------------------------------------------------
// Fixed system neutrals (identical for every tenant, never themed)
// ---------------------------------------------------------------------------

export const systemColors = {
  surface: '#F5F5F7',
  text: '#1D1D1F',
  textMuted: '#6E6E73',
  border: '#E5E7EB',
} as const;

// ---------------------------------------------------------------------------
// Tenant colour derivation + contrast helpers
// ---------------------------------------------------------------------------

function parseHex(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex([r, g, b]: [number, number, number]): string {
  const c = (v: number) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`.toUpperCase();
}

/** Mix a colour towards white (amount 0..1). */
function lighten(hex: string, amount: number): string {
  const rgb = parseHex(hex);
  if (!rgb) return hex;
  return toHex(rgb.map((v) => v + (255 - v) * amount) as [number, number, number]);
}

/** Mix a colour towards black (amount 0..1). */
function darken(hex: string, amount: number): string {
  const rgb = parseHex(hex);
  if (!rgb) return hex;
  return toHex(rgb.map((v) => v * (1 - amount)) as [number, number, number]);
}

/** WCAG relative luminance (0..1). */
export function relativeLuminance(hex: string): number {
  const rgb = parseHex(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two colours. */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Text colour (white or charcoal) with the best contrast on a filled brand surface. */
export function onColor(background: string): string {
  return contrastRatio(background, '#FFFFFF') >= contrastRatio(background, systemColors.text)
    ? '#FFFFFF'
    : systemColors.text;
}

/** Darkens a colour by at least 25% and further until it reaches 4.5:1 on white. */
function readableDark(hex: string): string {
  let amount = 0.25;
  let out = darken(hex, amount);
  while (contrastRatio(out, '#FFFFFF') < 4.5 && amount < 0.9) {
    amount += 0.05;
    out = darken(hex, amount);
  }
  return out;
}

/**
 * Derives the full set of brand CSS variables from a tenant's primary and
 * secondary colours: light/dark variants, on-colour text, and a text-safe
 * primary for links (falls back to the dark variant when contrast is < 4.5:1).
 */
export function deriveBrandCssVars(primary: string, secondary: string): Record<string, string> {
  const p = parseHex(primary) ? primary : defaultBrandColors.primary;
  const s = parseHex(secondary) ? secondary : defaultBrandColors.secondary;
  const primaryDark = readableDark(p);
  const secondaryDark = readableDark(s);
  return {
    ...brandColorsCssVars({
      primary: p,
      primaryLight: lighten(p, 0.88),
      primaryDark,
      secondary: s,
      secondaryLight: lighten(s, 0.88),
      secondaryDark,
    }),
    '--tuite-color-on-primary': onColor(p),
    '--tuite-color-on-secondary': onColor(s),
    '--tuite-color-primary-text': contrastRatio(p, '#FFFFFF') >= 4.5 ? p : primaryDark,
  };
}

// ---------------------------------------------------------------------------
// CSS variable mapping helper (web consumers only)
// ---------------------------------------------------------------------------

/**
 * Returns a CSS variable reference string for a given brand color key.
 * Falls back to the default value when the variable is not set.
 *
 * @example
 *   cssVar('primary')       → 'var(--tuite-color-primary, #4F46E5)'
 *   cssVar('secondaryDark') → 'var(--tuite-color-secondary-dark, #115E59)'
 */
export function cssVar(key: keyof BrandColors): string {
  const kebab = key.replace(/([A-Z])/g, '-$1').toLowerCase();
  return `var(--tuite-color-${kebab}, ${defaultBrandColors[key]})`;
}

/**
 * Generates a flat object of CSS custom-property declarations for a given
 * set of brand colours (or the defaults).  Useful for applying to a root
 * element's `style` attribute or injecting into a `<style>` tag.
 *
 * @example
 *   brandColorsCssVars()
 *   // → { '--tuite-color-primary': '#4F46E5', … }
 */
export function brandColorsCssVars(
  overrides: Partial<BrandColors> = {},
): Record<string, string> {
  const merged: BrandColors = { ...defaultBrandColors, ...overrides };
  const vars: Record<string, string> = {};

  for (const [key, value] of Object.entries(merged)) {
    const kebab = key.replace(/([A-Z])/g, '-$1').toLowerCase();
    vars[`--tuite-color-${kebab}`] = value;
  }

  return vars;
}
