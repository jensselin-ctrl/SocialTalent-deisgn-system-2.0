import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlaybookOption } from "./PlaybookOption";

const meta: Meta<typeof PlaybookOption> = {
  title: "Components/PlaybookOption",
  component: PlaybookOption,
  args: {
    variant: "featured",
    icon: "edit-pencil",
    title: "Job post generator",
    description: "Instantly produce market-ready job posts for any new intake or req raised.",
  },
  argTypes: {
    variant: { control: "radio", options: ["featured", "small"] },
    scheme: { control: "radio", options: [1, 2, 3] },
    icon: { control: "text" },
    title: { control: "text" },
    description: { control: "text" },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof PlaybookOption>;

const headingStyle = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
} as const;

export const Featured: Story = {
  render: (args) => (
    <main style={{ padding: 16, maxWidth: 310 }}>
      <h1 style={headingStyle}>Featured (hover to flip gradient + reveal arrow)</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <PlaybookOption {...args} variant="featured" scheme={1} onClick={() => {}} />
        <PlaybookOption {...args} variant="featured" scheme={2} onClick={() => {}} />
        <PlaybookOption {...args} variant="featured" scheme={3} onClick={() => {}} />
      </div>
    </main>
  ),
};

export const Small: Story = {
  render: (args) => (
    <main style={{ padding: 16, maxWidth: 348 }}>
      <h1 style={headingStyle}>Small</h1>
      <PlaybookOption {...args} variant="small" onClick={() => {}} />
    </main>
  ),
};

export const FeaturedGrid: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={headingStyle}>Featured grid</h1>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 310px)", gap: 16 }}>
        <PlaybookOption variant="featured" scheme={1} icon="edit-pencil" title="Job post generator" description="Instantly produce market-ready job posts for any new intake or req raised." onClick={() => {}} />
        <PlaybookOption variant="featured" scheme={2} icon="email" title="Outreach sequences" description="Draft multi-step candidate outreach in your tone of voice." onClick={() => {}} />
        <PlaybookOption variant="featured" scheme={3} icon="content" title="Screening questions" description="Generate role-specific screening questions in seconds." onClick={() => {}} />
        <PlaybookOption variant="featured" scheme={1} icon="grid" title="Interview scorecards" description="Structured scorecards mapped to each competency." onClick={() => {}} />
      </div>
    </main>
  ),
};

export const SmallList: Story = {
  render: () => (
    <main style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12, maxWidth: 348 }}>
      <h1 style={headingStyle}>Small list</h1>
      <PlaybookOption variant="small" icon="edit-pencil" title="Job post generator" description="Instantly produce market-ready job posts for any new intake or req raised." onClick={() => {}} />
      <PlaybookOption variant="small" icon="email" title="Outreach sequences" description="Draft multi-step candidate outreach in your tone of voice." onClick={() => {}} />
      <PlaybookOption variant="small" icon="content" title="Screening questions" description="Generate role-specific screening questions in seconds." onClick={() => {}} />
    </main>
  ),
};

/**
 * "Coming soon" state (Figma `675:3389`, small only): a neutral Pill sits
 * right of the title, hover changes nothing, no reveal arrow, clicks are
 * blocked (`aria-disabled`). Shown here in a list between live options.
 */
export const ComingSoon: Story = {
  render: () => (
    <main style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12, maxWidth: 348 }}>
      <h1 style={headingStyle}>Coming soon</h1>
      <PlaybookOption variant="small" icon="edit-pencil" title="Job post generator" description="Instantly produce market-ready job posts for any new intake or req raised." onClick={() => {}} />
      <PlaybookOption variant="small" comingSoon icon="ai-powered" title="Interview planner" description="Build a structured interview plan for any role in minutes." />
      <PlaybookOption variant="small" icon="content" title="Screening questions" description="Generate role-specific screening questions in seconds." onClick={() => {}} />
    </main>
  ),
};
