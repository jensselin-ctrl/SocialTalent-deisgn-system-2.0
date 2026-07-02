import { useEffect, useMemo, useRef, useState, type CSSProperties, type JSX } from "react";
import { Modal, PreviewHeader, Button, GeneratedSection, ChatInput } from "@design-system";
import styles from "./CompanyGuidelinesModal.module.css";

interface SectionMeta {
  /** Title-cased display heading for a known block. */
  title: string;
  /** Label shown while a section is being written out. */
  generatingLabel: string;
}

/** Display metadata per known Job Post Block, keyed by normalised block title.
 *  Custom/renamed blocks fall back to their own label. */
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

/**
 * Guideline copy "extracted" from the uploaded Company guidelines.docx, shown
 * for each ACTIVE section when the document has been uploaded (`documentContent`).
 * Keyed by the block's STABLE id (the six default labels), so a renamed block
 * keeps its guidance under the user's new title. These are writing RULES for
 * the agent — not job-post prose (that lives in JobDescriptionDoc).
 */
const DOC_GUIDELINES: Record<string, string> = {
  "about the company":
    "Open with Stripe's mission — increasing the GDP of the internet — and describe the company in plain, confident language. Avoid buzzwords; let the scale of the platform speak for itself.",
  "about the role":
    "Describe the role's impact before its duties. Name the team it sits in, who it partners with, and why the work matters to Stripe's users.",
  responsibilities:
    "Use four to six action-led bullets, each starting with a strong verb. Focus on outcomes and ownership rather than tasks, and keep every bullet to a single line.",
  "minimum requirements":
    "List only qualifications that are genuinely required. Frame experience as demonstrated outcomes, and avoid years-of-experience inflation that narrows the candidate pool.",
  "preferred qualifications":
    "Keep nice-to-haves short and clearly optional. Signal that candidates who meet most — not all — of these should still apply.",
  "legal, data privacy and compliance":
    "Close every post with Stripe's equal-opportunity statement and the candidate data-privacy notice. Never edit the approved legal wording without sign-off from Legal.",
};

/** Doc-mode fallback for custom fields with no canned guidance. */
const DOC_GENERIC = "Apply the uploaded company guidelines when writing this section.";

/** One Job Post Block as the guidelines preview needs it. */
export interface GuidelineBlock {
  /** Stable identity (the original label) — keeps document guidance attached
   *  to a renamed block. */
  id?: string;
  label: string;
  on: boolean;
  guidelines?: string;
}

/** Fallback block list + order when no live blocks are supplied. */
const DEFAULT_BLOCKS: GuidelineBlock[] = [
  "About the company",
  "About the role",
  "Responsibilities",
  "Minimum requirements",
  "Preferred qualifications",
  "Legal, data privacy and compliance",
].map((label) => ({ id: label, label, on: true }));

const OFF_NOTE = "This block is currently turned off.";
const NO_INSTRUCTION = "No instruction has been given.";

const THINK_MS = 1200; // logo runs briefly before the first section resolves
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
   *  (thinking → typewriter); every other section is already visible (static). */
  animateLabel?: string | null;
  /** Write out EVERY active section sequentially on open (thinking → each
   *  section typewrites in turn) — the "generating from your document" open. */
  animateAll?: boolean;
  /** The company-guidelines document has been uploaded: active sections without
   *  their own typed guidelines show guidance extracted from the document
   *  instead of the "No instruction has been given." note. */
  documentContent?: boolean;
  /** Live Job Post Blocks — the preview is built from them (same set, order,
   *  on/off, renamed titles). `id` is the block's stable identity so renamed
   *  known blocks keep their document guidance. */
  blocks?: GuidelineBlock[];
}

/**
 * "Preview of your company guidelines" popup (Figma Agent 2.0 477:10555).
 * Built 1:1 from the live Job Post Blocks: each active section shows the user's
 * own guidelines, or — once the company-guidelines document is uploaded
 * (`documentContent`) — guidance extracted from the document; otherwise a
 * "no instruction" note. Off blocks show a "turned off" note. Two animations:
 * `animateLabel` writes out just the newly-added section; `animateAll` writes
 * out every active section in order (the post-upload generate).
 * Composes the design-system Modal + PreviewHeader + GeneratedSection + ChatInput.
 */
export function CompanyGuidelinesModal({
  open,
  onClose,
  onApprove,
  animateLabel,
  animateAll,
  documentContent,
  blocks,
}: CompanyGuidelinesModalProps) {
  const endRef = useRef<HTMLDivElement>(null);

  // Build the preview sections FROM the live Job Post Blocks. Precedence per
  // active block: the user's typed guidelines → document guidance (doc mode)
  // → no content (muted note).
  const sections = useMemo(() => {
    const source = blocks && blocks.length ? blocks : DEFAULT_BLOCKS;
    return source.map((b) => {
      const meta = SECTION_META[norm(b.label)];
      const title = meta?.title ?? (b.label.trim() || "New section");
      const own = b.guidelines?.trim() ?? "";
      const fromDoc = documentContent ? (DOC_GUIDELINES[norm(b.id ?? b.label)] ?? DOC_GENERIC) : "";
      return {
        title,
        content: own || fromDoc,
        generatingLabel: meta?.generatingLabel ?? `Generating rules for ${title.toLowerCase()}…`,
        enabled: b.on,
      };
    });
  }, [blocks, documentContent]);

  // Which sections write out on this open (positions into `sections`):
  // animateAll → every active section with content; animateLabel → just the
  // newly-added one; otherwise none (everything static).
  const targets = useMemo(() => {
    if (animateAll) {
      return sections.flatMap((s, i) => (s.enabled && s.content ? [i] : []));
    }
    if (animateLabel) {
      const i = sections.findIndex((s) => s.enabled && norm(s.title) === norm(animateLabel));
      return i === -1 ? [] : [i];
    }
    return [];
  }, [sections, animateAll, animateLabel]);

  // One shared machine: a single thinking pass, then the target sections
  // typewrite back-to-back (step = position within `targets`).
  const [phase, setPhase] = useState<"thinking" | "writing" | "done">("done");
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!open || targets.length === 0) {
      setPhase("done");
      return;
    }
    setPhase("thinking");
    setStep(0);
    const timers: number[] = [];
    let at = THINK_MS;
    timers.push(window.setTimeout(() => setPhase("writing"), THINK_MS));
    targets.forEach((secIdx, pos) => {
      const sec = sections[secIdx];
      const words = wordCount(sec.title) + wordCount(sec.content);
      at += words * WORD_MS + REVEAL_TAIL_MS;
      timers.push(
        window.setTimeout(() => {
          if (pos + 1 < targets.length) setStep(pos + 1);
          else setPhase("done");
        }, at),
      );
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [open, targets, sections]);

  // Single-add case: keep the new section (at the bottom) in view while it writes.
  useEffect(() => {
    if (open && animateLabel && targets.length > 0 && phase !== "done") {
      endRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [open, animateLabel, targets, phase]);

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
          const pos = targets.indexOf(i);
          // Queued or still thinking: logo + generating label.
          if (pos !== -1 && (phase === "thinking" || (phase === "writing" && pos > step))) {
            return (
              <GeneratedSection
                key={i}
                className={styles.fadeIn}
                state="generating"
                generatingLabel={sec.generatingLabel}
              />
            );
          }
          // This section's turn: title + content typewrite out.
          if (pos !== -1 && phase === "writing" && pos === step) {
            return (
              <GeneratedSection key={i} title={<RevealWords text={sec.title} start={0} />}>
                <RevealWords text={sec.content} start={wordCount(sec.title)} />
              </GeneratedSection>
            );
          }
          // Static: already written, or never animated.
          return (
            <GeneratedSection key={i} title={sec.title}>
              {sec.content ? sec.content : <span className={styles.mutedNote}>{NO_INSTRUCTION}</span>}
            </GeneratedSection>
          );
        })}
        <div ref={endRef} aria-hidden />
      </div>
    </Modal>
  );
}
