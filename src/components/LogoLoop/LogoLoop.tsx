import { forwardRef, useEffect, useImperativeHandle, useRef, type CSSProperties } from "react";
import Lottie, { type LottieRefCurrentProps } from "lottie-react";
import animationData from "../../assets/Logo_loop.json";

/**
 * Rule-of-4 size scale, starting at 20px.
 * Every step is a multiple of 4 — matches the design system's spacing convention.
 */
export const LOGO_SIZES = {
  xs:  20,
  sm:  24,
  md:  32,
  lg:  40,
  xl:  64,
  "2xl": 96,
  "3xl": 128,
  "4xl": 160,
} as const satisfies Record<string, number>;

export type LogoLoopSize = keyof typeof LOGO_SIZES;

export interface LogoLoopProps {
  /**
   * Pixel size. Accepts:
   *  - a preset name from the rule-of-4 scale (`"xs"`..`"4xl"`, 20–160 px)
   *  - any number (custom px size)
   *  - any CSS length string
   *
   * Defaults to `"4xl"` (160 px — the native source canvas).
   */
  size?: LogoLoopSize | number | string;
  /** Loop the animation. Defaults to true. */
  loop?: boolean;
  /** Start playing on mount. Defaults to true. */
  autoplay?: boolean;
  /**
   * Playback speed multiplier. 1 = native (2s/loop), 2 = 2× speed.
   * Defaults to 0.75 (~2.7s/loop) — the calmer pace settled on 2026-07-02
   * (tried 0.5 and 0.575 first).
   */
  speed?: number;
  /** Extra class on the wrapper. */
  className?: string;
  /** Inline style merge for the wrapper. */
  style?: CSSProperties;
  /** Accessible label. If omitted, the animation is marked `aria-hidden`. */
  "aria-label"?: string;
  /** Fires every time the Lottie animation completes a loop (Lottie's `loopComplete` event). */
  onLoopComplete?: () => void;
}

/** Imperative handle for callers that need play/pause control. */
export interface LogoLoopHandle {
  play(): void;
  pause(): void;
  stop(): void;
  goToAndStop(frameOrTime: number, isFrame?: boolean): void;
}

const resolveSize = (size: LogoLoopProps["size"]): number | string => {
  if (size == null) return LOGO_SIZES["4xl"];
  if (typeof size === "string" && size in LOGO_SIZES) {
    return LOGO_SIZES[size as LogoLoopSize];
  }
  return size;
};

export const LogoLoop = forwardRef<LogoLoopHandle, LogoLoopProps>(function LogoLoop(
  { size = "4xl", loop = true, autoplay = true, speed = 0.75, className, style, onLoopComplete, ...rest },
  ref,
) {
  const resolvedSize = resolveSize(size);
  const lottieRef = useRef<LottieRefCurrentProps>(null);
  const ariaLabel = rest["aria-label"];

  useEffect(() => {
    lottieRef.current?.setSpeed(speed);
  }, [speed]);

  useImperativeHandle(
    ref,
    () => ({
      play:  () => lottieRef.current?.play(),
      pause: () => lottieRef.current?.pause(),
      stop:  () => lottieRef.current?.stop(),
      goToAndStop: (frameOrTime, isFrame = true) =>
        lottieRef.current?.goToAndStop(frameOrTime, isFrame),
    }),
    [],
  );

  return (
    <div
      className={className}
      role={ariaLabel ? "img" : "presentation"}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      style={{ width: resolvedSize, height: resolvedSize, display: "inline-block", ...style }}
    >
      <Lottie
        lottieRef={lottieRef}
        animationData={animationData}
        loop={loop}
        autoplay={autoplay}
        onLoopComplete={onLoopComplete}
        style={{ width: "100%", height: "100%" }}
        rendererSettings={{ preserveAspectRatio: "xMidYMid meet" }}
      />
    </div>
  );
});
