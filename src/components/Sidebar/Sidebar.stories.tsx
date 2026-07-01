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

const NAV: { id: string; icon: IconName; label: string }[] = [
  { id: "marketplace", icon: "home", label: "Playbook marketplace" },
  { id: "editor", icon: "edit-pencil", label: "Playbook editor" },
  { id: "campaigns", icon: "email", label: "Campaigns" },
  { id: "data", icon: "content", label: "Data sources" },
  { id: "integrations", icon: "integrations", label: "Integrations" },
];

export const Default: Story = {
  render: () => {
    function Demo() {
      const [active, setActive] = useState("marketplace");
      return (
        <Sidebar
          footer={
            <>
              <SidebarItem icon="ai-powered" label="Agents" onClick={() => {}} />
              <SidebarItem icon="my-settings" label="Settings" onClick={() => {}} />
              <TooltipTrigger content="Gavin Fogarty" placement="right" size="sm">
                <Initials name="Gavin Fogarty" aria-label="Gavin Fogarty" tabIndex={0} role="button" />
              </TooltipTrigger>
            </>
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

/** All nav items with the first selected — hover any item to see its tooltip. */
export const Static: Story = {
  render: () => (
    <Sidebar
      footer={
        <>
          <SidebarItem icon="ai-powered" label="Agents" />
          <SidebarItem icon="my-settings" label="Settings" />
          <TooltipTrigger content="Gavin Fogarty" placement="right" size="sm">
            <Initials name="Gavin Fogarty" aria-label="Gavin Fogarty" tabIndex={0} role="button" />
          </TooltipTrigger>
        </>
      }
    >
      {NAV.map((n, i) => (
        <SidebarItem key={n.id} icon={n.icon} label={n.label} selected={i === 0} />
      ))}
    </Sidebar>
  ),
};
