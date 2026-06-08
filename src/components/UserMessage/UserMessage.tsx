import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import styles from "./UserMessage.module.css";

export type UserMessageSize = "default" | "small";

export interface UserMessageProps extends HTMLAttributes<HTMLDivElement> {
  /** Visual size — mirrors Figma's `Property 1` variants.
   *  `default`: label/default (14/18 Medium), max-width 420 px.
   *  `small`:   label/sm (12/16 Medium),     max-width 268 px. */
  size?: UserMessageSize;
  /** Message body. */
  children: ReactNode;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * User message bubble for the chat surface — light-green rounded bubble that
 * right-aligns inside a flex-column thread container via `align-self: flex-end`.
 * Matches Figma node 337:1030.
 */
export const UserMessage = forwardRef<HTMLDivElement, UserMessageProps>(
  function UserMessage({ size = "default", className, children, ...rest }, ref) {
    return (
      <div
        ref={ref}
        className={clsx(styles.root, size === "small" && styles.small, className)}
        {...rest}
      >
        {children}
      </div>
    );
  },
);
