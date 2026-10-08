import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { LogoLoop, type LogoLoopHandle } from "../LogoLoop/LogoLoop";
import styles from "./ThinkingAgent.module.css";
import shimmerStyles from "../../styles/textShimmer.module.css";

export type ThinkingAgentOrientation = "horizontal" | "vertical";

export interface ThinkingAgentProps extends Omit<HTMLAttributes<HTMLDivElement>, "aria-label"> {
  /** Layout. `horizontal` (default) = 24px logo beside the label; `vertical` = 32px logo
   *  stacked above a centred label (Figma `1098:1908`). */
  orientation?: ThinkingAgentOrientation;
  /** Static status label. Ignored when `tasks` is provided. Defaults to `"Thinking..."`. */
  label?: ReactNode;
  /** List of task strings to cycle through. Each is typed out, held, then cleared for a
   *  short pause before the next is typed. Wraps around. Overrides `label` and enables
   *  typewriter mode. */
  tasks?: string[];
  /** Wrap back to the first task after the last. Defaults to `true`. Pass `false` for staged
   *  progress copy — the last task types out and then stays on screen (logo and shimmer keep
   *  running) until the consumer unmounts the indicator. */
  loopTasks?: boolean;
  /** Time (ms) to keep a fully-written task on screen before clearing it. Defaults to `1600`. */
  taskHoldMs?: number;
  /** Idle gap (ms) between tasks: text faded out, shimmer off, animated logo finishes its
   *  current loop and parks at frame 0. Defaults to `2500`. */
  taskGapMs?: number;
  /** Per-character typewriter delay (ms). Defaults to `28`. */
  typewriterSpeedMs?: number;
  /** Animate a gradient sweep across the label while active. Defaults to `true`. */
  shimmer?: boolean;
  /** Render the small animated logo before the label. Defaults to `true`; pass
   *  `false` when the consumer already shows its own logo (e.g. PageLoader's
   *  statusText line under the big loop). */
  logo?: boolean;
  /** Type the label out character by character. Defaults to `true` when `tasks` is provided,
   *  `false` for a static `label`. */
  typewriter?: boolean;
  /** Pause the animated logo, the typewriter, the cycle, and the shimmer. Defaults to `false`. */
  paused?: boolean;
  /** Accessible label. Defaults to the rendered label / "Agent is thinking". */
  "aria-label"?: string;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

type Phase = "writing" | "holding" | "idle";

/**
 * Inline indicator shown in chat when the agent is performing a background task.
 * Animated ST logo (LogoLoop) + a shimmering label. Optionally cycles through a
 * list of `tasks`, typing each one out, holding, then pausing for a beat (logo
 * frozen at frame 0, no text) before the next is typed.
 * Matches Figma node 335:1021 (`horizontal` 335:1020, `vertical` 1098:1908).
 */
export const ThinkingAgent = forwardRef<HTMLDivElement, ThinkingAgentProps>(
  function ThinkingAgent(props, ref) {
    const {
      orientation = "horizontal",
      label = "Thinking...",
      tasks,
      loopTasks = true,
      taskHoldMs = 1600,
      taskGapMs = 2500,
      typewriterSpeedMs = 28,
      shimmer = true,
      logo = true,
      typewriter,
      paused = false,
      className,
      ...rest
    } = props;

    const cycleMode = Array.isArray(tasks) && tasks.length > 0;
    const effectiveTypewriter = typewriter ?? cycleMode;

    const [taskIndex, setTaskIndex] = useState(0);
    const [chars, setChars] = useState(0);
    const [phase, setPhase] = useState<Phase>("writing");
    const logoRef = useRef<LogoLoopHandle>(null);

    // Reset when the tasks array reference changes
    const tasksRef = useRef(tasks);
    useEffect(() => {
      if (tasks !== tasksRef.current) {
        tasksRef.current = tasks;
        setTaskIndex(0);
        setChars(0);
        setPhase("writing");
      }
    }, [tasks]);

    const sourceText: string = cycleMode
      ? tasks![taskIndex]
      : typeof label === "string"
        ? label
        : "";

    // State machine: writing → holding → idle → writing(next)
    useEffect(() => {
      if (paused || !effectiveTypewriter) return;

      if (phase === "writing") {
        if (chars < sourceText.length) {
          const t = setTimeout(() => setChars((c) => c + 1), typewriterSpeedMs);
          return () => clearTimeout(t);
        }
        if (cycleMode) setPhase("holding");
        return;
      }
      if (phase === "holding") {
        // Non-looping: the last task is final — stay in `holding` indefinitely.
        if (!loopTasks && taskIndex === (tasks?.length ?? 1) - 1) return;
        const t = setTimeout(() => setPhase("idle"), taskHoldMs);
        return () => clearTimeout(t);
      }
      if (phase === "idle") {
        const t = setTimeout(() => {
          setTaskIndex((i) => (i + 1) % (tasks?.length ?? 1));
          setChars(0);
          setPhase("writing");
        }, taskGapMs);
        return () => clearTimeout(t);
      }
    }, [
      phase,
      chars,
      sourceText,
      paused,
      effectiveTypewriter,
      cycleMode,
      tasks,
      loopTasks,
      taskIndex,
      typewriterSpeedMs,
      taskHoldMs,
      taskGapMs,
    ]);

    const isIdle = cycleMode && phase === "idle";

    // Drive the LogoLoop imperatively. On entering idle we DON'T pause immediately — we let
    // the icon finish its current loop and snap to frame 0 on the next `onLoopComplete` tick
    // (see handleLoopComplete below). Leaving idle, we just resume playback.
    const pendingStopRef = useRef(false);
    useEffect(() => {
      const logo = logoRef.current;
      if (!logo) return;
      if (paused) {
        pendingStopRef.current = false;
        logo.pause();
        return;
      }
      if (isIdle) {
        pendingStopRef.current = true;
        return;
      }
      pendingStopRef.current = false;
      logo.play();
    }, [isIdle, paused]);

    const handleLoopComplete = useCallback(() => {
      if (pendingStopRef.current) {
        logoRef.current?.goToAndStop(0, true);
        pendingStopRef.current = false;
      }
    }, []);

    // During idle we keep `chars === sourceText.length` (set at end of writing and not reset
    // until the start of the next writing phase), so the full text is still rendered while the
    // label opacity fades out. At the idle→writing handoff, chars is reset to 0 and sourceText
    // flips to the next task — the label fades back in while the new task types.
    const displayed: ReactNode = effectiveTypewriter
      ? sourceText.slice(0, chars)
      : label;

    const shimmerOn = shimmer && !paused && !isIdle;
    // Tie the shimmer cycle to the typewriter pace so the band sweeps left→right
    // in time with the reveal — for cycle/typewriter mode it equals one full type-out;
    // for a static label it falls back to a snappy default.
    const shimmerDurationMs =
      effectiveTypewriter && sourceText.length > 0
        ? Math.max(500, sourceText.length * typewriterSpeedMs)
        : 1000;
    const shimmerStyle = shimmerOn
      ? ({ "--text-shimmer-duration": `${shimmerDurationMs}ms` } as CSSProperties)
      : undefined;
    const liveLabel = cycleMode
      ? sourceText
      : typeof label === "string"
        ? label
        : "Agent is thinking";
    const ariaLabel =
      rest["aria-label"] ?? (typeof liveLabel === "string" ? liveLabel : "Agent is thinking");

    return (
      <div
        ref={ref}
        className={clsx(styles.root, orientation === "vertical" && styles.vertical, className)}
        role="status"
        aria-label={ariaLabel}
        {...rest}
      >
        {logo && (
          <span className={styles.logoWrap}>
            <LogoLoop
              ref={logoRef}
              size={orientation === "vertical" ? "md" : "sm"}
              autoplay={!paused}
              loop={!paused}
              onLoopComplete={handleLoopComplete}
            />
          </span>
        )}
        <span
          aria-hidden="true"
          className={clsx(styles.label, shimmerOn && shimmerStyles.shimmer, isIdle && styles.idle)}
          style={shimmerStyle}
        >
          {displayed}
        </span>
        {cycleMode && (
          <span className={styles.srOnly} aria-live="polite">
            {sourceText}
          </span>
        )}
      </div>
    );
  },
);
