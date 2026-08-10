import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
} from "react";
import { Icon } from "../Icon/Icon";
import { TooltipTrigger } from "../Tooltip/TooltipTrigger";
import styles from "./IdNumber.module.css";

export interface IdNumberProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "onCopy"> {
  /** The identifier shown and copied — a UUID in the Figma example. */
  value: string;
  /** Tooltip + accessible name of the copy button. Defaults to "Copy ID". */
  copyLabel?: string;
  /** Tooltip copy shown briefly after a successful copy. Defaults to "Copied". */
  copiedLabel?: string;
  /** Called after `value` has been written to the clipboard. */
  onCopy?: (value: string) => void;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/** How long the "Copied" tooltip state holds before reverting. */
const COPIED_MS = 1600;

/**
 * IdNumber — an identifier with a copy-to-clipboard button. Mirrors the Figma
 * "Id number component" (`810:3128`, single `Property 1=Default` symbol
 * `810:3127`, 268×24): the value in `label/sm` (12/16 Medium)
 * `text/secondary`, then `space/3` 8px to a 30×24 ghost CTA (instance
 * `604:2094` — the same small ghost button ToggleOptionChat's pencil renders:
 * 8/4 padding, 4px radius, `button/ghost/bg`, 14px glyph). The glyph is the
 * existing `copy-link` icon — generated from the very "Copy link" symbol the
 * frame nests — tinted `button/ghost/text` like the canonical ghost CTA (the
 * instance carries a stray `brand/black` binding; same Figma inconsistency
 * the Sidebar notes document).
 *
 * Figma authors one static state; the behaviour is code-side: clicking writes
 * `value` via `navigator.clipboard`, flips the tooltip to `copiedLabel` for
 * 1.6s, announces it through a visually-hidden `role="status"` region, and
 * fires `onCopy`. If the Clipboard API is unavailable (insecure context) the
 * click is a silent no-op — no fake "Copied" state. The value renders on one
 * line as authored (`white-space: nowrap`); the component hugs, so give it
 * room or let the consumer truncate.
 */
export const IdNumber = forwardRef<HTMLDivElement, IdNumberProps>(function IdNumber(
  { value, copyLabel = "Copy ID", copiedLabel = "Copied", onCopy, className, ...rest },
  ref,
) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return; // clipboard unavailable — don't claim success
    }
    setCopied(true);
    onCopy?.(value);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
  };

  return (
    <div ref={ref} className={clsx(styles.root, className)} {...rest}>
      <span className={styles.value}>{value}</span>
      <TooltipTrigger content={copied ? copiedLabel : copyLabel} placement="top" size="sm">
        <button
          type="button"
          className={styles.copyButton}
          aria-label={copyLabel}
          onClick={handleCopy}
        >
          <Icon name="copy-link" size={14} decorative />
        </button>
      </TooltipTrigger>
      <span className={styles.srOnly} role="status">
        {copied ? copiedLabel : ""}
      </span>
    </div>
  );
});
