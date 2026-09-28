import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
} from "react";
import findTalent from "../../assets/Find_Talent.png";
import styles from "./LoginWelcomeImage.module.css";
import shimmerStyles from "../../styles/textShimmer.module.css";
import { FIGMA_RIPPLE_PARAMS, mountRipple } from "./rippleEffect";

export interface LoginWelcomeImageProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Headline overlaid on the image. Renders with `white-space: pre-wrap`, so
   * `\n` produces authored line breaks. Default copy matches Figma 406:1769 /
   * 905:224 (re-aligned 2026-09-28).
   */
  headline?: string;
  /** Override the photo source. Defaults to the bundled Find_Talent.png. */
  imageSrc?: string;
  /** Alt text for the photo. Defaults to an empty string — the headline carries
   *  the meaning, the photo is decorative. */
  imageAlt?: string;
  /**
   * Photo effect. `"ripple"` is the Figma `Property 1=animated` variant
   * (905:224): a one-shot diagonal water-ripple sweep on mount, then radial
   * ripples that follow the pointer. Needs WebGL2; falls back to the static
   * photo when unavailable and under `prefers-reduced-motion`.
   */
  effect?: "none" | "ripple";
  /**
   * Types the headline out character by character (code-side motion, no
   * Figma spec), with the shared typewriter shimmer band (the same one
   * ThinkingAgent uses) sweeping each line in time with its typing. The full
   * headline keeps its layout box from the first frame, so the
   * bottom-anchored lines never shift as they type. Under
   * `prefers-reduced-motion` the headline renders complete, no shimmer.
   */
  typewriter?: boolean;
  /** Per-character typewriter delay (ms). Defaults to `28`, ThinkingAgent's
   *  pace. */
  typewriterSpeedMs?: number;
  /**
   * Gate for the typewriter: while `false` the headline stays hidden, and
   * typing begins the moment it flips to `true`. Lets a page start the
   * reveal after its own entrance choreography. Defaults to `true` (types
   * on mount).
   */
  typewriterStarted?: boolean;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

/** Splits the headline on its authored `\n` breaks, recording where each
 *  line starts in the typed character count (the `\n` itself is a char). */
const headlineLines = (headline: string) => {
  let offset = 0;
  return headline.split("\n").map((text) => {
    const line = { text, offset };
    offset += text.length + 1;
    return line;
  });
};

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * The photo-side panel for the login page (Figma 406:1769). A full-bleed photo
 * inside a 12px-radius card, with a bottom forest-green fade so the headline
 * reads clearly against the imagery. `effect="ripple"` adds the animated
 * variant's water-ripple shader (Figma 905:224).
 */
export const LoginWelcomeImage = forwardRef<HTMLDivElement, LoginWelcomeImageProps>(
  function LoginWelcomeImage(
    {
      headline = "Build capacity.\nStay compliant.\nHire consistently.",
      imageSrc = findTalent,
      imageAlt = "",
      effect = "none",
      typewriter = false,
      typewriterSpeedMs = 28,
      typewriterStarted = true,
      className,
      ...rest
    },
    ref,
  ) {
    const cardRef = useRef<HTMLDivElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [effectLive, setEffectLive] = useState(false);
    // Typed character count; null = show the full headline.
    const [typed, setTyped] = useState<number | null>(() =>
      typewriter && !prefersReducedMotion() ? 0 : null,
    );

    useEffect(() => {
      if (!typewriter || prefersReducedMotion()) {
        setTyped(null);
        return;
      }
      setTyped(0);
      if (!typewriterStarted) return;
      let n = 0;
      const id = window.setInterval(() => {
        n += 1;
        setTyped(n);
        if (n >= headline.length) window.clearInterval(id);
      }, typewriterSpeedMs);
      return () => window.clearInterval(id);
    }, [typewriter, typewriterStarted, typewriterSpeedMs, headline]);

    useEffect(() => {
      setEffectLive(false);
      const card = cardRef.current;
      const img = imgRef.current;
      const canvas = canvasRef.current;
      if (effect !== "ripple" || !card || !img || !canvas || prefersReducedMotion()) return;
      let handle: ReturnType<typeof mountRipple> = null;
      // `load`, not `img.decode()` — decode() stalls indefinitely while the
      // document is hidden (background tabs), so the effect would never start.
      const start = () => {
        if (!handle && img.naturalWidth) {
          handle = mountRipple(canvas, card, img, FIGMA_RIPPLE_PARAMS, () => setEffectLive(true));
        }
      };
      if (img.complete) start();
      else img.addEventListener("load", start, { once: true });
      return () => {
        img.removeEventListener("load", start);
        handle?.destroy();
      };
    }, [effect, imageSrc]);

    return (
      <div ref={ref} className={clsx(styles.root, className)} {...rest}>
        <div ref={cardRef} className={styles.card}>
          <img ref={imgRef} src={imageSrc} alt={imageAlt} className={styles.image} />
          {effect === "ripple" && (
            <canvas
              ref={canvasRef}
              className={clsx(styles.effect, effectLive && styles.effectLive)}
              aria-hidden
            />
          )}
          <div className={styles.gradient} aria-hidden />
          {typed === null ? (
            <p className={styles.headline}>{headline}</p>
          ) : (
            <p className={styles.headline}>
              <span className={styles.visuallyHidden}>{headline}</span>
              {/* Untyped remainder stays in the flow, invisible, so the
                  bottom-anchored block keeps its final size throughout. */}
              <span aria-hidden>
                {headlineLines(headline).map(({ text, offset }, i) => {
                  const shown = Math.min(Math.max(typed - offset, 0), text.length);
                  // One shimmer pass per line, starting when the line starts
                  // typing and lasting exactly its type-out — ThinkingAgent's
                  // "one sweep ≈ one type-out" pairing, applied per line.
                  const shimmerVars = {
                    "--text-shimmer-duration": `${Math.max(text.length, 1) * typewriterSpeedMs}ms`,
                    "--text-shimmer-delay": `${offset * typewriterSpeedMs}ms`,
                  } as CSSProperties;
                  return (
                    <span key={i}>
                      {i > 0 && "\n"}
                      <span
                        className={clsx(typewriterStarted && shimmerStyles.shimmer)}
                        style={typewriterStarted ? shimmerVars : undefined}
                      >
                        {text.slice(0, shown)}
                        <span className={styles.untyped}>{text.slice(shown)}</span>
                      </span>
                    </span>
                  );
                })}
              </span>
            </p>
          )}
        </div>
      </div>
    );
  },
);
