import type { Meta, StoryObj } from "@storybook/react-vite";
import { JobDescriptionWindow } from "./JobDescriptionWindow";

const meta: Meta<typeof JobDescriptionWindow> = {
  title: "Components/JobDescriptionWindow",
  component: JobDescriptionWindow,
  parameters: { layout: "fullscreen" },
};
export default meta;

type Story = StoryObj<typeof JobDescriptionWindow>;

/** Figma panel is 847×810; give it a constrained height so scroll/centring work. */
const Frame = ({ children }: { children: React.ReactNode }) => (
  <main style={{ padding: 24, maxWidth: 847 }}>
    <h1 style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
      Job description window
    </h1>
    <div style={{ height: 720, border: "0.5px solid var(--color-border-subtle)", borderRadius: 16 }}>
      {children}
    </div>
  </main>
);

const Body = () => (
  <>
    <h3>Who we are</h3>
    <h4>About Stripe</h4>
    <p>
      Stripe is a financial infrastructure platform for businesses. Millions of companies—from
      the world&apos;s largest enterprises to the most ambitious startups—use Stripe to accept
      payments, grow their revenue, and accelerate new business opportunities. Our mission is to
      increase the GDP of the internet, and we have a staggering amount of work ahead.
    </p>
    <h4>About the team</h4>
    <p>
      Stripe Professional Services provides a rapid path to success and ongoing value for our
      users. Our Engagement Managers utilize Stripe&apos;s proven Implementation Methodology
      coupled with their project leadership expertise, to guide and enable users and partners to
      successfully integrate Stripe&apos;s solutions rapidly while delivering immediate impact and
      measurable value.
    </p>
    <h3>What you&apos;ll do</h3>
    <p>
      As an Engagement Manager at Stripe, you will drive Stripe&apos;s future growth engine by
      leading enterprise-level, strategic users through our integration, implementation and
      adoption stages.
    </p>
    <p>Responsibilities</p>
    <ul>
      <li>Lead complex implementation engagements for Stripe&apos;s largest enterprise users, owning delivery from kickoff through go-live</li>
      <li>Develop and manage integrated project plans across user, partner and internal engineering workstreams</li>
      <li>Build trusted advisor relationships with executive sponsors and technical stakeholders</li>
      <li>Anticipate, surface and resolve blockers that put time-to-value at risk</li>
    </ul>
    <h3>Minimum requirements</h3>
    <ul>
      <li>7+ years of experience in program management, technology consulting or professional services delivery</li>
      <li>A track record of leading enterprise SaaS or payments implementations with measurable outcomes</li>
      <li>Experience managing executive stakeholders across business and engineering organisations</li>
    </ul>
  </>
);

export const Default: Story = {
  render: () => (
    <Frame>
      <JobDescriptionWindow
        state="ready"
        title="Engagement Manager"
        subtitle="London or Dublin HQ · Professional Services · Full time"
      >
        <Body />
      </JobDescriptionWindow>
    </Frame>
  ),
};

export const Thinking: Story = {
  render: () => (
    <Frame>
      <JobDescriptionWindow state="thinking" />
    </Frame>
  ),
};

export const Empty: Story = {
  render: () => (
    <Frame>
      <JobDescriptionWindow state="empty" />
    </Frame>
  ),
};
