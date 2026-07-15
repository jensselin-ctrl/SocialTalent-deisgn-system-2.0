import { forwardRef, type HTMLAttributes } from "react";
import findTalent from "../../assets/Find_Talent.png";
import styles from "./LoginWelcomeImage.module.css";

export interface LoginWelcomeImageProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Headline overlaid on the image. Renders with `white-space: pre-wrap`, so
   * `\n` produces authored line breaks. Default matches Figma (re-pulled
   * 2026-07-15 — three lines).
   */
  headline?: string;
  /** Override the photo source. Defaults to the bundled Find_Talent.png. */
  imageSrc?: string;
  /** Alt text for the photo. Defaults to an empty string — the headline carries
   *  the meaning, the photo is decorative. */
  imageAlt?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * The photo-side panel for the login page (Figma 406:1769). A full-bleed photo
 * inside a 12px-radius card, with a bottom forest-green fade so the headline
 * reads clearly against the imagery.
 */
export const LoginWelcomeImage = forwardRef<HTMLDivElement, LoginWelcomeImageProps>(
  function LoginWelcomeImage(
    {
      headline = "Building capacity.\nStay compliant.\nHire consistently.",
      imageSrc = findTalent,
      imageAlt = "",
      className,
      ...rest
    },
    ref,
  ) {
    return (
      <div ref={ref} className={clsx(styles.root, className)} {...rest}>
        <div className={styles.card}>
          <img src={imageSrc} alt={imageAlt} className={styles.image} />
          <div className={styles.gradient} aria-hidden />
          <p className={styles.headline}>{headline}</p>
        </div>
      </div>
    );
  },
);
