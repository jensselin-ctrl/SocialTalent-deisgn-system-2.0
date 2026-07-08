import { useCallback, useEffect, useRef, useState } from "react";
import {
  Sidebar,
  SidebarItem,
  Initials,
  TooltipTrigger,
  PreviewHeader,
  AgentBlock,
  ChatInput,
  Dropdown,
  Button,
  JobDescriptionWindow,
  SegmentedToggle,
  ToggleOptionChat,
  PopupMessage,
  LogoLoop,
  type IconName,
  type ChatAttachment,
  type DropdownOption,
  type ScoringRubricItem,
} from "@design-system";
import type { Playbook } from "./playbooks.data";
import { DraggableToggleList, type ToggleBlock } from "./DraggableToggleList";
import { CompanyGuidelinesModal } from "./CompanyGuidelinesModal";
import { Confetti } from "./Confetti";
import { InterviewPlanDoc } from "./InterviewPlanDoc";
import styles from "./PlaybookEditorPage.module.css";

// Preview generation sequence: empty → (dissolve) → loading 4s → (dissolve) → ready.
type PreviewPhase = "empty" | "loading" | "ready";
const FADE_MS = 320;
const LOADING_MS = 4000;
// Panel tweaks (toggle/reorder/rename/rubric/rounds) regenerate with a shorter pass.
const BLOCKS_LOADING_MS = 1500;
// Deploy simulates work: a soft logo-animation overlay before the success toast.
const DEPLOY_MS = 2200;

const USER_NAME = "Gavin Fogarty";

const NAV: { id: string; icon: IconName; label: string }[] = [
  { id: "home", icon: "home", label: "Home" },
  { id: "editor", icon: "edit-pencil", label: "Playbook editor" },
  { id: "campaigns", icon: "email", label: "Campaigns" },
  { id: "data", icon: "data-sources", label: "Data sources" },
  { id: "apps", icon: "grid", label: "Integrations" },
];

// Interview types — which rounds the agent prepares kits for (Figma 547:5224).
const INTERVIEW_TYPES: { label: string; on: boolean }[] = [
  { label: "Screening round", on: true },
  { label: "Technical interview", on: true },
  { label: "Behavioural interview", on: true },
  { label: "Leadership interview", on: true },
  { label: "Culture Add interview", on: false },
  { label: "Roleplay / Presentation interview", on: true },
  { label: "Case interview", on: true },
];

const ROLE_OPTIONS = [
  { value: "engagement-manager", label: "Engagement Manager" },
  { value: "product-owner", label: "Product Owner" },
  { value: "ux-designer", label: "UX Designer" },
  { value: "software-engineer", label: "Software Engineer" },
  { value: "qa-analyst", label: "Quality Assurance Analyst" },
  { value: "marketing-specialist", label: "Marketing Specialist" },
  { value: "data-scientist", label: "Data Scientist" },
  { value: "customer-success-manager", label: "Customer Success Manager" },
];

// "Change rounds" (DS action dropdown, Figma 624:1663) picks how many rounds
// the kit covers; the preview's rounds toggle shows the first N of these.
// The first three match the Figma frame's toggle exactly.
const ROUND_NAMES = [
  "Screening round",
  "Behavioural interview",
  "Leadership interview",
  "Technical interview",
  "Case interview",
  "Final round",
];
const ROUNDS_OPTIONS: DropdownOption[] = ROUND_NAMES.map((_, i) => ({
  value: String(i + 1),
  label: `${i + 1} round${i > 0 ? "s" : ""}`,
}));

// Scoring rubric editor (DS AgentBlock "Scoring rubric" composition, Figma
// 632:4272): selector 2–10, default 5, editable score labels.
const RUBRIC_SCORES: DropdownOption[] = Array.from({ length: 9 }, (_, i) => ({
  value: String(i + 2),
  label: String(i + 2),
}));
// Quality-scale names per rubric size — picking a new count re-seeds every
// row: 0 is always "Non existing", the top score always "Excellent", and the
// steps between stretch to fill the chosen scale. Count 5 is the canonical
// DS/Figma set.
const RUBRIC_SCALE: Record<number, string[]> = {
  2: ["Non existing", "Fair", "Excellent"],
  3: ["Non existing", "Poor", "Good", "Excellent"],
  4: ["Non existing", "Poor", "Fair", "Good", "Excellent"],
  5: ["Non existing", "Poor", "Fair", "Good", "Great", "Excellent"],
  6: ["Non existing", "Poor", "Weak", "Fair", "Good", "Great", "Excellent"],
  7: ["Non existing", "Poor", "Weak", "Fair", "Average", "Good", "Great", "Excellent"],
  8: ["Non existing", "Poor", "Weak", "Fair", "Average", "Good", "Very good", "Great", "Excellent"],
  9: ["Non existing", "Poor", "Weak", "Fair", "Average", "Good", "Very good", "Great", "Outstanding", "Excellent"],
  10: ["Non existing", "Poor", "Weak", "Below average", "Fair", "Average", "Good", "Very good", "Great", "Outstanding", "Excellent"],
};
/** Row labels ("<score> <name>") for a given scale size. */
const scaleLabels = (count: number): Record<number, string> =>
  Object.fromEntries(
    (RUBRIC_SCALE[count] ?? RUBRIC_SCALE[5]).map((name, i) => [i, `${i} ${name}`]),
  );

// Legend descriptions, keyed by score NAME (the canonical set carries the
// Figma 547:5224 preview copy — 0's line grammar-fixed "don’t" → "doesn’t"
// per the designer; the stretched names get matching telegraphic lines) so
// they follow their level when the scale stretches.
const RUBRIC_DESCRIPTIONS: Record<string, string> = {
  "Non existing": "Candidate doesn’t have this criteria.",
  Poor: "No relevant example.",
  Weak: "Partial example, no metrics.",
  "Below average": "Some relevance, weak evidence.",
  Fair: "Clear story + one metric.",
  Average: "Relevant example, limited depth.",
  Good: "Clear story + two metrics.",
  "Very good": "Strong story + solid metrics.",
  Great: "Detailed challenges + multiple metrics.",
  Outstanding: "Led outcomes with broad impact.",
  Excellent: "End-to-end ownership with quantified impact.",
};

/** Preview legend items derived from the live Scoring rubric panel — score
 *  names come from the (possibly renamed) row labels, minus the leading
 *  number. A renamed row keeps its LEVEL's description (looked up via the
 *  scale name at that position). Last two columns of a full 6-per-row width
 *  out at 100px (Figma). */
const legendItems = (count: number, labels: Record<number, string>): ScoringRubricItem[] =>
  Array.from({ length: count + 1 }, (_, i) => {
    const name = (labels[i] ?? String(i)).replace(/^\d+\s*/, "");
    const scaleName = (RUBRIC_SCALE[count] ?? RUBRIC_SCALE[5])[i];
    // Width follows the COLUMN the item occupies, not its score — the legend
    // renders 6 per row with overflow rows starting one column in
    // (`overflowAlign={1}`), so scores 6+ sit at column `i - 5`. Columns 4–5
    // are 100px, the rest 88 (Figma) — keeps e.g. 10 aligned under 5.
    const col = i <= 5 ? i : i - 5;
    return {
      score: i,
      label: name,
      description: RUBRIC_DESCRIPTIONS[name] ?? RUBRIC_DESCRIPTIONS[scaleName],
      width: col >= 4 ? 100 : 88,
    };
  });

const MAKE_IT_YOURS_PLACEHOLDER =
  "Add company interview guidelines to ensure every interview kit meets your company's standards…";

export interface InterviewKitEditorPageProps {
  playbook: Playbook;
  onBack: () => void;
}

/**
 * The Interview Kit Playbook editor (Figma Agent 2.0 `547:5224` "Desktop - 35")
 * — opened from the "Interview kit generator" card. Same shell as the Job Post
 * editor: sidebar rail + 445px config panel + subtle preview pane. The panel
 * holds Interview types (drag-to-reorder toggle rows), Scoring rubric
 * (collapsed; selector + editable score rows) and Make It Yours; the preview
 * header adds a "Change rounds" action dropdown next to "Select role", and the
 * preview renders the JobDescriptionWindow "Interview plan" variant (rounds
 * toggle in the toolbar slot, 672px column, prose + rubric legends).
 */
export function InterviewKitEditorPage({ onBack }: InterviewKitEditorPageProps) {
  const [activeNav, setActiveNav] = useState("editor");
  const [role, setRole] = useState<string | undefined>(undefined);
  const [phase, setPhase] = useState<PreviewPhase>("empty");
  const [visible, setVisible] = useState(true);
  const timers = useRef<number[]>([]);

  // "Make It Yours" file upload — same fake upload as the Job Post editor.
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const uploadTimer = useRef<number | null>(null);

  // Live Interview types rows (mirrored from DraggableToggleList) — the
  // guidelines preview popup reflects this list (order, on/off, renames).
  const [kitBlocks, setKitBlocks] = useState<ToggleBlock[]>(() =>
    INTERVIEW_TYPES.map((b) => ({ ...b, id: b.label })),
  );
  const kitBlocksRef = useRef(kitBlocks);

  // Scoring rubric panel state — drives the preview's rubric legends.
  const [rubricCount, setRubricCount] = useState(5);
  const [rubricLabels, setRubricLabels] = useState<Record<number, string>>(() =>
    scaleLabels(5),
  );
  const rubricRef = useRef<ScoringRubricItem[]>(legendItems(5, rubricLabels));
  rubricRef.current = legendItems(rubricCount, rubricLabels);
  // Legend snapshot the CURRENT plan was generated from — frozen when a
  // generation completes so live panel edits never mutate the visible doc.
  const [docRubric, setDocRubric] = useState<ScoringRubricItem[]>(rubricRef.current);

  // Rounds — "Change rounds" picks the count; the toolbar toggle selects one.
  const [roundCount, setRoundCount] = useState(3);
  const [activeRound, setActiveRound] = useState(ROUND_NAMES[0]);
  const rounds = ROUND_NAMES.slice(0, roundCount);

  // Guidelines preview popup (same flow as the Job Post editor).
  const [guidelinesOpen, setGuidelinesOpen] = useState(false);
  const [guidelinesSaved, setGuidelinesSaved] = useState(false);
  const [guidelinesAnimateLabel, setGuidelinesAnimateLabel] = useState<string | null>(null);
  const [guidelinesAnimateAll, setGuidelinesAnimateAll] = useState(false);
  const hasGuidelinesDoc = attachments.length > 0;

  // Deploy overlay → success toast.
  const [deploying, setDeploying] = useState(false);
  const [deployedOpen, setDeployedOpen] = useState(false);
  const deployTimer = useRef<number | null>(null);
  const clearDeploy = () => {
    if (deployTimer.current !== null) {
      window.clearTimeout(deployTimer.current);
      deployTimer.current = null;
    }
  };
  useEffect(() => {
    if (!deployedOpen) return;
    const t = window.setTimeout(() => setDeployedOpen(false), 5000);
    return () => window.clearTimeout(t);
  }, [deployedOpen]);

  const onDeploy = () => {
    if (deploying) return;
    clearDeploy();
    setDeployedOpen(false);
    setDeploying(true);
    deployTimer.current = window.setTimeout(() => {
      setDeploying(false);
      setDeployedOpen(true);
    }, DEPLOY_MS);
  };

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const clearUpload = () => {
    if (uploadTimer.current !== null) {
      window.clearInterval(uploadTimer.current);
      uploadTimer.current = null;
    }
  };
  useEffect(() => () => { clearTimers(); clearUpload(); clearDeploy(); }, []);

  const FILE_ID = "company-guidelines";
  const onAddFile = () => {
    if (attachments.length > 0) return;
    clearUpload();
    setAttachments([
      { id: FILE_ID, fileName: "Company guidelines.docx", fileType: "Document", state: "loading", progress: 0 },
    ]);
    // Time-based progress — survives background-tab interval throttling.
    const started = Date.now();
    const UPLOAD_MS = 2000;
    uploadTimer.current = window.setInterval(() => {
      const progress = Math.min(100, Math.round(((Date.now() - started) / UPLOAD_MS) * 100));
      if (progress >= 100) {
        clearUpload();
        setAttachments((prev) =>
          prev.map((a) => (a.id === FILE_ID ? { ...a, state: "ready", progress: 100 } : a)),
        );
      } else {
        setAttachments((prev) =>
          prev.map((a) => (a.id === FILE_ID ? { ...a, progress } : a)),
        );
      }
    }, 250);
  };
  const onRemoveAttachment = (id: ChatAttachment["id"]) => {
    if (id === FILE_ID) clearUpload();
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const roleLabel = role ? ROLE_OPTIONS.find((r) => r.value === role)?.label : undefined;

  // Dissolve out, show the thinking state, then dissolve to the generated plan.
  const runGeneration = useCallback((loadingMs: number = LOADING_MS) => {
    clearTimers();
    setVisible(false);
    timers.current.push(
      window.setTimeout(() => {
        setPhase("loading");
        setVisible(true);
      }, FADE_MS),
    );
    timers.current.push(
      window.setTimeout(() => setVisible(false), FADE_MS + loadingMs),
    );
    timers.current.push(
      window.setTimeout(() => {
        setDocRubric(rubricRef.current);
        setPhase("ready");
        setVisible(true);
      }, FADE_MS + loadingMs + FADE_MS),
    );
  }, []);

  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  // Regenerate (short pass) when a panel edit lands while a plan is showing.
  const regenerateIfShowing = useCallback(() => {
    if (phaseRef.current !== "empty") runGeneration(BLOCKS_LOADING_MS);
  }, [runGeneration]);

  const onBlocksChange = useCallback(
    (items: ToggleBlock[]) => {
      const prev = kitBlocksRef.current;
      const changed =
        prev.length !== items.length ||
        prev.some(
          (b, i) =>
            b.id !== items[i].id ||
            b.on !== items[i].on ||
            b.label !== items[i].label ||
            b.guidelines !== items[i].guidelines,
        );
      kitBlocksRef.current = items;
      setKitBlocks(items);
      if (changed) regenerateIfShowing();
    },
    [regenerateIfShowing],
  );

  const onSelectRole = (value: string) => {
    setRole(value);
    runGeneration();
  };

  const onChangeRounds = (value: string) => {
    const n = Number(value);
    setRoundCount(n);
    // Keep the selected round valid when the list shrinks.
    if (ROUND_NAMES.indexOf(activeRound) >= n) setActiveRound(ROUND_NAMES[0]);
    regenerateIfShowing();
  };

  const onRubricCount = (value: string) => {
    const n = Number(value);
    setRubricCount(n);
    // Re-seed every row for the new size — the scale always runs
    // Non existing → … → Excellent, so any manual renames are replaced.
    setRubricLabels(scaleLabels(n));
    regenerateIfShowing();
  };
  const onRubricLabel = (i: number, next: string) => {
    setRubricLabels((prev) => ({ ...prev, [i]: next }));
    regenerateIfShowing();
  };

  const onApproveGuidelines = () => {
    setGuidelinesOpen(false);
    setGuidelinesSaved(true);
    if (!role) setRole(ROLE_OPTIONS[0].value);
    runGeneration();
  };

  const onRemoveGuidelines = () => {
    setGuidelinesSaved(false);
    clearUpload();
    setAttachments([]);
    runGeneration();
  };

  const onNav = (id: string) => {
    setActiveNav(id);
    if (id === "home") onBack();
  };

  return (
    <div className={styles.shell}>
      <Sidebar
        footer={
          <>
            <SidebarItem icon="ai-powered" label="Agents" onClick={() => {}} />
            <SidebarItem icon="admin" label="Settings" onClick={() => {}} />
            <TooltipTrigger content={USER_NAME} placement="right" size="sm">
              <Initials name={USER_NAME} aria-label={USER_NAME} tabIndex={0} role="button" />
            </TooltipTrigger>
          </>
        }
      >
        {NAV.map((n) => (
          <SidebarItem
            key={n.id}
            icon={n.icon}
            label={n.label}
            selected={activeNav === n.id}
            onClick={() => onNav(n.id)}
          />
        ))}
      </Sidebar>

      {/* Left: config panel */}
      <aside className={styles.configPanel} aria-label="Playbook configuration">
        <div className={styles.section}>
          <PreviewHeader
            icon={null}
            title="Interview kit Playbook"
            status={{ label: "Saved", tone: "success" }}
          />
        </div>

        <div className={styles.section}>
          <AgentBlock
            title="Interview types"
            info="Pick the interview types this Playbook should prepare kits for and reorder them as needed."
            defaultOpen
          >
            <DraggableToggleList
              className={styles.toggleList}
              initial={kitBlocks}
              onItemsChange={onBlocksChange}
              onOpenPreview={(label) => {
                setGuidelinesAnimateLabel(label);
                setGuidelinesAnimateAll(false);
                setGuidelinesOpen(true);
              }}
            />
          </AgentBlock>
        </div>

        <div className={styles.section}>
          <AgentBlock
            title="Scoring rubric"
            info="Define the scoring scale the agent uses."
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
              }}
            >
              <span
                style={{
                  font: "var(--font-label-default-weight) var(--font-label-default-size)/var(--font-label-default-lh) var(--font-sans)",
                  color: "var(--color-text-primary)",
                }}
              >
                Select number of scoring options
              </span>
              <Dropdown
                hug
                label="Number of scoring options"
                options={RUBRIC_SCORES}
                value={[String(rubricCount)]}
                onChange={(next) => onRubricCount(next[0])}
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {Array.from({ length: rubricCount + 1 }, (_, i) => (
                <ToggleOptionChat
                  key={i}
                  hideDragHandle
                  hideToggle
                  editable
                  label={rubricLabels[i] ?? String(i)}
                  onLabelChange={(next) => onRubricLabel(i, next)}
                />
              ))}
            </div>
          </AgentBlock>
        </div>

        <div className={styles.sectionLast}>
          <AgentBlock
            title="Make It Yours"
            info="Tune the AI Playbook to your company. Your rules, our method."
            defaultOpen
            footer={
              guidelinesSaved ? (
                <>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      font: "var(--font-body-xs-size)/var(--font-body-xs-lh) var(--font-sans)",
                      color: "var(--color-text-primary)",
                    }}
                  >
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 9999,
                        backgroundColor: "var(--color-button-primary-bg)",
                      }}
                      aria-hidden
                    />
                    Customisation saved
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <TooltipTrigger content="Edit" placement="top" size="sm">
                      <Button
                        variant="ghost"
                        size="md"
                        iconOnly="ai-edit"
                        aria-label="Edit customisation"
                        onClick={() => {
                          setGuidelinesAnimateLabel(null);
                          setGuidelinesAnimateAll(false);
                          setGuidelinesOpen(true);
                        }}
                      />
                    </TooltipTrigger>
                    <TooltipTrigger content="Remove guides" placement="top" size="sm">
                      <Button
                        variant="ghost"
                        size="md"
                        iconOnly="erase"
                        aria-label="Remove guides"
                        onClick={onRemoveGuidelines}
                      />
                    </TooltipTrigger>
                  </span>
                </>
              ) : undefined
            }
          >
            {guidelinesSaved ? undefined : (
              <ChatInput
                hideRecord
                placeholder={MAKE_IT_YOURS_PLACEHOLDER}
                tooltips={{ add: "Add files" }}
                attachments={attachments}
                onAdd={onAddFile}
                onRemoveAttachment={onRemoveAttachment}
                onSend={() => {
                  setGuidelinesAnimateLabel(null);
                  setGuidelinesAnimateAll(hasGuidelinesDoc);
                  setGuidelinesOpen(true);
                }}
              />
            )}
          </AgentBlock>
        </div>
      </aside>

      {/* Right: preview */}
      <main className={styles.previewPanel}>
        <PreviewHeader
          style={{ backgroundColor: "transparent" }}
          title="Preview of your output"
          subtitle="Updated 15 min ago"
          control={
            <>
              <Dropdown
                width={194}
                label="Select role"
                aria-label="Select role"
                options={ROLE_OPTIONS}
                value={role ? [role] : []}
                onChange={(v) => onSelectRole(v[0])}
              />
              <Dropdown
                width={194}
                staticLabel
                label="Change rounds"
                aria-label="Change rounds"
                options={ROUNDS_OPTIONS}
                value={[String(roundCount)]}
                onChange={(v) => onChangeRounds(v[0])}
              />
            </>
          }
          action={
            <Button variant="primary" size="md" startIcon="deploy" onClick={onDeploy}>
              Deploy
            </Button>
          }
        />
        <div className={styles.previewBody}>
          {/* Persistent white surface — only the content inside dissolves. */}
          <div className={styles.cardSurface}>
            <div className={styles.dissolve} style={{ opacity: visible ? 1 : 0 }}>
              <JobDescriptionWindow
                state={phase === "loading" ? "thinking" : phase}
                emptyLabel="Please select role to see preview"
                title={phase === "ready" ? roleLabel : undefined}
                contentWidth={672}
                toolbar={
                  phase === "ready" ? (
                    <SegmentedToggle
                      aria-label="Interview round"
                      segmentWidth={null}
                      value={activeRound}
                      onChange={setActiveRound}
                      options={rounds.map((r) => ({ value: r, label: r }))}
                    />
                  ) : undefined
                }
              >
                {phase === "ready" && <InterviewPlanDoc rubric={docRubric} />}
              </JobDescriptionWindow>
            </div>
          </div>
        </div>
      </main>

      <CompanyGuidelinesModal
        open={guidelinesOpen}
        onClose={() => setGuidelinesOpen(false)}
        onApprove={onApproveGuidelines}
        animateLabel={guidelinesAnimateLabel}
        animateAll={guidelinesAnimateAll}
        documentContent={hasGuidelinesDoc}
        blocks={kitBlocks}
      />

      {deploying && (
        <div className={styles.deployOverlay} role="status" aria-label="Deploying your Playbook">
          <LogoLoop size="lg" aria-label="Deploying" />
        </div>
      )}

      {deployedOpen && <Confetti />}

      {deployedOpen && (
        <div className={styles.toast} role="region" aria-label="Notifications">
          <PopupMessage className={styles.toastCard} onClose={() => setDeployedOpen(false)}>
            Your Interview kit Playbook is now live. New job requisitions will
            automatically generate structured interview kits.
          </PopupMessage>
        </div>
      )}
    </div>
  );
}
