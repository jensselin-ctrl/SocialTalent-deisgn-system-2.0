import type { Meta, StoryObj } from "@storybook/react-vite";
import { AccessTable } from "./AccessTable";
import { Button } from "../Button";
import { Pill } from "../Pill";
import { Toggle } from "../Toggle";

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

/**
 * The Figma frame as authored after the 2026-08-10 re-pull (`757:801`): the
 * re-authored header ("Available apps…" + "Access") over the three connector
 * block variants — `757:799` "Teams?slack connect" (not connected + secondary
 * sm **Connect**), `811:3357` "Teams?slack connected" (connected + stop sm
 * **Disconnect** — the first live consumer of the `button/stop/*` tokens),
 * and `811:3435` "Tool to perform work" (connected + ON `Toggle`). Every row
 * carries the "Coming soon" `Pill` (the frame's `comingSoon` boolean defaults
 * true) and the authored copy verbatim — including its Teams-titled,
 * Zoom-described placeholder text.
 */
export const Default: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Tool access</h1>
      <div style={{ width: 1090, maxWidth: "100%" }}>
        <AccessTable
          rows={[
            {
              id: "teams-connect",
              icon: "microsoft-teams",
              name: "Teams",
              badge: <Pill variant="neutral">Coming soon</Pill>,
              description: "Interview recordings and transcripts from your Zoom calls.",
              connected: false,
              action: (
                <Button variant="secondary" size="sm">
                  Connect
                </Button>
              ),
            },
            {
              id: "teams-connected",
              icon: "microsoft-teams",
              name: "Teams",
              badge: <Pill variant="neutral">Coming soon</Pill>,
              description: "Interview recordings and transcripts from your Zoom calls.",
              connected: true,
              action: (
                <Button variant="stop" size="sm">
                  Disconnect
                </Button>
              ),
            },
            {
              id: "teams-tool",
              icon: "microsoft-teams",
              name: "Teams",
              badge: <Pill variant="neutral">Coming soon</Pill>,
              description: "Interview recordings and transcripts from your Zoom calls.",
              connected: true,
              action: <Toggle defaultChecked aria-label="Enable Teams" />,
            },
          ]}
        />
      </div>
    </main>
  ),
};

/**
 * Several tools with mixed connection states and actions. Rows stack cleanly
 * because each carries its hairline on the bottom/left/right only — no
 * doubled borders. `action` is a slot, so any control fits; rows may omit it.
 */
export const MultipleTools: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Connected tools</h1>
      <div style={{ width: 1090, maxWidth: "100%" }}>
        <AccessTable
          rows={[
            {
              id: "zoom",
              icon: "zoom",
              name: "Zoom",
              description: "Interview recordings and transcripts from your Zoom calls.",
              connected: true,
              action: (
                <Button variant="stop" size="sm">
                  Disconnect
                </Button>
              ),
            },
            {
              id: "teams",
              icon: "microsoft-teams",
              name: "Microsoft Teams",
              description: "Schedule and run interviews without leaving Teams.",
              connected: true,
              action: <Toggle defaultChecked aria-label="Enable Microsoft Teams" />,
            },
            {
              id: "calendar",
              icon: "calendar",
              name: "Google Calendar",
              description: "Two-way sync of interviewer availability.",
              connected: false,
              action: (
                <Button variant="secondary" size="sm">
                  Connect
                </Button>
              ),
            },
            {
              id: "linkedin",
              icon: "linkedin",
              name: "LinkedIn",
              description: "Source candidate profiles into your pipeline.",
              connected: false,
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
            {
              id: "zoom",
              icon: "zoom",
              name: "Zoom",
              description: "Interview recordings and transcripts from your Zoom calls.",
              connected: true,
              action: (
                <Button variant="stop" size="sm">
                  Disconnect
                </Button>
              ),
            },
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
              action: (
                <Button variant="secondary" size="sm">
                  Connect
                </Button>
              ),
            },
          ]}
        />
      </div>
    </main>
  ),
};

/**
 * `headers` overrides the visible labels (and the hidden `actions` column
 * name), per-row `connectionLabel` overrides the status copy, and
 * `description` is optional — the name then sits on its own.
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
          headers={{ tool: "Integration", connection: "Status", actions: "Manage" }}
          rows={[
            {
              id: "openai",
              icon: "openai",
              name: "OpenAI",
              connected: true,
              connectionLabel: "Key valid",
              action: (
                <Button variant="stop" size="sm">
                  Revoke
                </Button>
              ),
            },
            {
              id: "anthropic",
              icon: "anthropic",
              name: "Anthropic",
              description: "Powers Cara's reasoning and summarisation.",
              connected: false,
              connectionLabel: "Awaiting API key",
              action: (
                <Button variant="secondary" size="sm">
                  Add key
                </Button>
              ),
            },
          ]}
        />
      </div>
    </main>
  ),
};
