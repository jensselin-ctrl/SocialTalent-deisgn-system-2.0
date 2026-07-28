import type { Meta, StoryObj } from "@storybook/react-vite";
import { ConnectionStatus } from "./ConnectionStatus";
import { PlaybookOption } from "../PlaybookOption";

const meta: Meta<typeof ConnectionStatus> = {
  title: "Components/ConnectionStatus",
  component: ConnectionStatus,
};
export default meta;

type Story = StoryObj<typeof ConnectionStatus>;

const h1Style = {
  fontFamily: "var(--font-family-body)",
  fontSize: "var(--font-size-lg)",
  fontWeight: "var(--font-weight-demibold)",
  color: "var(--color-text-primary)",
  marginBottom: 24,
} as const;

/**
 * Both states of the Figma "Connected" component set (`757:4`): an emerald dot
 * + "Connected" (`Property 1=Yes`) and a neutral-50 dot + "Not connected"
 * (`Property 1=No`). 8px dot, `body/xs` label, 8px (`space/3`) apart.
 */
export const BothStates: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Connection status</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 38, alignItems: "flex-start" }}>
        <ConnectionStatus connected />
        <ConnectionStatus connected={false} />
      </div>
    </main>
  ),
};

/**
 * `label` overrides the default copy for the current state — the dot colour
 * still follows `connected`.
 */
export const CustomLabel: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Custom labels</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
        <ConnectionStatus connected label="Connected as jens@socialtalent.com" />
        <ConnectionStatus connected={false} label="Disconnected — reauthorise to resume syncing" />
      </div>
    </main>
  ),
};

/**
 * The intended home for it: the `footer` row of a `connector`
 * `PlaybookOption` (Figma "Connecters block" `678:3775`), where it replaces
 * the brand "Live" Pill with a per-integration connection state.
 */
export const InConnectorCard: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>In a connector card</h1>
      <div style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>
        <PlaybookOption
          variant="connector"
          icon="microsoft-teams"
          title="Microsoft Teams"
          description="Schedule and run interviews without leaving Teams."
          footer={<ConnectionStatus connected />}
          style={{ width: 310 }}
        />
        <PlaybookOption
          variant="connector"
          icon="zoom"
          title="Zoom"
          description="Schedule and run interviews without leaving Zoom."
          footer={<ConnectionStatus connected={false} />}
          style={{ width: 310 }}
        />
      </div>
    </main>
  ),
};
