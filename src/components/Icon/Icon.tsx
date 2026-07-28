import { forwardRef, type SVGAttributes } from "react";
import { icons, type IconName } from "../../Icons/icons.generated";

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, "name"> {
  /** Kebab-cased icon name — e.g. `"arrow-right"`. */
  name: IconName;
  /** Square size in px. Maps to width + height. Defaults to 24. */
  size?: number | string;
  /**
   * Treat `size` as a cap on the **longest** side rather than as a square box:
   * the shorter side is derived from the glyph's viewBox aspect ratio, so a
   * non-square icon hugs its artwork instead of being letterboxed inside a
   * square. 10 of the shipped icons are non-square — `microsoft-teams` (64×60),
   * `check` (68×60), `logo-horizontal` (444×69), the store badges — and for the
   * wide ones a square box leaves most of its height empty, which reads as
   * extra padding next to adjacent content.
   *
   * Defaults to `false` (square `size` × `size`, unchanged). It's opt-in on
   * purpose: `check` is non-square and consumed by Dropdown, SelectItem,
   * SuccessBadge and UserMenuCard, so flipping the default would silently
   * reflow those. No-op for square glyphs and for a non-numeric `size`.
   */
  contain?: boolean;
  /** Sets `aria-hidden` and removes the icon from the a11y tree. Defaults to true. */
  decorative?: boolean;
  /** Accessible label. Required when `decorative` is false. */
  title?: string;
}

/**
 * Scales a viewBox down so its longest side equals `size`, preserving the
 * aspect ratio. Returns a square when the viewBox is square or unparseable.
 */
function containedBox(viewBox: string, size: number): { width: number; height: number } {
  const [, , w, h] = viewBox.split(/[\s,]+/).map(Number);
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0 || w === h) {
    return { width: size, height: size };
  }
  const scale = size / Math.max(w, h);
  // Round to 2dp — sub-pixel widths are fine, but keep the attribute readable.
  return { width: Math.round(w * scale * 100) / 100, height: Math.round(h * scale * 100) / 100 };
}

export const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon(
  { name, size = 24, contain = false, decorative = true, title, ...rest },
  ref,
) {
  const def = icons[name];
  if (!def) {
    if (import.meta.env?.DEV) {
      console.warn(`<Icon name="${name}"> — unknown icon.`);
    }
    return null;
  }
  const { width, height } =
    contain && typeof size === "number"
      ? containedBox(def.viewBox, size)
      : { width: size, height: size };
  return (
    <svg
      ref={ref}
      width={width}
      height={height}
      viewBox={def.viewBox}
      fill="currentColor"
      role={decorative ? "presentation" : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={!decorative ? title : undefined}
      focusable="false"
      {...rest}
      dangerouslySetInnerHTML={{ __html: def.body }}
    />
  );
});
