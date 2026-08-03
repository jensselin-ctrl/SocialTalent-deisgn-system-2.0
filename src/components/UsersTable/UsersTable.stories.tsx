import type { Meta, StoryObj } from "@storybook/react-vite";
import { UsersTable, type UsersTableRow } from "./UsersTable";

const meta: Meta<typeof UsersTable> = {
  title: "Components/UsersTable",
  component: UsersTable,
};
export default meta;

type Story = StoryObj<typeof UsersTable>;

const h1Style = {
  fontFamily: "var(--font-family-body)",
  fontSize: "var(--font-size-lg)",
  fontWeight: "var(--font-weight-demibold)",
  color: "var(--color-text-primary)",
  marginBottom: 24,
} as const;

const JENS: UsersTableRow = {
  id: "jens",
  name: "Jens Selin",
  email: "jens.selin@socialtalent.com",
  organisations: "SocialTalent Internal, Holly's Test Org",
  active: true,
  lastSignIn: "29 Jul 2026, 06:56",
  onAction: () => {},
};

/**
 * The Figma frame as authored (`773:14` header + `773:19` block) — the
 * `bg/subtle` header row over a single user row: a `plain` `UserTag`, the
 * organisations string, an `ConnectionStatus`, the last sign-in stamp and the
 * "User detail" CTA. The table fills its container; Figma's 1090px is an
 * example width, so the story constrains it to show the authored proportions.
 */
export const Default: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Users</h1>
      <div style={{ width: 1090, maxWidth: "100%" }}>
        <UsersTable rows={[JENS]} />
      </div>
    </main>
  ),
};

/**
 * Several users with mixed states. Rows stack cleanly because each carries its
 * hairline on the bottom/left/right only — no doubled borders — and the last
 * row mirrors the header's 12px corners so the table reads as a closed card.
 */
export const MultipleUsers: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Team members</h1>
      <div style={{ width: 1090, maxWidth: "100%" }}>
        <UsersTable
          rows={[
            JENS,
            {
              id: "sarah",
              name: "Sarah Davies-Miller",
              email: "sarah.dm@socialtalent.com",
              initials: "SD",
              organisations: "SocialTalent Internal",
              active: true,
              lastSignIn: "28 Jul 2026, 17:12",
              onAction: () => {},
            },
            {
              id: "holly",
              name: "Holly Kavanagh",
              email: "holly.k@socialtalent.com",
              organisations: "Holly's Test Org",
              active: false,
              lastSignIn: "14 Jun 2026, 09:03",
              onAction: () => {},
            },
          ]}
        />
      </div>
    </main>
  ),
};

/**
 * `headers` overrides the column labels and `statusLabel` the per-row status
 * copy. A row with no `onAction` and no `actionSlot` simply renders an empty
 * trailing cell — consumers who offer no per-row action get no dead button
 * (same rule as `UserMenuCard`'s appearance row).
 */
export const CustomCopy: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Custom copy</h1>
      <div style={{ width: 1090, maxWidth: "100%" }}>
        <UsersTable
          headers={{ user: "Member", organisations: "Workspaces", lastSignIn: "Last seen" }}
          rows={[
            {
              id: "pending",
              name: "Aoife Byrne",
              email: "aoife.b@socialtalent.com",
              organisations: "SocialTalent Internal",
              active: false,
              statusLabel: "Invite pending",
              lastSignIn: "—",
            },
            {
              id: "admin",
              name: "Gavin Ryan",
              email: "gavin.r@socialtalent.com",
              organisations: "SocialTalent Internal, Holly's Test Org, Acme Demo",
              active: true,
              statusLabel: "Owner",
              lastSignIn: "29 Jul 2026, 08:41",
              actionLabel: "Manage",
              onAction: () => {},
            },
          ]}
        />
      </div>
    </main>
  ),
};

/**
 * `actionSlot` replaces the standard CTA entirely — a link, a menu trigger, or
 * anything else. It wins over `actionLabel`/`onAction` when both are set, the
 * same precedence `AccessTable` uses for `iconSlot` over `icon`.
 */
export const CustomAction: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Custom trailing cell</h1>
      <div style={{ width: 1090, maxWidth: "100%" }}>
        <UsersTable
          rows={[
            {
              ...JENS,
              actionSlot: (
                <a
                  href="#user"
                  style={{
                    fontFamily: "var(--font-family-body)",
                    fontSize: "var(--font-label-sm-size)",
                    lineHeight: "var(--font-label-sm-lh)",
                    fontWeight: "var(--font-label-sm-weight)",
                    color: "var(--color-text-link)",
                  }}
                >
                  View profile
                </a>
              ),
            },
          ]}
        />
      </div>
    </main>
  ),
};
