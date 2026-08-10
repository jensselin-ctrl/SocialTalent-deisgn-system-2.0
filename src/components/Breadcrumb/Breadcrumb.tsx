import { forwardRef, type HTMLAttributes, type MouseEventHandler, type ReactNode } from "react";
import styles from "./Breadcrumb.module.css";

/** One crumb in the trail (Figma "Bred crumb" set `787:2721`). */
export interface BreadcrumbItem {
  /** Visible text of the crumb. */
  label: string;
  /** Renders the crumb as an `<a>`. */
  href?: string;
  /** Click handler; a crumb with `onClick` and no `href` renders as a `<button>`. */
  onClick?: MouseEventHandler<HTMLElement>;
}

export interface BreadcrumbProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** The trail in order; the LAST item is the current page. Empty renders nothing. */
  items: BreadcrumbItem[];
  /** Separator between crumbs. Defaults to the Figma "/" text glyph. */
  separator?: ReactNode;
  /** Accessible name for the `<nav>` landmark. Defaults to "Breadcrumb". */
  "aria-label"?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/**
 * Breadcrumb — the page-hierarchy trail. Mirrors the Figma "Bred crumb" set
 * (`787:2721`; the layer name is a typo — renamed here, the `SuccessBadge`/
 * `Pagination` call): crumbs and "/" separators in `body/xs` (12/16 Regular)
 * `text/tertiary`, the current page in `label/sm` (12/16 **Medium**)
 * `text/primary` — the same weight-only split the tables carry — all
 * `space/3` 8px apart, one 16px line. The two Figma variants (`Property 1=2`
 * `787:2720` / `=3` `787:2722`) are just trail lengths; `items` generalises
 * them.
 *
 * Figma draws the trail as static text; everything interactive is code-side:
 * a crumb with `href`/`onClick` renders as a real `<a>`/`<button>` (hover /
 * focus-visible underline — no hover is authored), one without renders as
 * the authored plain text. Structure is the WAI-ARIA breadcrumb pattern:
 * `<nav aria-label>` + `<ol>`, `aria-current="page"` on the last crumb,
 * separators `aria-hidden`.
 */
export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb(
  { items, separator = "/", className, "aria-label": ariaLabel = "Breadcrumb", ...rest },
  ref,
) {
  if (items.length === 0) return null;

  const renderCrumb = (item: BreadcrumbItem, isCurrent: boolean) => {
    const cls = clsx(
      styles.crumb,
      (item.href || item.onClick) && styles.link,
      isCurrent && styles.current,
    );
    const ariaCurrent = isCurrent ? ("page" as const) : undefined;
    if (item.href) {
      return (
        <a className={cls} href={item.href} onClick={item.onClick} aria-current={ariaCurrent}>
          {item.label}
        </a>
      );
    }
    if (item.onClick) {
      return (
        <button type="button" className={cls} onClick={item.onClick} aria-current={ariaCurrent}>
          {item.label}
        </button>
      );
    }
    return (
      <span className={cls} aria-current={ariaCurrent}>
        {item.label}
      </span>
    );
  };

  return (
    <nav ref={ref} aria-label={ariaLabel} className={clsx(styles.root, className)} {...rest}>
      <ol className={styles.list}>
        {items.map((item, i) => {
          const isCurrent = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className={styles.item}>
              {renderCrumb(item, isCurrent)}
              {!isCurrent && (
                <span className={styles.separator} aria-hidden="true">
                  {separator}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});
