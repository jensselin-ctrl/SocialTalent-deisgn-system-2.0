import {
  forwardRef,
  useId,
  useState,
  type ChangeEvent,
  type TextareaHTMLAttributes,
} from "react";
import { ScrollArea } from "../ScrollArea";
import styles from "./Textarea.module.css";

export type TextareaSize = "compact" | "default" | "extended";

export interface TextareaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "size"> {
  /** Visible label rendered above the field. */
  label?: string;
  /** Helper text below the field. */
  hint?: string;
  /** Size variant per Figma 266:1116:
   *  - `compact` = min-height 60 ("Empty small")
   *  - `default` = min-height 120 (standard "Large area")
   *  - `extended` = fixed 300 with internal scroll ("Large area extended new") */
  size?: TextareaSize;
  /** When true, hint text colour swaps to `--color-danger-text` and the
   *  textarea gets `aria-invalid="true"`. Field border is unchanged. */
  error?: boolean;
  className?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Multi-line text input. Matches Figma 266:1116 "Large area" variants:
 * 0.5px border-strong, 8/12 padding, 8px radius, shadow-xs, body/sm text.
 * The `extended` size renders a fixed 300px container with the design-system
 * ScrollArea overlaying the native scrollbar.
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    label,
    hint,
    size = "default",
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
  const taId = id ?? reactId;
  const hintId = hint ? `${taId}-hint` : undefined;

  // Track content so the border switches to the focus (moss) stroke when filled
  // — even unfocused — per Figma 266:1116 ("Filled"). Observes value only.
  const isControlled = value !== undefined;
  const [internalFilled, setInternalFilled] = useState<boolean>(Boolean(defaultValue));
  const filled = isControlled ? String(value ?? "").length > 0 : internalFilled;
  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    if (!isControlled) setInternalFilled(e.target.value.length > 0);
    onChange?.(e);
  };

  const inner = (
    <textarea
      ref={ref}
      id={taId}
      disabled={disabled}
      value={value}
      defaultValue={defaultValue}
      onChange={handleChange}
      aria-describedby={hintId}
      aria-invalid={error || undefined}
      className={styles.textarea}
      {...rest}
    />
  );

  return (
    <div className={clsx(styles.root, className)}>
      {label && (
        <label className={styles.label} htmlFor={taId}>
          {label}
        </label>
      )}
      <div className={clsx(styles.field, styles[size], filled && styles.filled, disabled && styles.disabled)}>
        {size === "extended" ? (
          <ScrollArea size="thin" style={{ flex: "1 1 0", height: "100%", width: "100%" }}>
            {inner}
          </ScrollArea>
        ) : (
          inner
        )}
      </div>
      {hint && (
        <p id={hintId} className={clsx(styles.hint, error && styles.hintError)}>
          {hint}
        </p>
      )}
    </div>
  );
});
