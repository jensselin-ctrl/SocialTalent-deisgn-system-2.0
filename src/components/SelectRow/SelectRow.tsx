import {
  forwardRef,
  useCallback,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { SelectItem, type SelectItemType } from "../SelectItem";
import styles from "./SelectRow.module.css";

type NativeInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "checked" | "defaultChecked" | "onChange" | "children"
>;

export interface SelectRowProps extends NativeInputProps {
  /** Visual shape (also sets the native input type). Defaults to `check`. */
  type?: SelectItemType;
  /** Controlled checked state. Omit for uncontrolled. */
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void;
  /** Row label — rendered as the accessible name. */
  children: ReactNode;
  className?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Clickable check/radio row matching Figma "Select row" (254:220). The full
 * row is the hit target; a visually-hidden native `<input>` drives state,
 * focus, keyboard activation, and form submission. The `SelectItem` is just
 * the visual indicator.
 *
 * For radio groups, give multiple rows the same `name` so the browser
 * handles single-selection automatically.
 */
export const SelectRow = forwardRef<HTMLInputElement, SelectRowProps>(function SelectRow(
  {
    type = "check",
    checked,
    defaultChecked,
    onChange,
    disabled = false,
    children,
    className,
    ...inputProps
  },
  ref,
) {
  const isControlled = checked !== undefined;
  const [internalChecked, setInternalChecked] = useState(defaultChecked ?? false);
  const isChecked = isControlled ? checked : internalChecked;

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) setInternalChecked(e.target.checked);
      onChange?.(e.target.checked, e);
    },
    [isControlled, onChange],
  );

  return (
    <label className={clsx(styles.root, disabled && styles.disabled, className)}>
      <input
        ref={ref}
        type={type === "radio" ? "radio" : "checkbox"}
        checked={isChecked}
        onChange={handleChange}
        disabled={disabled}
        className={styles.input}
        {...inputProps}
      />
      <span className={styles.indicator}>
        <SelectItem type={type} selected={isChecked} />
      </span>
      <span className={styles.label}>{children}</span>
    </label>
  );
});
