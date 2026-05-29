import { forwardRef, type SVGAttributes } from "react";
import { icons, type IconName } from "../../Icons/icons.generated";

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, "name"> {
  /** Kebab-cased icon name — e.g. `"arrow-right"`. */
  name: IconName;
  /** Square size in px. Maps to width + height. Defaults to 24. */
  size?: number | string;
  /** Sets `aria-hidden` and removes the icon from the a11y tree. Defaults to true. */
  decorative?: boolean;
  /** Accessible label. Required when `decorative` is false. */
  title?: string;
}

export const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon(
  { name, size = 24, decorative = true, title, ...rest },
  ref,
) {
  const def = icons[name];
  if (!def) {
    if (import.meta.env?.DEV) {
      console.warn(`<Icon name="${name}"> — unknown icon.`);
    }
    return null;
  }
  return (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox={def.viewBox}
      fill="currentColor"
      role={decorative ? "presentation" : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={!decorative ? title : undefined}
      focusable="false"
      {...rest}
      dangerouslySetInnerHTML={{ __html: def.body }}
    />
  );
});
