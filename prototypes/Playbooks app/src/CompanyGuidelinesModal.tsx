import { useEffect, useRef, useState, type CSSProperties, type JSX } from "react";
import { Modal, PreviewHeader, Button, GeneratedSection, ChatInput } from "@design-system";
import styles from "./CompanyGuidelinesModal.module.css";

interface Section {
  title: string;
  body: string;
  generatingLabel: string;
}

/** The generated guideline sections (Figma Agent 2.0 477:10555 → 478:7065).
 *  One thinking phase + typewriter reveal per section, in order. */
const SECTIONS: Section[] = [
  {
    title: "About the Role",
    body: "Describe how this role contributes to Stripe's mission of increasing the GDP of the internet. Highlight the business problem being solved, the impact on users, and the opportunity to create long-term value through ownership, collaboration, and excellence.",
    generatingLabel: "Generating rules for about the role…",
  },
  {
    title: "Responsibilities",
    body: "Focus on outcomes rather than tasks. Emphasize ownership, customer impact, cross-functional collaboration, rigorous thinking, and the ability to execute with urgency while maintaining a high standard of quality.",
    generatingLabel: "Generating rules for about responsibilities…",
  },
  {
    title: "Minimum Requirements",
    body: "Define the capabilities essential for success in the role. Prioritize demonstrated impact, problem-solving ability, sound judgment, communication skills, and evidence of delivering meaningful results in complex environments.",
    generatingLabel: "Generating rules for about minimum requirements…",
  },
  {
    title: "Preferred Qualifications",
    body: "Highlight experiences that may accelerate success at Stripe, such as operating at scale, working in global or regulated environments, deep domain expertise, or a track record of innovation and continuous improvement.",
    generatingLabel: "Generating rules for about preferred qualifications…",
  },
  {
    title: "Legal, data privacy and compliance",
    body: "Set out how candidate data, privacy, and regulatory obligations are handled. Reference the applicable standards, the safeguards in place, and the review steps that keep every job post compliant.",
    generatingLabel: "Generating rules for about legal, data, privacy and compliance…",
  },
];

const THINK_MS = 1200; // logo runs briefly before the section resolves
const WORD_MS = 13; // per-word reveal stagger — MUST match .word in the CSS module
const REVEAL_TAIL_MS = 300; // last word's fade duration
const HOLD_MS = 120; // beat after a section finishes before the next begins

const wordCount = (t: string): number => t.split(/\s+/).filter(Boolean).length;

/** Render text as word spans with a staggered reveal delay (continuous from `start`). */
function RevealWords({ text, start }: { text: string; start: number }): JSX.Element {
  let i = start;
  return (
    <>
      {text.split(/(\s+)/).map((token, k) => {
        if (token === "" || /^\s+$/.test(token)) return <span key={k}>{token}</span>;
        const idx = i++;
        return (
          <span key={k} className={styles.word} style={{ "--i": idx } as CSSProperties}>
            {token}
          </span>
        );
      })}
    </>
  );
}

export interface CompanyGuidelinesModalProps {
  open: boolean;
  onClose: () => void;
  onApprove?: () => void;
  /** Animate the generation sequence (thinking → typewriter per section). Set
   *  `false` to show all content immediately — e.g. reopening via Edit, where
   *  the guidelines were already generated. Defaults to `true`. */
  animate?: boolean;
}

/**
 * "Preview of your company guidelines" popup (Figma Agent 2.0 477:10555).
 * Opens on Send from the Make It Yours block. Each enabled section is generated
 * in turn: the ThinkingAgent logo dissolves in and runs ~2s, then the section's
 * title + body type out word-by-word, then the next section begins — until all
 * are visible. Composes the design-system Modal + PreviewHeader + GeneratedSection
 * + ChatInput.
 */
export function CompanyGuidelinesModal({ open, onClose, onApprove, animate = true }: CompanyGuidelinesModalProps) {
  // `index` = section currently being generated; `stage` = thinking → writing.
  // When index === SECTIONS.length the whole sequence is done.
  const [index, setIndex] = useState(0);
  const [stage, setStage] = useState<"thinking" | "writing">("thinking");
  const endRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | null>(null);

  // On open: animate from the first section, or jump straight to the fully
  // generated state (Edit / review — no animation).
  useEffect(() => {
    if (!open) return;
    if (animate) {
      setIndex(0);
      setStage("thinking");
    } else {
      setIndex(SECTIONS.length); // all sections already revealed
    }
  }, [open, animate]);

  // Drive thinking → writing → next.
  useEffect(() => {
    if (!open || index >= SECTIONS.length) return;
    const clear = () => {
      if (timer.current !== null) {
        window.clearTimeout(timer.current);
        timer.current = null;
      }
    };
    if (stage === "thinking") {
      timer.current = window.setTimeout(() => setStage("writing"), THINK_MS);
    } else {
      const sec = SECTIONS[index];
      const words = wordCount(sec.title) + wordCount(sec.body);
      const dur = words * WORD_MS + REVEAL_TAIL_MS + HOLD_MS;
      timer.current = window.setTimeout(() => {
        setIndex((i) => i + 1);
        setStage("thinking");
      }, dur);
    }
    return clear;
  }, [open, index, stage]);

  // While animating, keep the active edge in view as content grows.
  useEffect(() => {
    if (open && animate) endRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [open, animate, index, stage]);

  const done = index >= SECTIONS.length;

  return (
    <Modal
      open={open}
      onClose={onClose}
      aria-label="Preview of your company guidelines"
      contentWidth={642}
      header={
        <PreviewHeader
          title="Preview of your company guidelines"
          onClose={onClose}
          action={
            <Button variant="primary" size="md" startIcon="check" onClick={onApprove ?? onClose}>
              Approve
            </Button>
          }
        />
      }
      footer={
        <ChatInput hideRecord placeholder="Feel free to suggest any changes…." tooltips={{ add: "Add files" }} />
      }
    >
      <div className={styles.stack}>
        {SECTIONS.map((sec, i) => {
          // Already finished — render as static, fully-revealed content.
          if (i < index) {
            return (
              <GeneratedSection key={sec.title} title={sec.title}>
                {sec.body}
              </GeneratedSection>
            );
          }
          // The active section: thinking, then the typewriter reveal.
          if (i === index && !done) {
            if (stage === "thinking") {
              return (
                <GeneratedSection
                  key={sec.title}
                  className={styles.fadeIn}
                  state="generating"
                  generatingLabel={sec.generatingLabel}
                />
              );
            }
            return (
              <GeneratedSection key={sec.title} title={<RevealWords text={sec.title} start={0} />}>
                <RevealWords text={sec.body} start={wordCount(sec.title)} />
              </GeneratedSection>
            );
          }
          // Not generated yet.
          return null;
        })}
        <div ref={endRef} aria-hidden />
      </div>
    </Modal>
  );
}
