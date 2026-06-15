import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Icon } from "../Icon/Icon";
import type { IconName } from "../../Icons/icons.generated";
import { TooltipTrigger } from "../Tooltip/TooltipTrigger";
import styles from "./SidebarItem.module.css";

export interface SidebarItemProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> {
  /** Icon glyph for the rail button. */
  icon: IconName;
  /** Label — shown in the hover/focus tooltip and used as the accessible name. */
  label: string;
  /** Marks the item as the current page (persistent pear background). */
  selected?: boolean;
  /** Tooltip content. Defaults to `label`. Pass `null` to suppress the tooltip. */
  tooltip?: ReactNode | null;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * A single icon button in the {@link Sidebar} rail. Mirrors the Figma sidebar
 * "CTA" (the ghost icon button, 40×34, 16px glyph): transparent by default,
 * pear background on hover/focus/selected. Shows a `sm` tooltip to the right
 * (the existing `TooltipTrigger`) with the label.
 */
export const SidebarItem = forwardRef<HTMLButtonElement, SidebarItemProps>(function SidebarItem(
  { icon, label, selected = false, tooltip, className, type = "button", ...rest },
  ref,
) {
  const button = (
    <button
      ref={ref}
      type={type}
      className={clsx(styles.item, selected && styles.selected, className)}
      aria-label={label}
      aria-current={selected ? "page" : undefined}
      {...rest}
    >
      <Icon name={icon} size={16} className={styles.icon} decorative />
    </button>
  );

  if (tooltip === null) return button;

  return (
    <TooltipTrigger content={tooltip ?? label} placement="right" size="sm">
      {button}
    </TooltipTrigger>
  );
});
