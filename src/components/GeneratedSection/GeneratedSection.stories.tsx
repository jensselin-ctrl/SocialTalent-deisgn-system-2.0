import type { Meta, StoryObj } from "@storybook/react-vite";
import { GeneratedSection } from "./GeneratedSection";

const meta: Meta<typeof GeneratedSection> = {
  title: "Components/GeneratedSection",
  component: GeneratedSection,
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof GeneratedSection>;

const Frame = ({ children }: { children: React.ReactNode }) => (
  <main style={{ maxWidth: 642, padding: 16 }}>
    <h1 style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
      GeneratedSection
    </h1>
    {children}
  </main>
);

const BODY =
  "Describe how this role contributes to Stripe's mission of increasing the GDP of the internet. Highlight the business problem being solved, the impact on users, and the opportunity to create long-term value through ownership, collaboration, and excellence.";

/** Generating state — composes ThinkingAgent with a custom label. */
export const Generating: Story = {
  render: () => (
    <Frame>
      <GeneratedSection state="generating" generatingLabel="Generating rules for about the role…" />
    </Frame>
  ),
};

/** Resolved content — DemiBold title + body paragraph. */
export const Content: Story = {
  render: () => (
    <Frame>
      <GeneratedSection state="content" title="About the Role">
        {BODY}
      </GeneratedSection>
    </Frame>
  ),
};

/** Figma "Frame 18" (550:1724) — the whole description generating at once:
 *  a column of generating sections, 24px (space/7) apart. */
export const GeneratingList: Story = {
  render: () => (
    <Frame>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <GeneratedSection state="generating" generatingLabel="Generating rules for about the role…" />
        <GeneratedSection state="generating" generatingLabel="Generating rules for responsibilities…" />
        <GeneratedSection state="generating" generatingLabel="Generating rules for minimum requirements…" />
        <GeneratedSection state="generating" generatingLabel="Generating rules for preferred qualifications…" />
        <GeneratedSection state="generating" generatingLabel="Generating rules for legal & compliance…" />
      </div>
    </Frame>
  ),
};

/** Several resolved sections stacked. */
export const List: Story = {
  render: () => (
    <Frame>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <GeneratedSection title="About the Role">{BODY}</GeneratedSection>
        <GeneratedSection title="Responsibilities">
          Outline the core responsibilities and day-to-day work. Be specific about ownership,
          collaboration, and the outcomes this role is accountable for.
        </GeneratedSection>
        <GeneratedSection state="generating" generatingLabel="Generating rules for minimum requirements…" />
      </div>
    </Frame>
  ),
};
