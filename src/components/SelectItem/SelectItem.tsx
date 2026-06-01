import { forwardRef, type HTMLAttributes } from "react";
import { Icon } from "../Icon";
import styles from "./SelectItem.module.css";

export type SelectItemType = "check" | "radio";

export interface SelectItemProps extends HTMLAttributes<HTMLSpanElement> {
  /** Visual shape. `check` = 2px-radius square, `radio` = circle. */
  type?: SelectItemType;
  /** Whether the indicator is in its filled / selected state. */
  selected?: boolean;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * 16×16 visual indicator that mirrors Figma's "Select item" primitive
 * (252:159): the inner mark used inside checkboxes, radios, and
 * multi-select rows. Purely presentational — input semantics, keyboard
 * handling, and labels belong to the consuming Checkbox / Radio control.
 *
 * Renders as a `<span>` with `aria-hidden` by default. If you use it
 * standalone (rare), supply an `aria-label` and it'll be exposed.
 */
export const SelectItem = forwardRef<HTMLSpanElement, SelectItemProps>(function SelectItem(
  { type = "check", selected = false, className, ...rest },
  ref,
) {
  const variantClass =
    type === "check"
      ? selected
        ? styles.checkSelected
        : styles.checkEmpty
      : selected
        ? styles.radioSelected
        : styles.radioEmpty;

  const hasLabel = "aria-label" in rest || "aria-labelledby" in rest;

  return (
    <span
      ref={ref}
      className={clsx(styles.root, variantClass, className)}
      aria-hidden={hasLabel ? undefined : true}
      {...rest}
    >
      {type === "check" && selected && <Icon name="check" size={12} />}
      {type === "radio" && selected && <span className={styles.radioDot} />}
    </span>
  );
});
