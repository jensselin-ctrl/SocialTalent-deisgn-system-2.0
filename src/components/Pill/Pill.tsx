import { forwardRef, type HTMLAttributes } from "react";
import styles from "./Pill.module.css";

/**
 * Visual emphasis of the pill (Figma "Pill" `674:3381`). The Figma variant
 * labels were renamed 2026-08-13 to colour words — grey / green / black — but
 * the underlying `color/pill/*` variables kept these names, so the code stays
 * token-aligned: grey = `neutral`, green = `brand`, black = `strong`.
 */
export type PillVariant = "neutral" | "brand" | "strong";

export interface PillProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * `neutral` — muted status (e.g. "Coming soon"; Figma "grey"); `brand` —
   * highlighted (emerald, lime in dark; Figma "green"); `strong` —
   * high-emphasis (forest with white text, snow with black text in dark;
   * Figma "black"). Defaults to `"neutral"`.
   */
  variant?: PillVariant;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * A small status pill (Figma `674:3381`): fully-rounded label with `body/xs`
 * text and 8/2 padding, hugging its content. Purely presentational — pass the
 * label as `children` ("Live", "Next", "Coming soon", …).
 */
export const Pill = forwardRef<HTMLSpanElement, PillProps>(function Pill(
  { variant = "neutral", className, children, ...rest },
  ref,
) {
  return (
    <span ref={ref} className={clsx(styles.pill, styles[variant], className)} {...rest}>
      {children}
    </span>
  );
});
