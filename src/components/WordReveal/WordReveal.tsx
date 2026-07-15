import {
  createContext,
  useContext,
  useRef,
  type CSSProperties,
  type ElementType,
  type JSX,
  type ReactNode,
} from "react";
import styles from "./WordReveal.module.css";

/** Words in `text` — the same counting the reveal itself uses. */
export const countRevealWords = (text: string): number =>
  text.split(/\s+/).filter(Boolean).length;

/**
 * Total time (ms) a text takes to fully reveal at a given step — last word's
 * start + its 420ms fade. Useful for sequencing UI after a reveal finishes
 * (the guidelines modal chains sections this way).
 */
export const wordRevealMs = (text: string, stepMs = 8): number =>
  Math.max(0, countRevealWords(text) - 1) * stepMs + 420;

interface SequenceState {
  /** Next reveal index — mutated by children during render, in render order. */
  next: { current: number };
  stepMs: number;
}

const SequenceContext = createContext<SequenceState | null>(null);

export interface WordRevealSequenceProps {
  /** Per-word stagger in ms. Defaults to 8 (the job-post doc pace); the
   *  guidelines modal uses 13 for a calmer typewrite. */
  stepMs?: number;
  children: ReactNode;
}

/**
 * Shares one reveal counter across every `WordReveal`/`WordRevealBlock`
 * inside, so the brand-colour leading edge sweeps CONTINUOUSLY through a
 * whole document (headings, paragraphs, lists, embedded blocks) instead of
 * restarting per element. Children claim indices in render order.
 */
export function WordRevealSequence({ stepMs = 8, children }: WordRevealSequenceProps) {
  const next = useRef(0);
  // Reset during render so re-renders (including StrictMode's double pass)
  // hand out the same indices again.
  next.current = 0;
  return (
    <SequenceContext.Provider value={{ next, stepMs }}>{children}</SequenceContext.Provider>
  );
}

const delayStyle = (index: number, stepMs: number): CSSProperties => ({
  animationDelay: `${index * stepMs}ms`,
});

export interface WordRevealProps {
  /** The text to reveal word-by-word. */
  children: string;
  /** Stagger override when used WITHOUT a WordRevealSequence. Ignored inside
   *  a sequence (the sequence's stepMs wins so the sweep stays uniform). */
  stepMs?: number;
}

/**
 * Reveals a string word-by-word: each word fades in starting from the brand
 * shimmer colour (emerald; lime in dark) and settles to the inherited text
 * colour, the leading edge sweeping through like ThinkingAgent's shimmer.
 * Pure CSS — one animation-delay per word, set at mount — so surrounding
 * layout (e.g. a ScrollArea) never recomputes mid-reveal. Inline; wrap in
 * your own <p>/<h3>/etc. Respects prefers-reduced-motion (all visible).
 *
 * Inside a {@link WordRevealSequence} the stagger continues from the previous
 * element; standalone it starts at 0.
 */
export function WordReveal({ children, stepMs = 8 }: WordRevealProps): JSX.Element {
  const seq = useContext(SequenceContext);
  const step = seq ? seq.stepMs : stepMs;
  let local = 0;
  return (
    <>
      {children.split(/(\s+)/).map((token, k) => {
        if (token === "" || /^\s+$/.test(token)) return <span key={k}>{token}</span>;
        const index = seq ? seq.next.current++ : local++;
        return (
          <span key={k} className={styles.word} style={delayStyle(index, step)}>
            {token}
          </span>
        );
      })}
    </>
  );
}

export interface WordRevealBlockProps {
  /** Rendered element. Defaults to `"div"` (use `"li"` for list items). */
  as?: ElementType;
  /**
   * Reveal indices this block claims in the sequence — how long the sweep
   * "spends" here before moving on. Defaults to the block's word count when
   * `children` is a string, else 1. (The interview plan claims 24 for a
   * rubric legend so following sections keep their rhythm.)
   */
  words?: number;
  className?: string;
  children: ReactNode;
}

/**
 * Reveals its children as ONE block at the current position in the sweep —
 * for content that must appear whole: a list item (so the bullet never
 * precedes its text) or an embedded component like a ScoringRubric legend.
 */
export function WordRevealBlock({
  as: Tag = "div",
  words,
  className,
  children,
}: WordRevealBlockProps): JSX.Element {
  const seq = useContext(SequenceContext);
  const claim = words ?? (typeof children === "string" ? countRevealWords(children) : 1);
  const start = seq ? seq.next.current : 0;
  if (seq) seq.next.current += claim;
  const step = seq ? seq.stepMs : 8;
  return (
    <Tag
      className={className ? `${styles.block} ${className}` : styles.block}
      style={delayStyle(start, step)}
    >
      {children}
    </Tag>
  );
}
