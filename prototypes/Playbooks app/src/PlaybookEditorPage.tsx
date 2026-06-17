import { useState } from "react";
import {
  Sidebar,
  SidebarItem,
  Initials,
  TooltipTrigger,
  PreviewHeader,
  AgentBlock,
  ToggleOptionChat,
  ChatInput,
  Dropdown,
  Button,
  JobDescriptionWindow,
  type IconName,
} from "@design-system";
import type { Playbook } from "./playbooks.data";
import styles from "./PlaybookEditorPage.module.css";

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
  { value: "senior-engineer", label: "Senior Software Engineer" },
  { value: "product-manager", label: "Product Manager" },
  { value: "product-designer", label: "Product Designer" },
];

const MAKE_IT_YOURS_PLACEHOLDER =
  "Add company guidelines to ensure every job post meets your company's standards…";

export interface PlaybookEditorPageProps {
  playbook: Playbook;
  onBack: () => void;
}

export function PlaybookEditorPage({ onBack }: PlaybookEditorPageProps) {
  const [activeNav, setActiveNav] = useState("editor");
  const [role, setRole] = useState<string | undefined>(undefined);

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
          />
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
          title="Preview of your output"
          control={
            <Dropdown
              size="md"
              width={220}
              label="Select role"
              aria-label="Select role"
              options={ROLE_OPTIONS}
              value={role ? [role] : []}
              onChange={(v) => setRole(v[0])}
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
          <JobDescriptionWindow
            state={role ? "ready" : "empty"}
            emptyLabel="Please select role to see preview"
            title={role ? ROLE_OPTIONS.find((r) => r.value === role)?.label : undefined}
          >
            {role && (
              <>
                <h3>About the role</h3>
                <p>
                  Select a different role from the dropdown to regenerate the preview. This is a
                  prototype — the generated content is illustrative.
                </p>
              </>
            )}
          </JobDescriptionWindow>
        </div>
      </main>
    </div>
  );
}
