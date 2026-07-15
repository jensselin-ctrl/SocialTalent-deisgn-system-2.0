import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { SidebarItem } from "./SidebarItem";
import { Initials } from "../Initials";
import { TooltipTrigger } from "../Tooltip/TooltipTrigger";
import type { IconName } from "../../Icons/icons.generated";

const meta: Meta<typeof Sidebar> = {
  title: "Components/Sidebar",
  component: Sidebar,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div style={{ height: 720, display: "flex", background: "var(--color-bg-default)" }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof Sidebar>;

/*
 * Mirrors the Figma "Sidebar agent" rail (153:319, re-pulled 2026-07-15).
 * Labels are the canonical tooltip copy from the item hover frame (153:119):
 * Playbooks / Automations / Connect / Organisations / Users (+ Audit logs,
 * defined in the hover set but not composed into the rail frame).
 */
const NAV: { id: string; icon: IconName; label: string }[] = [
  { id: "playbooks", icon: "playbook", label: "Playbooks" },
  { id: "automations", icon: "lightning-bolt", label: "Automations" },
  { id: "connect", icon: "integrations", label: "Connect" },
  { id: "organisations", icon: "organisation", label: "Organisations" },
  { id: "users", icon: "user", label: "Users" },
];

export const Default: Story = {
  render: () => {
    function Demo() {
      const [active, setActive] = useState("playbooks");
      return (
        <Sidebar
          footer={
            <TooltipTrigger content="Gavin Fogarty" placement="right" size="sm">
              <Initials name="Gavin Fogarty" aria-label="Gavin Fogarty" tabIndex={0} role="button" />
            </TooltipTrigger>
          }
        >
          {NAV.map((n) => (
            <SidebarItem
              key={n.id}
              icon={n.icon}
              label={n.label}
              selected={active === n.id}
              onClick={() => setActive(n.id)}
            />
          ))}
        </Sidebar>
      );
    }
    return <Demo />;
  },
};

/**
 * The ghost icon button on its own, in both sizes with both tooltip placements
 * (Figma "ghost hover with tooltip" `152:15`). Hover a button to see its tooltip
 * — "side" places it to the right, "top" above. Normal = 40×34 / 16px glyph;
 * Small = 30×24 / 14px glyph.
 */
export const GhostButtonSizes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 48, padding: 80, alignItems: "flex-start" }}>
      {(["normal", "small"] as const).map((size) => (
        <div key={size} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <span style={{ font: "var(--font-label-sm)", color: "var(--color-text-secondary)" }}>
            {size}
          </span>
          <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
            <SidebarItem icon="add" label="Add item" size={size} tooltip={null} />
            <SidebarItem icon="add" label="Add item" size={size} tooltipPlacement="right" />
            <SidebarItem icon="add" label="Add item" size={size} tooltipPlacement="top" />
          </div>
        </div>
      ))}
    </div>
  ),
};

/**
 * Disabled / placeholder item — a rail slot for a page that isn't available
 * yet. The glyph renders in `icon/disabled` (neutral-50), hover shows no fill,
 * clicks are blocked, but the tooltip still works so it can say why ("Coming
 * soon"). Code-side state — no Figma spec yet; `aria-disabled` (not the native
 * attribute) keeps the tooltip reachable by hover and keyboard focus.
 */
export const PlaceholderItem: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 48, alignItems: "flex-start" }}>
      <Sidebar>
        <SidebarItem icon="playbook" label="Playbooks" selected />
        <SidebarItem icon="lightning-bolt" label="Automations" />
        <SidebarItem icon="integrations" label="Connect" disabled tooltip="Connect — coming soon" />
        <SidebarItem icon="organisation" label="Organisations" />
      </Sidebar>
      <div style={{ display: "flex", gap: 24, alignItems: "center", padding: 40 }}>
        <SidebarItem icon="add" label="Add item" disabled tooltip="Coming soon" />
        <SidebarItem icon="add" label="Add item" size="small" disabled tooltip="Coming soon" />
      </div>
    </div>
  ),
};

/**
 * Items as real links (`as` + `href`) — the rail for apps that navigate with a
 * router. Renders `<a>` (or a framework Link) instead of `<button>`: cmd-click,
 * middle-click and `aria-current="page"` all behave like genuine anchors.
 */
export const LinkItems: Story = {
  render: () => (
    <Sidebar>
      {NAV.map((n, i) => (
        <SidebarItem key={n.id} as="a" href={`#${n.id}`} icon={n.icon} label={n.label} selected={i === 0} />
      ))}
    </Sidebar>
  ),
};

/** All nav items with the first selected — hover any item to see its tooltip. */
export const Static: Story = {
  render: () => (
    <Sidebar
      footer={
        <TooltipTrigger content="Gavin Fogarty" placement="right" size="sm">
          <Initials name="Gavin Fogarty" aria-label="Gavin Fogarty" tabIndex={0} role="button" />
        </TooltipTrigger>
      }
    >
      {NAV.map((n, i) => (
        <SidebarItem key={n.id} icon={n.icon} label={n.label} selected={i === 0} />
      ))}
    </Sidebar>
  ),
};
