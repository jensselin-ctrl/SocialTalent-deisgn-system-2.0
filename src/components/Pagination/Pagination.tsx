import { forwardRef, useState, type HTMLAttributes } from "react";
import { Button } from "../Button";
import styles from "./Pagination.module.css";

/** One slot in the rendered run — a page number, or a gap marker. */
export type PaginationItem = number | "start-ellipsis" | "end-ellipsis";

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, "onChange"> {
  /** Total number of pages. `0` renders nothing. */
  count: number;
  /** Controlled current page, 1-based. Leave undefined for uncontrolled use. */
  page?: number;
  /** Starting page for uncontrolled use. Defaults to 1. */
  defaultPage?: number;
  /** Called with the new page after an arrow click or a page click. */
  onChange?: (page: number) => void;
  /**
   * Half-width of the run around the current page — `siblingCount * 2 + 1`
   * pages are always shown. The window **slides** rather than truncates at the
   * ends, so page 1 of 23 shows `1 2 3 … 23` (the Figma frame) rather than
   * `1 2 … 23`. Defaults to 1.
   */
  siblingCount?: number;
  /** Disables every control without changing which page reads as current. */
  disabled?: boolean;
  /** Accessible name for the previous arrow. */
  previousLabel?: string;
  /** Accessible name for the next arrow. */
  nextLabel?: string;
  /** Accessible name for a page button. The current page gets `isCurrent`. */
  pageLabel?: (page: number, isCurrent: boolean) => string;
  /** Accessible name for the `<nav>` landmark. Defaults to "Pagination". */
  "aria-label"?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * The page run for `count` pages with `page` current: a sliding window of
 * `siblingCount * 2 + 1` pages, plus the first and last page, plus an ellipsis
 * wherever pages are skipped. A gap of exactly one page renders that page
 * instead — an ellipsis hiding a single number is never worth the click.
 */
export function paginationItems(count: number, page: number, siblingCount = 1): PaginationItem[] {
  const total = Math.max(0, Math.trunc(count));
  if (total === 0) return [];

  const current = clamp(Math.trunc(page), 1, total);
  const siblings = Math.max(0, Math.trunc(siblingCount));

  let start = current - siblings;
  let end = current + siblings;
  if (start < 1) {
    end += 1 - start;
    start = 1;
  }
  if (end > total) {
    start -= end - total;
    end = total;
  }
  start = Math.max(start, 1);

  const items: PaginationItem[] = [];

  if (start > 1) {
    items.push(1);
    if (start === 3) items.push(2);
    else if (start > 3) items.push("start-ellipsis");
  }

  for (let p = start; p <= end; p += 1) items.push(p);

  if (end < total) {
    if (end === total - 2) items.push(total - 1);
    else if (end < total - 2) items.push("end-ellipsis");
    items.push(total);
  }

  return items;
}

/**
 * Page navigation. Matches Figma 781:3797 "Total page footer nav" (symbol
 * 781:3798): a ghost round CTA, the page run in `body/sm` with the current
 * page in `text/primary` and the rest in `text/secondary`, a second ghost
 * round CTA — `space/4` (12px) apart, 204×30 at `count={23} page={1}`. Each
 * number sits in a 24×30 cell (`781:3825` et al) at `space/0`.
 *
 * Figma draws the run as static text; here each cell is a button so it can be
 * clicked, and the arrows disable at the ends of the range.
 */
export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    count,
    page,
    defaultPage = 1,
    onChange,
    siblingCount = 1,
    disabled = false,
    previousLabel = "Previous page",
    nextLabel = "Next page",
    pageLabel = (n, isCurrent) => (isCurrent ? `Page ${n}` : `Go to page ${n}`),
    className,
    "aria-label": ariaLabel = "Pagination",
    ...rest
  },
  ref,
) {
  const [inner, setInner] = useState(defaultPage);

  const total = Math.max(0, Math.trunc(count));
  const current = clamp(Math.trunc(page ?? inner), 1, Math.max(total, 1));

  const select = (next: number) => {
    const clamped = clamp(next, 1, Math.max(total, 1));
    if (clamped === current) return;
    if (page === undefined) setInner(clamped);
    onChange?.(clamped);
  };

  if (total === 0) return null;

  return (
    <nav ref={ref} aria-label={ariaLabel} className={clsx(styles.root, className)} {...rest}>
      <Button
        variant="ghost"
        size="sm"
        round
        iconOnly="dropdown-arrow-left"
        className={styles.arrow}
        aria-label={previousLabel}
        disabled={disabled || current <= 1}
        onClick={() => select(current - 1)}
      />

      <ul className={styles.pages}>
        {paginationItems(total, current, siblingCount).map((item) =>
          typeof item === "number" ? (
            <li key={item} className={styles.item}>
              <button
                type="button"
                className={clsx(styles.page, item === current && styles.current)}
                aria-current={item === current ? "page" : undefined}
                aria-label={pageLabel(item, item === current)}
                disabled={disabled}
                onClick={() => select(item)}
              >
                {item}
              </button>
            </li>
          ) : (
            <li key={item} className={clsx(styles.item, styles.ellipsis)} aria-hidden="true">
              …
            </li>
          ),
        )}
      </ul>

      <Button
        variant="ghost"
        size="sm"
        round
        iconOnly="dropdown-arrow-right"
        className={styles.arrow}
        aria-label={nextLabel}
        disabled={disabled || current >= total}
        onClick={() => select(current + 1)}
      />
    </nav>
  );
});
