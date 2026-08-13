import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pill } from "../Pill";
import { UserDirectoryTable, type UserDirectoryTableRow } from "./UserDirectoryTable";

const meta: Meta<typeof UserDirectoryTable> = {
  title: "Components/UserDirectoryTable",
  component: UserDirectoryTable,
};
export default meta;

type Story = StoryObj<typeof UserDirectoryTable>;

const h1Style = {
  fontFamily: "var(--font-family-body)",
  fontSize: "var(--font-size-lg)",
  fontWeight: "var(--font-weight-demibold)",
  color: "var(--color-text-primary)",
  marginBottom: 24,
} as const;

const JENS: UserDirectoryTableRow = {
  id: "jens",
  name: "Jens Selin",
  email: "jens.selin@socialtalent.com",
  organisations: "SocialTalent Internal, Holly's Test Org",
  role: <Pill variant="brand">Steward</Pill>,
  active: true,
  joined: "6 Aug 2026, 12:39 UTC",
};

/**
 * The Figma frame as authored (`824:95` header + `824:101` block, the "User"
 * pair) — the `bg/subtle` header row over a single user row: a `plain`
 * `UserTag`, the organisations string, the role `Pill`, a `ConnectionStatus`
 * and the joined stamp. The header's "Users showing 1-10 of 32" is data, so
 * the story passes it via `headers.user`. The table fills its container;
 * Figma's 1090px is an example width.
 */
export const Default: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Users</h1>
      <div style={{ width: 1090, maxWidth: "100%" }}>
        <UserDirectoryTable headers={{ user: "Users showing 1-10 of 32" }} rows={[JENS]} />
      </div>
    </main>
  ),
};

/**
 * Several users with mixed roles and states. `role` is a slot, and the two
 * authored roles map to Pill variants (Jens, 2026-08-13, Figma's renamed
 * labels): Steward = green = `brand`, Member = black = `strong`. A row with
 * no `role` simply renders an empty cell.
 */
export const MultipleUsers: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Team members</h1>
      <div style={{ width: 1090, maxWidth: "100%" }}>
        <UserDirectoryTable
          rows={[
            JENS,
            {
              id: "sarah",
              name: "Sarah Davies-Miller",
              email: "sarah.dm@socialtalent.com",
              initials: "SD",
              organisations: "SocialTalent Internal",
              role: <Pill variant="strong">Member</Pill>,
              active: true,
              joined: "12 Jul 2026, 09:14 UTC",
            },
            {
              id: "holly",
              name: "Holly Kavanagh",
              email: "holly.k@socialtalent.com",
              organisations: "Holly's Test Org",
              active: false,
              joined: "14 Jun 2026, 09:03 UTC",
            },
          ]}
        />
      </div>
    </main>
  ),
};

/**
 * `headers` overrides the column labels and `statusLabel` the per-row status
 * copy — the same knobs as `UsersTable`, minus its action column (this table
 * has none by design; reach for `UsersTable` when rows need a CTA).
 */
export const CustomCopy: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Custom copy</h1>
      <div style={{ width: 1090, maxWidth: "100%" }}>
        <UserDirectoryTable
          headers={{ user: "Member", organisations: "Workspaces", joined: "Member since" }}
          rows={[
            {
              id: "aoife",
              name: "Aoife Byrne",
              email: "aoife.b@socialtalent.com",
              organisations: "SocialTalent Internal",
              role: <Pill variant="strong">Member</Pill>,
              active: false,
              statusLabel: "Deactivated",
              joined: "2 Feb 2026, 11:20 UTC",
            },
            {
              id: "gavin",
              name: "Gavin Ryan",
              email: "gavin.r@socialtalent.com",
              organisations: "SocialTalent Internal, Holly's Test Org, Acme Demo",
              role: <Pill variant="brand">Steward</Pill>,
              active: true,
              joined: "9 Jan 2026, 08:41 UTC",
            },
          ]}
        />
      </div>
    </main>
  ),
};
