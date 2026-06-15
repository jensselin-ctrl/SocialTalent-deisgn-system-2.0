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
