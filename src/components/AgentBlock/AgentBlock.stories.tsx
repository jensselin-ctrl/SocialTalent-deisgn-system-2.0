import type { Meta, StoryObj } from "@storybook/react-vite";
import { AgentBlock } from "./AgentBlock";
import { ToggleOptionChat } from "../ToggleOptionChat";
import { SearchBar } from "../SearchBar";
import { OptionList, type OptionListSection } from "../OptionList";
import { ChatInput } from "../ChatInput";
import { Button } from "../Button";
import { TooltipTrigger } from "../Tooltip";

const meta: Meta<typeof AgentBlock> = {
  title: "Components/AgentBlock",
  component: AgentBlock,
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof AgentBlock>;

/** Figma cards are 445px wide. */
const Frame = ({ children }: { children: React.ReactNode }) => (
  <main style={{ width: 445 }}>
    <h1 style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
      AgentBlock
    </h1>
    {children}
  </main>
);

const JOB_POST_BLOCKS = [
  { label: "About the company", checked: true },
  { label: "About the role", checked: true },
  { label: "Responsibilities", checked: true },
  { label: "Minimum requirements", checked: true },
  { label: "Preferred qualifications", checked: false },
  { label: "Legal, data privacy and compliance", checked: true },
];

const MODEL_SECTIONS: OptionListSection[] = [
  {
    title: "Data is processed within SocialTalent's infrastructure",
    options: [
      { value: "st-openai", label: "SocialTalent Models powered by OpenAI", icon: "openai" },
      { value: "st-anthropic-1", label: "SocialTalent Models powered by Anthropic", icon: "anthropic" },
      { value: "st-anthropic-2", label: "SocialTalent Models powered by Anthropic", icon: "anthropic" },
      { value: "st-anthropic-3", label: "SocialTalent Models powered by Anthropic", icon: "anthropic" },
    ],
  },
  {
    title: "Your data stays in your environment and is processed there",
    options: [
      { value: "connect-openai", label: "Connect my OpenAI", icon: "openai" },
      { value: "connect-anthropic", label: "Connect my Anthropic", icon: "anthropic" },
    ],
  },
];

const MAKE_IT_YOURS_PLACEHOLDER =
  "Add company guidelines to ensure every job post meets your company's standards…";

/** Collapsed — every block type shares this header (title + info + chevron). */
export const Closed: Story = {
  render: () => (
    <Frame>
      <AgentBlock title="Job Post Blocks" info="Pick which sections the agent writes." />
    </Frame>
  ),
};

/** Job post — a reorderable list of ToggleOptionChat rows (4px apart). */
export const JobPost: Story = {
  render: () => (
    <Frame>
      <AgentBlock title="Job Post Blocks" info="Pick which sections the agent writes." defaultOpen>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {JOB_POST_BLOCKS.map((b) => (
            <ToggleOptionChat key={b.label} label={b.label} defaultChecked={b.checked} />
          ))}
        </div>
      </AgentBlock>
    </Frame>
  ),
};

/** Model & data choice — SearchBar + an inline OptionList of model options. */
export const ModelAndData: Story = {
  render: () => (
    <Frame>
      <AgentBlock
        title="Model & Data Choice"
        info="Choose which model processes your data, and where."
        defaultOpen
      >
        <SearchBar placeholder="Search for models" fullWidth />
        <OptionList
          aria-label="Model & data choice"
          sections={MODEL_SECTIONS}
          defaultValue="st-openai"
        />
      </AgentBlock>
    </Frame>
  ),
};

/** Make it yours — a prompt box (ChatInput in prompt mode: no mic, Send disabled
 *  until there's input). */
export const MakeItYours: Story = {
  render: () => (
    <Frame>
      <AgentBlock
        title="Make It Yours"
        info="Add your own instructions and reference material."
        defaultOpen
      >
        <ChatInput hideRecord placeholder={MAKE_IT_YOURS_PLACEHOLDER} tooltips={{ add: "Add files" }} />
      </AgentBlock>
    </Frame>
  ),
};

/** Make it yours — with an uploaded file chip; Send is active because an
 *  attachment is present. */
export const MakeItYoursFileUpload: Story = {
  render: () => (
    <Frame>
      <AgentBlock title="Make It Yours" info="Add your own instructions and reference material." defaultOpen>
        <ChatInput
          hideRecord
          defaultValue="Add these company guidelines"
          placeholder={MAKE_IT_YOURS_PLACEHOLDER}
          tooltips={{ add: "Add files" }}
          attachments={[
            { id: "doc", fileName: "Company guidelines.docx", fileType: "Document", state: "loading", progress: 65 },
          ]}
        />
      </AgentBlock>
    </Frame>
  ),
};

/** Make it yours — uploaded/saved state (Figma "uploaded info" 503:2475): no
 *  input box, just a "Customisation saved" status with Edit + Remove actions. */
export const MakeItYoursSaved: Story = {
  render: () => (
    <Frame>
      <AgentBlock
        title="Make It Yours"
        info="Add your own instructions and reference material."
        defaultOpen
        footer={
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
                style={{ width: 8, height: 8, borderRadius: 9999, backgroundColor: "var(--color-button-primary-bg)" }}
                aria-hidden
              />
              Customisation saved
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              <TooltipTrigger content="Edit" placement="top" size="sm">
                <Button variant="ghost" size="md" iconOnly="ai-edit" aria-label="Edit customisation" />
              </TooltipTrigger>
              <TooltipTrigger content="Remove" placement="top" size="sm">
                <Button variant="ghost" size="md" iconOnly="erase" aria-label="Remove customisation" />
              </TooltipTrigger>
            </span>
          </>
        }
      />
    </Frame>
  ),
};
