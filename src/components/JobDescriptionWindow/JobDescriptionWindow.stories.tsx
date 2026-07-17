import type { Meta, StoryObj } from "@storybook/react-vite";
import { JobDescriptionWindow } from "./JobDescriptionWindow";
import { ScoringRubric, type ScoringRubricItem } from "../ScoringRubric";
import { SegmentedToggle } from "../SegmentedToggle";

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

export const ThinkingWithStatus: Story = {
  // The staged-progress line (thinkingStatusText) — the ThinkingAgent
  // treatment under the logo; changing the string retypes it, so consumers
  // can walk copy like "Reading content…" → "Preparing job post…" →
  // "Almost done…" across a long generation.
  render: () => (
    <Frame>
      <JobDescriptionWindow state="thinking" thinkingStatusText="Reading content…" />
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


/**
 * Interview plan (Figma `637:5377`): the `ready` window with a rounds
 * `SegmentedToggle` in the
 * new `toolbar` slot (48px above the title), a 672px text column
 * (`contentWidth`), and sections of prose — `<h3>` heading + `<p data-goal>`
 * goal line + questions — each followed by a `ScoringRubric` legend where
 * scoring applies. Sections are stacked in a 48px-gap column; prose + rubric
 * inside a section sit 24px apart.
 */
const RUBRIC_ITEMS: ScoringRubricItem[] = [
  { score: 0, label: "Absent", description: "Candidate doesn\u2019t have this criteria.", width: 88 },
  { score: 1, label: "Absent", description: "No relevant example.", width: 88 },
  { score: 2, label: "Absent", description: "Clear story + one metric.", width: 88 },
  { score: 3, label: "Absent", description: "Clear story + two metrics.", width: 88 },
  { score: 4, label: "Absent", description: "Detailed challenges + multiple metrics.", width: 100 },
  { score: 5, label: "Absent", description: "End-to-end ownership with quantified impact.", width: 100 },
];

const sectionStack: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 48 };
const section: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 24 };

export const InterviewPlan: Story = {
  render: () => (
    <Frame>
      <JobDescriptionWindow
        title="Engagement Manager"
        contentWidth={672}
        toolbar={
          <SegmentedToggle
            aria-label="Interview round"
            segmentWidth={null}
            defaultValue="screening"
            options={[
              { value: "screening", label: "Screening round" },
              { value: "behavioural", label: "Behavioural interview" },
              { value: "leadership", label: "Leadership interview" },
            ]}
          />
        }
      >
        <div style={sectionStack}>
          <div style={section}>
            <div>
              <h3>Introduction</h3>
              <p data-goal>(Goal: Establish a good first impression)</p>
              <p>
                Briefly share who you are, your role, and what to expect from the interview. Then
                invite the candidate to introduce themselves and talk a little about their
                background.
              </p>
              <h3>Experience &amp; Skill Validation</h3>
              <p data-goal>(Goal: Validate core HR and People Partnering experience relevant to the role)</p>
              <p>
                Can you walk me through your recent experience as an HR professional, particularly
                in handling employee relations or people partnering?
              </p>
              <p>
                How have you applied your knowledge of Indian labour laws and HR policies in your
                current or previous roles?
              </p>
              <p>
                Performance management and disciplinary processes are part of this role. Can you
                tell me about a time you supported or facilitated one of these processes?
              </p>
              <p>
                In your experience, how have you used HR systems or digital platforms (such as
                HRIS, knowledge hubs, or case management tools) to resolve employee queries or
                improve processes?
              </p>
            </div>
            <ScoringRubric items={RUBRIC_ITEMS} />
          </div>
          <div style={section}>
            <div>
              <h3>Motivation &amp; Career</h3>
              <p data-goal>
                (Goal: Probe Unilever values - fairness, inclusion, integrity, innovation, and care
                for people.)
              </p>
              <p>
                Can you walk me through your recent experience as an HR professional, particularly
                in handling employee relations or people partnering?
              </p>
              <p>
                In your experience, how have you used HR systems or digital platforms (such as
                HRIS, knowledge hubs, or case management tools) to resolve employee queries or
                improve processes?
              </p>
            </div>
            <ScoringRubric items={RUBRIC_ITEMS} />
          </div>
          <div>
            <h3>Practical &amp; Logistics</h3>
            <p data-goal>(Goal: Confirming essentials)</p>
            <p>What are your current salary expectations?</p>
            <p>What is your current notice period or availability?</p>
            <p>Are you eligible to work in the Country/Region that this role is based in?</p>
            <p>What prompted your interest in this role and our company?</p>
            <p>Why are you leaving (or why did you leave) your current/most recent role?</p>
          </div>
          <div>
            <h3>Close out</h3>
            <p data-goal>(Goal: Give candidate clarity about what will happen next)</p>
            <p>Do you have any questions for us regarding the role or our company?</p>
            <p>
              Our next step, if successful, will be a skills and achievements interview.
              We&apos;re aiming to complete this within the next week.
            </p>
          </div>
        </div>
      </JobDescriptionWindow>
    </Frame>
  ),
};
