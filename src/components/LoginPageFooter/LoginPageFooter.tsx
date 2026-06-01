import { forwardRef, type HTMLAttributes } from "react";
import { Icon } from "../Icon";
import styles from "./LoginPageFooter.module.css";

export interface LoginPageFooterProps extends HTMLAttributes<HTMLElement> {
  /** Year shown in the copyright line. Defaults to the current year.
   *  Pass an explicit value in SSR contexts to avoid hydration mismatches. */
  year?: number;
  /** Company string between the year and `, inc.` Defaults to `socialtalent.com`. */
  companyName?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Footer block for the SocialTalent login page (Figma 400:792).
 * Horizontal logo on top, right-aligned copyright underneath.
 *
 * The logo's text glyphs inherit `currentColor` from the wrapper, so dark
 * mode reads with white text; the brand-green icon stays #00A75D in both modes.
 */
export const LoginPageFooter = forwardRef<HTMLElement, LoginPageFooterProps>(
  function LoginPageFooter(
    { year = new Date().getFullYear(), companyName = "socialtalent.com", className, ...rest },
    ref,
  ) {
    return (
      <footer ref={ref} className={clsx(styles.root, className)} {...rest}>
        <Icon
          name="logo-horizontal"
          width={200}
          height={31}
          decorative={false}
          title="SocialTalent"
          className={styles.logo}
        />
        <p className={styles.copyright}>
          ©{year} {companyName}, inc. All Rights Reserved.
        </p>
      </footer>
    );
  },
);
