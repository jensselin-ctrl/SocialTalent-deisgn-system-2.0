import { useEffect, useRef, useState } from "react";
import {
  Sidebar,
  SidebarItem,
  Initials,
  TooltipTrigger,
  PreviewHeader,
  AgentBlock,
  ToggleOptionChat,
  ChatInput,
  SearchBar,
  OptionList,
  Dropdown,
  Button,
  JobDescriptionWindow,
  type IconName,
} from "@design-system";
import type { Playbook } from "./playbooks.data";
import { JobDescriptionDoc } from "./JobDescriptionDoc";
import styles from "./PlaybookEditorPage.module.css";

// Preview generation sequence: empty → (dissolve) → loading 4s → (dissolve) → ready.
type PreviewPhase = "empty" | "loading" | "ready";
const FADE_MS = 320;
const LOADING_MS = 4000;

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

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => () => clearTimers(), []);

  const roleLabel = role ? ROLE_OPTIONS.find((r) => r.value === role)?.label : undefined;

  // Dissolve to the thinking state, hold 4s, then dissolve to the generated output.
  const onSelectRole = (value: string) => {
    setRole(value);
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
            info="Choose which model processes your data, and where."
          >
            <SearchBar placeholder="Search for models" />
            <OptionList aria-label="Model & data choice" sections={MODEL_SECTIONS} defaultValue="st-openai" />
          </AgentBlock>
        </div>

        <div className={styles.section}>
          <AgentBlock title="Job Post Blocks" info="Pick which sections the agent writes." defaultOpen>
            <div className={styles.toggleList}>
              {JOB_POST_BLOCKS.map((b) => (
                <ToggleOptionChat key={b.label} label={b.label} defaultChecked={b.on} />
              ))}
            </div>
          </AgentBlock>
        </div>

        <div className={styles.sectionLast}>
          <AgentBlock
            title="Make It Yours"
            info="Add your own instructions and reference material."
            defaultOpen
          >
            <ChatInput hideRecord placeholder={MAKE_IT_YOURS_PLACEHOLDER} tooltips={{ add: "Add files" }} />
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
            <Button variant="primary" size="md" startIcon="deploy">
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
    </div>
  );
}
