import type { Meta, StoryObj } from "@storybook/react-vite";
import { PreviewHeader } from "./PreviewHeader";
import { Button } from "../Button";
import { Dropdown } from "../Dropdown";

const meta: Meta<typeof PreviewHeader> = {
  title: "Components/PreviewHeader",
  component: PreviewHeader,
  parameters: { layout: "fullscreen" },
};
export default meta;

type Story = StoryObj<typeof PreviewHeader>;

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

const ROUND_OPTIONS = [
  { value: "1", label: "1 round" },
  { value: "2", label: "2 rounds" },
  { value: "3", label: "3 rounds" },
  { value: "4", label: "4 rounds" },
  { value: "5", label: "5 rounds" },
  { value: "6", label: "6 rounds" },
];

const headingStyle = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "24px 24px 8px",
} as const;

const ChangeRole = () => (
  <Dropdown
    label="Change role"
    size="md"
    width={194}
    staticLabel
    options={ROLE_OPTIONS}
    defaultValue={["engagement-manager"]}
  />
);

const ChangeRounds = () => (
  <Dropdown
    label="Change rounds"
    size="md"
    width={194}
    staticLabel
    options={ROUND_OPTIONS}
    defaultValue={["1"]}
  />
);

/** Figma "Preview" variant (497:561) — eye + title with "Updated 15 min ago"
 *  subtitle + Change role dropdown, primary Deploy CTA on the right. */
export const Preview: Story = {
  render: () => (
    <main>
      <h1 style={headingStyle}>Preview — output</h1>
      <PreviewHeader
        title="Preview of your output"
        subtitle="Updated 15 min ago"
        control={<ChangeRole />}
        action={
          <Button variant="primary" size="md" startIcon="deploy">
            Deploy
          </Button>
        }
      />
    </main>
  ),
};

/** Figma "tt" variant (509:607) — markdown preview, no dropdown, primary
 *  Approve CTA with a check icon. */
export const Approve: Story = {
  render: () => (
    <main>
      <h1 style={headingStyle}>Preview — markdown</h1>
      <PreviewHeader
        title="Preview of your markdown file"
        subtitle="Updated 15 min ago"
        action={
          <Button variant="primary" size="md" startIcon="check">
            Approve
          </Button>
        }
      />
    </main>
  ),
};

/** Figma "agent interview plan" variant (624:1722) — two action dropdowns
 *  (Change role + Change rounds) after the title block, Deploy CTA. */
export const InterviewPlan: Story = {
  render: () => (
    <main>
      <h1 style={headingStyle}>Preview — interview plan</h1>
      <PreviewHeader
        title="Preview of your output"
        subtitle="Updated 15 min ago"
        control={
          <>
            <ChangeRole />
            <ChangeRounds />
          </>
        }
        action={
          <Button variant="primary" size="md" startIcon="deploy">
            Deploy
          </Button>
        }
      />
    </main>
  ),
};

/** Figma "Header agent" variant (496:1034) — title only (no icon), with a
 *  "Saved" status dot on the right. */
export const Agent: Story = {
  render: () => (
    <main>
      <h1 style={headingStyle}>Header — agent</h1>
      <PreviewHeader
        title="Job Post Playbook"
        icon={null}
        status={{ label: "Saved" }}
      />
    </main>
  ),
};

/** All four variants stacked. */
export const AllVariants: Story = {
  render: () => (
    <main style={{ display: "flex", flexDirection: "column", gap: 24, padding: "24px 0" }}>
      <h1 style={{ ...headingStyle, margin: "0 24px 0" }}>PreviewHeader — variants</h1>
      <PreviewHeader
        title="Preview of your output"
        subtitle="Updated 15 min ago"
        control={<ChangeRole />}
        action={
          <Button variant="primary" size="md" startIcon="deploy">
            Deploy
          </Button>
        }
      />
      <PreviewHeader
        title="Preview of your markdown file"
        subtitle="Updated 15 min ago"
        action={
          <Button variant="primary" size="md" startIcon="check">
            Approve
          </Button>
        }
      />
      <PreviewHeader
        title="Preview of your output"
        subtitle="Updated 15 min ago"
        control={
          <>
            <ChangeRole />
            <ChangeRounds />
          </>
        }
        action={
          <Button variant="primary" size="md" startIcon="deploy">
            Deploy
          </Button>
        }
      />
      <PreviewHeader title="Job Post Playbook" icon={null} status={{ label: "Saved" }} />
    </main>
  ),
};
