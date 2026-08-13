import type { Meta, StoryObj } from "@storybook/react-vite";
import { InvitePopup } from "./InvitePopup";

const meta: Meta<typeof InvitePopup> = {
  title: "Components/InvitePopup",
  component: InvitePopup,
};
export default meta;

type Story = StoryObj<typeof InvitePopup>;

const h1Style = {
  fontFamily: "var(--font-family-body)",
  fontSize: "var(--font-size-lg)",
  fontWeight: "var(--font-weight-demibold)",
  color: "var(--color-text-primary)",
  marginBottom: 24,
} as const;

const ORGS = [
  { value: "demo-1", label: "SocialTalent demo 1" },
  { value: "demo-2", label: "SocialTalent demo 2" },
  { value: "demo-3", label: "SocialTalent demo 3" },
];

/**
 * The Figma variant as authored (`789:2839` — panel, header, Email input,
 * the labelled full-width Dropdown composition `789:3091`, ghost + primary
 * CTAs at 24px). Fields empty, so the primary CTA is asleep — the frame
 * itself is drawn in the sleep state. One divergence, agreed with the
 * designer 2026-08-06: the CTA reads "Invite" where the frame still carries
 * the sibling variant's "Add and preview".
 */
export const Default: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Invite popup</h1>
      {/* 628 is the Figma instance's example width — the panel fills its container. */}
      <div style={{ width: 628, maxWidth: "100%" }}>
        <InvitePopup organisations={ORGS} />
      </div>
    </main>
  ),
};

/**
 * Both fields seeded (`defaultEmail` + `defaultOrganisation`), proving the
 * completeness gate wakes the primary CTA — and that the trigger shows the
 * chosen organisation's label instead of the prompt.
 */
export const ReadyToSubmit: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Invite popup — ready</h1>
      <div style={{ width: 628, maxWidth: "100%" }}>
        <InvitePopup
          organisations={ORGS}
          defaultEmail="lee.flanagan@socialtalent.com"
          defaultOrganisation="demo-1"
        />
      </div>
    </main>
  ),
};

/**
 * A failed submit: `errorMessage` renders under the fields in body/xs
 * danger-text (the Input error-hint precedent) with role="alert". Fields
 * stay seeded so the CTA is awake for a retry.
 */
export const WithError: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Invite popup — error</h1>
      <div style={{ width: 628, maxWidth: "100%" }}>
        <InvitePopup
          organisations={ORGS}
          defaultEmail="lee.flanagan@socialtalent.com"
          defaultOrganisation="demo-1"
          errorMessage="That didn’t work (HTTP 502). Try again."
        />
      </div>
    </main>
  ),
};

/**
 * `unavailableNote` replaces both fields when inviting is impossible (no
 * organisation connected to the sign-in provider) — the popup keeps its
 * shape, the primary CTA stays asleep. Behaviour beyond Figma.
 */
export const Unavailable: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Invite popup — unavailable</h1>
      <div style={{ width: 628, maxWidth: "100%" }}>
        <InvitePopup
          organisations={[]}
          unavailableNote="No organisation is connected to the sign-in provider yet, so invitations can’t be sent. Connecting one is a setup step, not something this screen can do."
        />
      </div>
    </main>
  ),
};

/**
 * `organisations={null}` omits the organisation group for single-org
 * consumers (the app's /people invite, scoped to the caller's own org) —
 * the gate is the email alone. Title and copy are that consumer's.
 */
export const SingleOrganisation: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Invite popup — single organisation</h1>
      <div style={{ width: 628, maxWidth: "100%" }}>
        <InvitePopup
          title="Invite a team member"
          description="We’ll email an invitation to this address. They can then sign in with their work Google account, and they join as a member."
          organisations={null}
        />
      </div>
    </main>
  ),
};
