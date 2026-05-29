/**
 * Design System 2.0 — typed token exports.
 * Mirrors src/tokens/tokens.json. Keep in sync if you edit one.
 */
import tokensJson from "./tokens.json";

export const tokens = tokensJson;
export default tokens;

export type ColorPrimary = keyof typeof tokens.color.primary;
export type ColorGreen = keyof typeof tokens.color.green;
export type ColorNeutral = keyof typeof tokens.color.neutral;
export type ColorStatus = keyof typeof tokens.color.status;

export type SpaceToken = keyof typeof tokens.space;
export type RadiusToken = keyof typeof tokens.radius;

export type Theme = "light" | "dark";

export type TextToken = keyof typeof tokens.semantic.light.text;
export type BgToken = keyof typeof tokens.semantic.light.bg;
export type SurfaceToken = keyof typeof tokens.semantic.light.surface;
export type BorderToken = keyof typeof tokens.semantic.light.border;

export type DisplayScale = keyof typeof tokens.font.size.display;
export type HeadingScale = keyof typeof tokens.font.size.heading;
export type BodyScale = keyof typeof tokens.font.size.body;
export type AccentScale = keyof typeof tokens.font.size.accent;
export type LabelScale = keyof typeof tokens.font.size.label;

/** CSS-variable lookups — for components that need a token reference at runtime. */
export const cssVar = {
  bg: (t: BgToken) => `var(--bg-${t})`,
  text: (t: TextToken) =>
    `var(--text-${t.replace(/([A-Z])/g, "-$1").toLowerCase()})`,
  surface: (t: SurfaceToken) => `var(--surface-${t})`,
  border: (t: BorderToken) => `var(--border-${t})`,
  space: (t: SpaceToken) => `var(--space-${t})`,
  radius: (t: RadiusToken) => `var(--radius-${t})`,
} as const;
