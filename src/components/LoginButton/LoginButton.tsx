import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Icon } from "../Icon/Icon";
import type { IconName } from "../../Icons/icons.generated";
import styles from "./LoginButton.module.css";

/** Known SSO providers — each maps to a brand icon already in the icon library. */
export const LOGIN_PROVIDERS = {
  google:    { icon: "google" as IconName,    label: "Continue with Google"    },
  microsoft: { icon: "microsoft" as IconName, label: "Continue with Microsoft" },
} as const;

export type LoginProvider = keyof typeof LOGIN_PROVIDERS;

export interface LoginButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Preset SSO provider. Sets both the icon and the default label. */
  provider?: LoginProvider;
  /** Override the icon (use when not picking from `provider`). */
  icon?: IconName;
  /** Override the label text. */
  children?: ReactNode;
}

const clsx = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

export const LoginButton = forwardRef<HTMLButtonElement, LoginButtonProps>(function LoginButton(
  { provider, icon, children, className, type = "button", ...rest },
  ref,
) {
  const preset = provider ? LOGIN_PROVIDERS[provider] : undefined;
  const resolvedIcon = icon ?? preset?.icon;
  const label = children ?? preset?.label;

  return (
    <button
      ref={ref}
      type={type}
      className={clsx(styles.loginButton, className)}
      {...rest}
    >
      {resolvedIcon && <Icon name={resolvedIcon} className={styles.logo} decorative />}
      <span>{label}</span>
    </button>
  );
});
