import {
  forwardRef,
  useId,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { Icon } from "../Icon";
import styles from "./Input.module.css";

export type InputType =
  | "text"
  | "email"
  | "password"
  | "tel"
  | "url"
  | "search"
  | "number";

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /** Visible label rendered above the field. Omit for label-less inputs (pass `aria-label` instead). */
  label?: string;
  /** Helper text below the field. */
  hint?: string;
  /** HTML input type. `password` automatically renders a Show / Hide toggle button. */
  type?: InputType;
  /** Optional trailing icon (e.g. a dropdown chevron). Ignored when `type="password"`
   *  since the toggle takes that slot. */
  endIcon?: ReactNode;
  /** When true, hint text colour swaps to `--color-danger-text` and the
   *  native input gets `aria-invalid="true"` so screen readers announce
   *  the error. Field border is intentionally unchanged. */
  error?: boolean;
  /** Wraps the whole field group; native input attrs go through. */
  className?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Single-line text input. Matches Figma 266:1116 "Small area" variants:
 * 42px tall, 0.5px border, 8/12 padding, 4px radius, shadow-xs.
 * Disabled swaps to bg-muted + border-subtle per the "Disable, Empty" frame.
 *
 * For `type="password"` the trailing slot becomes a Hide/Show toggle. For
 * dropdown-trigger styling pass `endIcon={<Icon name="dropdown-arrow-down" />}`.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    hint,
    type = "text",
    endIcon,
    error = false,
    id,
    className,
    disabled,
    value,
    defaultValue,
    onChange,
    ...rest
  },
  ref,
) {
  const reactId = useId();
  const inputId = id ?? reactId;
  const hintId = hint ? `${inputId}-hint` : undefined;

  const [revealed, setRevealed] = useState(false);
  const isPassword = type === "password";
  const renderedType = isPassword ? (revealed ? "text" : "password") : type;

  // Track whether the field has content so the border can switch to the focus
  // (moss) stroke when filled — even unfocused — per Figma 266:1116 ("Filled").
  // Observes the value without taking over control of the input.
  const isControlled = value !== undefined;
  const [internalFilled, setInternalFilled] = useState<boolean>(Boolean(defaultValue));
  const filled = isControlled ? String(value ?? "").length > 0 : internalFilled;
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (!isControlled) setInternalFilled(e.target.value.length > 0);
    onChange?.(e);
  };

  return (
    <div className={clsx(styles.root, className)}>
      {label && (
        <label className={styles.label} htmlFor={inputId}>
          {label}
        </label>
      )}
      <div className={clsx(styles.field, filled && styles.filled, disabled && styles.disabled)}>
        <input
          ref={ref}
          id={inputId}
          type={renderedType}
          disabled={disabled}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          aria-describedby={hintId}
          aria-invalid={error || undefined}
          className={styles.input}
          {...rest}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setRevealed((r) => !r)}
            aria-label={revealed ? "Hide password" : "Show password"}
            aria-pressed={revealed}
            disabled={disabled}
            className={styles.endButton}
          >
            <Icon name={revealed ? "show" : "hide"} size={16} />
          </button>
        ) : endIcon ? (
          <span className={styles.endIcon} aria-hidden>
            {endIcon}
          </span>
        ) : null}
      </div>
      {hint && (
        <p id={hintId} className={clsx(styles.hint, error && styles.hintError)}>
          {hint}
        </p>
      )}
    </div>
  );
});
