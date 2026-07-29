import type { Meta, StoryObj } from "@storybook/react-vite";
import { AccessTable, type AccessTableRow } from "./AccessTable";
import { Pill } from "../Pill";

const meta: Meta<typeof AccessTable> = {
  title: "Components/AccessTable",
  component: AccessTable,
};
export default meta;

type Story = StoryObj<typeof AccessTable>;

const h1Style = {
  fontFamily: "var(--font-family-body)",
  fontSize: "var(--font-size-lg)",
  fontWeight: "var(--font-weight-demibold)",
  color: "var(--color-text-primary)",
  marginBottom: 24,
} as const;

const ZOOM: AccessTableRow = {
  id: "zoom",
  icon: "zoom",
  name: "Zoom",
  description: "Interview recordings and transcripts from your Zoom calls.",
  connected: true,
  permission: "Read and write",
};

/**
 * The Figma frame as authored (`757:801`, re-pulled 2026-07-29) — the
 * `bg/subtle` header row over a single connected tool row, whose "Coming soon"
 * `Pill` sits on the NAME line via `badge` (20px after the name, centred; the
 * Connection column stays a plain `ConnectionStatus`). The table fills its
 * container; Figma's 1090px is an example width, so the story constrains it to
 * show the authored proportions.
 */
export const Default: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Tool access</h1>
      <div style={{ width: 1090, maxWidth: "100%" }}>
        <AccessTable rows={[{ ...ZOOM, badge: <Pill variant="neutral">Coming soon</Pill> }]} />
      </div>
    </main>
  ),
};

/**
 * Several tools with mixed connection states. Rows stack cleanly because each
 * carries its hairline on the bottom/left/right only — no doubled borders.
 */
export const MultipleTools: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Connected tools</h1>
      <div style={{ width: 1090, maxWidth: "100%" }}>
        <AccessTable
          rows={[
            ZOOM,
            {
              id: "teams",
              icon: "microsoft-teams",
              name: "Microsoft Teams",
              description: "Schedule and run interviews without leaving Teams.",
              connected: true,
              permission: "Read and write",
            },
            {
              id: "calendar",
              icon: "calendar",
              name: "Google Calendar",
              description: "Two-way sync of interviewer availability.",
              connected: true,
              permission: "Read only",
            },
            {
              id: "linkedin",
              icon: "linkedin",
              name: "LinkedIn",
              description: "Source candidate profiles into your pipeline.",
              connected: false,
              permission: "—",
            },
          ]}
        />
      </div>
    </main>
  ),
};

/**
 * `iconSlot` carries a mark the DS icon set doesn't — a consumer's own brand
 * asset, bitmaps included. The slot renders verbatim in the glyph position
 * (decorative); size its content to 32px on the longest side to match `icon`.
 */
export const CustomGlyph: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Custom glyph via iconSlot</h1>
      <div style={{ width: 1090, maxWidth: "100%" }}>
        <AccessTable
          rows={[
            ZOOM,
            {
              id: "acme-ats",
              iconSlot: (
                <svg width="32" height="32" viewBox="0 0 32 32" role="presentation">
                  <rect width="32" height="32" rx="8" fill="var(--color-brand-emerald)" />
                  <text x="16" y="21" textAnchor="middle" fontSize="14" fontWeight="600" fill="#fff">
                    A
                  </text>
                </svg>
              ),
              name: "Acme ATS",
              description: "A brand mark the icon set doesn't carry, supplied by the consumer.",
              connected: false,
              permission: "—",
            },
          ]}
        />
      </div>
    </main>
  ),
};

/**
 * `headers` overrides the column labels, per-row `connectionLabel` overrides the
 * status copy, and `description` is optional — the name then sits on its own
 * (the row shortens to 80px, since the 40px glyph becomes the tallest child).
 *
 * Keep `connectionLabel` short. Figma sizes the Connection column at 100px and
 * `ConnectionStatus` doesn't wrap, so a long label widens that column and steals
 * width from the Tool column instead of wrapping.
 */
export const CustomCopy: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Custom copy</h1>
      <div style={{ width: 1090, maxWidth: "100%" }}>
        <AccessTable
          headers={{ tool: "Integration", connection: "Status", permission: "Scope" }}
          rows={[
            {
              id: "openai",
              icon: "openai",
              name: "OpenAI",
              connected: true,
              connectionLabel: "Key valid",
              permission: "Model inference",
            },
            {
              id: "anthropic",
              icon: "anthropic",
              name: "Anthropic",
              description: "Powers Cara's reasoning and summarisation.",
              connected: false,
              connectionLabel: "Awaiting API key",
              permission: "Not granted",
            },
          ]}
        />
      </div>
    </main>
  ),
};
