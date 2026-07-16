import {
  forwardRef,
  useCallback,
  useLayoutEffect,
  useId,
  useRef,
  type ChangeEvent,
  type CSSProperties,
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
   *  - `compact` = min-height 60 ("Empty small"), grows with content
   *  - `default` = min-height 120 (standard "Large area"), grows with content
   *  - `extended` = fixed 300 with internal scroll ("Large area extended new") */
  size?: TextareaSize;
  /** Growth cap for the `compact`/`default` sizes (px): the field auto-grows
   *  with content up to this height, then the design-system scrollbar takes
   *  over (2026-07-15, per the designer). Defaults to `300` — the `extended`
   *  height. Ignored by `extended` (already fixed at 300). */
  maxHeight?: number;
  /** When true, hint text colour swaps to `--color-danger-text` and the
   *  textarea gets `aria-invalid="true"`. Field border is unchanged. */
  error?: boolean;
  className?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * Multi-line text input. Matches Figma 266:1116 "Large area" variants:
 * 0.5px border, 8/12 padding, 8px radius, shadow-xs, body/sm text.
 *
 * `compact`/`default` auto-grow with content from their min-height up to
 * `maxHeight` (300px default); past the cap the field stops growing and the
 * content scrolls behind the design-system `ScrollArea` scrollbar — the same
 * mechanics as the fixed-300px `extended` size.
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    label,
    hint,
    size = "default",
    maxHeight = 300,
    error = false,
    id,
    className,
    disabled,
    value,
    defaultValue,
    onChange,
    style,
    ...rest
  },
  ref,
) {
  const reactId = useId();
  const taId = id ?? reactId;
  const hintId = hint ? `${taId}-hint` : undefined;

  const innerRef = useRef<HTMLTextAreaElement | null>(null);
  const setRefs = (node: HTMLTextAreaElement | null) => {
    innerRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  // Auto-grow: pin the textarea's height to its content so the field extends
  // with typing and the ScrollArea viewport (not the native textarea) is what
  // scrolls once the field's max-height cap kicks in. min-height is zeroed
  // during measurement so deleting text lets the field shrink back.
  const resize = useCallback(() => {
    const el = innerRef.current;
    if (!el) return;
    el.style.minHeight = "0";
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
    el.style.minHeight = "";
  }, []);

  // Covers controlled value changes, the initial defaultValue, and font load
  // reflows on re-render; uncontrolled typing goes through handleChange.
  useLayoutEffect(() => {
    resize();
  });

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    resize();
    onChange?.(e);
  };

  const grows = size !== "extended";
  const fieldStyle = grows
    ? ({ "--textarea-max-h": `${maxHeight}px` } as CSSProperties)
    : undefined;

  return (
    <div className={clsx(styles.root, className)} style={style}>
      {label && (
        <label className={styles.label} htmlFor={taId}>
          {label}
        </label>
      )}
      <div
        className={clsx(styles.field, styles[size], disabled && styles.disabled)}
        style={fieldStyle}
      >
        <ScrollArea size="thin" className={styles.scroll}>
          <textarea
            ref={setRefs}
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
        </ScrollArea>
      </div>
      {hint && (
        <p id={hintId} className={clsx(styles.hint, error && styles.hintError)}>
          {hint}
        </p>
      )}
    </div>
  );
});
