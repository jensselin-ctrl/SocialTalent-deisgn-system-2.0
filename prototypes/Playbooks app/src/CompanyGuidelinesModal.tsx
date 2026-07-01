import { useEffect, useMemo, useRef, useState, type CSSProperties, type JSX } from "react";
import { Modal, PreviewHeader, Button, GeneratedSection, ChatInput } from "@design-system";
import styles from "./CompanyGuidelinesModal.module.css";

interface SectionMeta {
  /** Title-cased display heading for a known block. */
  title: string;
  /** Label shown while a newly-added section is being written out. */
  generatingLabel: string;
}

/** Display metadata per known Job Post Block, keyed by normalised block title.
 *  The preview content is the user's own per-section guidelines — this only maps
 *  a known block to its nicely-cased heading + generating label. Custom/renamed
 *  blocks fall back to their own label. */
const SECTION_META: Record<string, SectionMeta> = {
  "about the company": { title: "About the Company", generatingLabel: "Generating rules for about the company…" },
  "about the role": { title: "About the Role", generatingLabel: "Generating rules for about the role…" },
  responsibilities: { title: "Responsibilities", generatingLabel: "Generating rules for about responsibilities…" },
  "minimum requirements": { title: "Minimum Requirements", generatingLabel: "Generating rules for about minimum requirements…" },
  "preferred qualifications": { title: "Preferred Qualifications", generatingLabel: "Generating rules for about preferred qualifications…" },
  "legal, data privacy and compliance": {
    title: "Legal, data privacy and compliance",
    generatingLabel: "Generating rules for about legal, data, privacy and compliance…",
  },
};

/** Fallback block list + order when no live blocks are supplied. */
const DEFAULT_BLOCKS = [
  "About the company",
  "About the role",
  "Responsibilities",
  "Minimum requirements",
  "Preferred qualifications",
  "Legal, data privacy and compliance",
].map((label) => ({ label, on: true }));

const OFF_NOTE = "This block is currently turned off.";
const NO_INSTRUCTION = "No instruction has been given.";

const THINK_MS = 1200; // logo runs briefly before the new section resolves
const WORD_MS = 13; // per-word reveal stagger — MUST match .word in the CSS module
const REVEAL_TAIL_MS = 300; // last word's fade duration

const norm = (s: string): string => s.trim().toLowerCase();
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
  /** Label of the section that was just added — only that section "writes out"
   *  (thinking → typewriter); every other section is already visible (static).
   *  Omit/null to show everything statically (e.g. Make It Yours send / Edit). */
  animateLabel?: string | null;
  /** Live Job Post Blocks — the preview is built from them (same set, order,
   *  on/off). Each active block shows its typed `guidelines`, or "No instruction
   *  has been given." if none; a block toggled off shows a "turned off" note. */
  blocks?: { label: string; on: boolean; guidelines?: string }[];
}

/**
 * "Preview of your company guidelines" popup (Figma Agent 2.0 477:10555).
 * Built 1:1 from the live Job Post Blocks: each active section shows the user's
 * own guidelines (or "No instruction has been given."), each off section shows a
 * "turned off" note. When a new field is added (`animateLabel`), only that one
 * section is written out (logo → typewriter) while the rest stay visible.
 * Composes the design-system Modal + PreviewHeader + GeneratedSection + ChatInput.
 */
export function CompanyGuidelinesModal({ open, onClose, onApprove, animateLabel, blocks }: CompanyGuidelinesModalProps) {
  const endRef = useRef<HTMLDivElement>(null);

  // Build the preview sections FROM the live Job Post Blocks. Content is the
  // user's own per-section guidelines; no pre-written sample copy.
  const sections = useMemo(() => {
    const source = blocks && blocks.length ? blocks : DEFAULT_BLOCKS;
    return source.map((b) => {
      const meta = SECTION_META[norm(b.label)];
      const guidelines = (b as { guidelines?: string }).guidelines?.trim() ?? "";
      return {
        title: meta?.title ?? b.label,
        guidelines,
        generatingLabel: meta?.generatingLabel ?? `Generating rules for ${b.label.toLowerCase()}…`,
        enabled: b.on,
      };
    });
  }, [blocks]);

  // The single section (if any) that should write out on this open.
  const animateIndex = useMemo(() => {
    if (!animateLabel) return -1;
    return sections.findIndex((s) => s.enabled && norm(s.title) === norm(animateLabel));
  }, [sections, animateLabel]);

  const [phase, setPhase] = useState<"thinking" | "writing" | "done">("done");

  // Drive the one animated section: thinking → writing → done.
  useEffect(() => {
    if (!open || animateIndex === -1) {
      setPhase("done");
      return;
    }
    setPhase("thinking");
    const sec = sections[animateIndex];
    const words = wordCount(sec.title) + wordCount(sec.guidelines);
    const writeDur = words * WORD_MS + REVEAL_TAIL_MS;
    const t1 = window.setTimeout(() => setPhase("writing"), THINK_MS);
    const t2 = window.setTimeout(() => setPhase("done"), THINK_MS + writeDur);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [open, animateIndex, sections]);

  // Keep the section being written out in view.
  useEffect(() => {
    if (open && animateIndex !== -1 && phase !== "done") {
      endRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [open, animateIndex, phase]);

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
        {sections.map((sec, i) => {
          // Turned-off block (mirrors Job Post Blocks).
          if (!sec.enabled) {
            return (
              <GeneratedSection key={i} title={sec.title}>
                <span className={styles.mutedNote}>{OFF_NOTE}</span>
              </GeneratedSection>
            );
          }
          // The one section being written out (new field): logo, then typewriter.
          if (i === animateIndex && phase !== "done") {
            if (phase === "thinking") {
              return (
                <GeneratedSection
                  key={i}
                  className={styles.fadeIn}
                  state="generating"
                  generatingLabel={sec.generatingLabel}
                />
              );
            }
            return (
              <GeneratedSection key={i} title={<RevealWords text={sec.title} start={0} />}>
                <RevealWords text={sec.guidelines} start={wordCount(sec.title)} />
              </GeneratedSection>
            );
          }
          // Everything else — already visible (static): the user's guidelines,
          // or a "no instruction" note when none has been given.
          return (
            <GeneratedSection key={i} title={sec.title}>
              {sec.guidelines ? (
                sec.guidelines
              ) : (
                <span className={styles.mutedNote}>{NO_INSTRUCTION}</span>
              )}
            </GeneratedSection>
          );
        })}
        <div ref={endRef} aria-hidden />
      </div>
    </Modal>
  );
}
