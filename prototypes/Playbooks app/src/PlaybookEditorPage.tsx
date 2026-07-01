import { useEffect, useRef, useState } from "react";
import {
  Sidebar,
  SidebarItem,
  Initials,
  TooltipTrigger,
  PreviewHeader,
  AgentBlock,
  ChatInput,
  SearchBar,
  OptionList,
  Dropdown,
  Button,
  JobDescriptionWindow,
  PopupMessage,
  LogoLoop,
  type IconName,
  type ChatAttachment,
} from "@design-system";
import type { Playbook } from "./playbooks.data";
import { DraggableToggleList } from "./DraggableToggleList";
import { CompanyGuidelinesModal } from "./CompanyGuidelinesModal";
import { Confetti } from "./Confetti";
import { JobDescriptionDoc } from "./JobDescriptionDoc";
import styles from "./PlaybookEditorPage.module.css";

// Preview generation sequence: empty → (dissolve) → loading 4s → (dissolve) → ready.
type PreviewPhase = "empty" | "loading" | "ready";
const FADE_MS = 320;
const LOADING_MS = 4000;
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

// Job Post Blocks — which sections the agent writes (Figma 411:3909).
const JOB_POST_BLOCKS: { label: string; on: boolean }[] = [
  { label: "About the company", on: true },
  { label: "About the role", on: true },
  { label: "Responsibilities", on: true },
  { label: "Minimum requirements", on: true },
  { label: "Preferred qualifications", on: false },
  { label: "Legal, data privacy and compliance", on: true },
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

const MAKE_IT_YOURS_PLACEHOLDER =
  "Add company guidelines to ensure every job post meets your company's standards…";

// Model & Data Choice — the open-state body (Figma 494:740).
const MODEL_SECTIONS = [
  {
    title: "Data is processed within SocialTalent's infrastructure",
    options: [
      { value: "st-openai", label: "SocialTalent Models powered by OpenAI", icon: "openai" as IconName },
      { value: "st-anthropic-1", label: "SocialTalent Models powered by Anthropic", icon: "anthropic" as IconName },
      { value: "st-anthropic-2", label: "SocialTalent Models powered by Anthropic", icon: "anthropic" as IconName },
      { value: "st-anthropic-3", label: "SocialTalent Models powered by Anthropic", icon: "anthropic" as IconName },
    ],
  },
  {
    title: "Your data stays in your environment and is processed there",
    options: [
      { value: "connect-openai", label: "Connect my OpenAI", icon: "openai" as IconName },
      { value: "connect-anthropic", label: "Connect my Anthropic", icon: "anthropic" as IconName },
    ],
  },
];

export interface PlaybookEditorPageProps {
  playbook: Playbook;
  onBack: () => void;
}

export function PlaybookEditorPage({ onBack }: PlaybookEditorPageProps) {
  const [activeNav, setActiveNav] = useState("editor");
  const [role, setRole] = useState<string | undefined>(undefined);
  const [phase, setPhase] = useState<PreviewPhase>("empty");
  const [visible, setVisible] = useState(true);
  const timers = useRef<number[]>([]);

  // "Make It Yours" file upload — clicking Add (+) drops a document card that
  // animates through the loading state, then settles to ready (Figma 503:2385).
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const uploadTimer = useRef<number | null>(null);

  // Live Job Post Blocks (mirrored from DraggableToggleList) so the guidelines
  // preview reflects which blocks are on/off.
  const [jobBlocks, setJobBlocks] = useState(() =>
    JOB_POST_BLOCKS.map((b) => ({ ...b, id: b.label })),
  );

  // Sending from "Make It Yours" opens the company-guidelines preview popup;
  // approving it flips the block to the saved state (Figma 503:2475).
  const [guidelinesOpen, setGuidelinesOpen] = useState(false);
  const [guidelinesSaved, setGuidelinesSaved] = useState(false);
  // Label of the section to "write out" on open — set when a new field is added
  // so only that section animates; null shows everything statically.
  const [guidelinesAnimateLabel, setGuidelinesAnimateLabel] = useState<string | null>(null);

  // Clicking Deploy plays a soft "deploying" overlay (logo animation) to
  // simulate work, then shows the success toast (auto-dismisses after 5s; the
  // X closes it sooner).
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
    // One upload at a time — ignore while a card is already present.
    if (attachments.length > 0) return;
    clearUpload();
    setAttachments([
      { id: FILE_ID, fileName: "Company guidelines.docx", fileType: "Document", state: "loading", progress: 0 },
    ]);
    let progress = 0;
    uploadTimer.current = window.setInterval(() => {
      progress = Math.min(100, progress + 12);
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

  // Dissolve out, show the thinking state 4s, then dissolve to the generated output.
  const runGeneration = () => {
    clearTimers();
    setVisible(false); // dissolve out current
    timers.current.push(
      window.setTimeout(() => {
        setPhase("loading");
        setVisible(true);
      }, FADE_MS),
    );
    timers.current.push(
      window.setTimeout(() => setVisible(false), FADE_MS + LOADING_MS),
    );
    timers.current.push(
      window.setTimeout(() => {
        setPhase("ready");
        setVisible(true);
      }, FADE_MS + LOADING_MS + FADE_MS),
    );
  };

  const onSelectRole = (value: string) => {
    setRole(value);
    runGeneration();
  };

  // Approving the guidelines saves the customisation and re-loads the same
  // job description in the preview pane.
  const onApproveGuidelines = () => {
    setGuidelinesOpen(false);
    setGuidelinesSaved(true);
    if (!role) setRole(ROLE_OPTIONS[0].value);
    runGeneration();
  };

  // "Remove guides" returns Make It Yours to its empty start state and
  // re-loads the job description (now without the custom guidelines).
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
            title="Job Post Playbook"
            status={{ label: "Saved", tone: "success" }}
          />
        </div>

        <div className={styles.section}>
          <AgentBlock
            title="Model & Data Choice"
            info="Run the Playbook with a SocialTalent model, or connect your own to keep your data within your environment."
          >
            <SearchBar placeholder="Search for models" fullWidth />
            <OptionList aria-label="Model & data choice" sections={MODEL_SECTIONS} defaultValue="st-openai" />
          </AgentBlock>
        </div>

        <div className={styles.section}>
          <AgentBlock
            title="Job Post Blocks"
            info="Pick the blocks the Playbook should generate and reorder them as needed. Everything else stays unchanged in your ATS."
            defaultOpen
          >
            <DraggableToggleList
              className={styles.toggleList}
              initial={jobBlocks}
              onItemsChange={setJobBlocks}
              onOpenPreview={(label) => {
                setGuidelinesAnimateLabel(label);
                setGuidelinesOpen(true);
              }}
            />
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
          control={
            <Dropdown
              size="md"
              width={220}
              label="Select role"
              aria-label="Select role"
              options={ROLE_OPTIONS}
              value={role ? [role] : []}
              onChange={(v) => onSelectRole(v[0])}
            />
          }
          meta="Updated 15 min ago"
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
                subtitle={
                  phase === "ready" ? "London or Dublin HQ · Professional Services · Full time" : undefined
                }
              >
                {phase === "ready" && <JobDescriptionDoc />}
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
        blocks={jobBlocks}
      />

      {deploying && (
        <div className={styles.deployOverlay} role="status" aria-label="Deploying your Playbook">
          <LogoLoop size="3xl" aria-label="Deploying" />
        </div>
      )}

      {deployedOpen && <Confetti />}

      {deployedOpen && (
        <div className={styles.toast} role="region" aria-label="Notifications">
          <PopupMessage className={styles.toastCard} onClose={() => setDeployedOpen(false)}>
            Your Job Post Playbook is now live. New job requisitions will
            automatically generate market-ready posts.
          </PopupMessage>
        </div>
      )}
    </div>
  );
}
