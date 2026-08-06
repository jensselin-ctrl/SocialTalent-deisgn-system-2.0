import type { Meta, StoryObj } from "@storybook/react-vite";
import { InvitesTable, type InvitesTableRow } from "./InvitesTable";

const meta: Meta<typeof InvitesTable> = {
  title: "Components/InvitesTable",
  component: InvitesTable,
};
export default meta;

type Story = StoryObj<typeof InvitesTable>;

const h1Style = {
  fontFamily: "var(--font-family-body)",
  fontSize: "var(--font-size-lg)",
  fontWeight: "var(--font-weight-demibold)",
  color: "var(--color-text-primary)",
  marginBottom: 24,
} as const;

const LEE: InvitesTableRow = {
  id: "lee",
  email: "lee.flanagan@socialtalent.com",
  organisations: "SocialTalent demo",
  status: "accepted",
  created: "6 Aug 2026, 12:39 UTC",
};

/**
 * The Figma frame as authored (`787:2773` header + `787:2779` block) — the
 * `bg/subtle` header row over a single accepted invite: email, organisations,
 * a `ConnectionStatus` and the created stamp. The table fills its container;
 * Figma's 1090px is an example width, so the story constrains it to show the
 * authored proportions.
 */
export const Default: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Invites</h1>
      <div style={{ width: 1090, maxWidth: "100%" }}>
        <InvitesTable rows={[LEE]} />
      </div>
    </main>
  ),
};

/**
 * Both invite states. `accepted` renders the emerald dot, `pending` the
 * neutral one — Figma only authors the accepted state; pending maps to the
 * `ConnectionStatus` "No" variant, the same call `UsersTable` makes for
 * inactive users. Rows stack cleanly because each carries its hairline on the
 * bottom/left/right only, and the last row mirrors the header's 12px corners
 * so the table reads as a closed card.
 */
export const BothStatuses: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Pending and accepted invites</h1>
      <div style={{ width: 1090, maxWidth: "100%" }}>
        <InvitesTable
          rows={[
            LEE,
            {
              id: "aoife",
              email: "aoife.byrne@socialtalent.com",
              organisations: "SocialTalent Internal",
              status: "pending",
              created: "5 Aug 2026, 09:14 UTC",
            },
            {
              id: "gavin",
              email: "gavin.ryan@socialtalent.com",
              organisations: "SocialTalent Internal, Holly's Test Org",
              status: "pending",
              created: "4 Aug 2026, 16:02 UTC",
            },
          ]}
        />
      </div>
    </main>
  ),
};

/**
 * `headers` overrides the column labels and `statusLabel` the per-row status
 * copy — the dot still follows `status`, so an expired invite can keep the
 * neutral dot with its own wording.
 */
export const CustomCopy: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Custom copy</h1>
      <div style={{ width: 1090, maxWidth: "100%" }}>
        <InvitesTable
          headers={{ email: "Invitee", created: "Sent" }}
          rows={[
            {
              id: "expired",
              email: "old.invite@socialtalent.com",
              organisations: "Acme Demo",
              status: "pending",
              statusLabel: "Expired",
              created: "12 Jun 2026, 11:20 UTC",
            },
            {
              ...LEE,
              statusLabel: "Joined",
            },
          ]}
        />
      </div>
    </main>
  ),
};
