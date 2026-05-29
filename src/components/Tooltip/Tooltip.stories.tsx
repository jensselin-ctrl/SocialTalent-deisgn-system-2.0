import type { Meta, StoryObj } from "@storybook/react-vite";
import { useId, useState } from "react";
import { Tooltip } from "./Tooltip";
import { TooltipTrigger } from "./TooltipTrigger";
import { Button } from "../Button/Button";

const SAMPLE =
  "Interviewing training by John Vlastelica — Admin. This is so long I don't think it would ever be a longer name for a learning Path.";

const meta: Meta<typeof Tooltip> = {
  title: "Components/Tooltip",
  component: Tooltip,
  args: { size: "md", children: SAMPLE },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md"] },
  },
};
export default meta;

type Story = StoryObj<typeof Tooltip>;

export const Playground: Story = {};

export const Sizes: Story = {
  argTypes: { size: { table: { disable: true } }, children: { table: { disable: true } } },
  render: () => (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 24 }}>
      <Tooltip size="md">{SAMPLE}</Tooltip>
      <Tooltip size="sm">{SAMPLE}</Tooltip>
    </div>
  ),
};

export const ShortLabels: Story = {
  argTypes: { size: { table: { disable: true } }, children: { table: { disable: true } } },
  render: () => (
    <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
      <Tooltip size="sm">Save</Tooltip>
      <Tooltip size="sm">Delete</Tooltip>
      <Tooltip size="md">More information</Tooltip>
      <Tooltip size="md">Keyboard shortcut: ⌘+S</Tooltip>
    </div>
  ),
};

export const PlacementTop: Story = {
  argTypes: { size: { table: { disable: true } }, children: { table: { disable: true } } },
  render: () => (
    <div style={{ padding: "80px 24px 24px", display: "flex", gap: 24 }}>
      <TooltipTrigger content="Save changes" placement="top">
        <Button variant="secondary" size="md">Save</Button>
      </TooltipTrigger>
      <TooltipTrigger content="Delete forever" placement="top" size="sm">
        <Button variant="stop" size="md">Delete</Button>
      </TooltipTrigger>
      <TooltipTrigger content="Discard draft" placement="top">
        <Button variant="ghost" size="md" iconOnly="erase" aria-label="Discard" />
      </TooltipTrigger>
    </div>
  ),
};

export const PlacementRight: Story = {
  argTypes: { size: { table: { disable: true } }, children: { table: { disable: true } } },
  render: () => (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        gap: 12,
        padding: 12,
        background: "var(--bg-subtle)",
        borderRadius: 12,
      }}
    >
      <TooltipTrigger content="Add role" placement="right">
        <Button variant="ghost" size="md" iconOnly="add" aria-label="Add role" />
      </TooltipTrigger>
      <TooltipTrigger content="Open roles" placement="right">
        <Button variant="ghost" size="md" iconOnly="explore" aria-label="Open roles" />
      </TooltipTrigger>
      <TooltipTrigger content="Templates" placement="right">
        <Button variant="ghost" size="md" iconOnly="document" aria-label="Templates" />
      </TooltipTrigger>
      <TooltipTrigger content="Search" placement="right" size="sm">
        <Button variant="ghost" size="md" iconOnly="search" aria-label="Search" />
      </TooltipTrigger>
    </div>
  ),
};

export const WithButtonTrigger: Story = {
  argTypes: { size: { table: { disable: true } }, children: { table: { disable: true } } },
  render: () => {
    function Demo() {
      const [open, setOpen] = useState(false);
      const tooltipId = useId();
      return (
        <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 8, position: "relative" }}>
          <Button
            variant="secondary"
            size="md"
            aria-describedby={open ? tooltipId : undefined}
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
          >
            Hover or focus me
          </Button>
          {open && (
            <div style={{ position: "absolute", top: "calc(100% + 8px)", left: "50%", transform: "translateX(-50%)" }}>
              <Tooltip id={tooltipId} size="md">
                Pair the bubble with hover / focus handlers + `aria-describedby` to wire up screen-reader announcements.
              </Tooltip>
            </div>
          )}
        </div>
      );
    }
    return (
      <div style={{ paddingTop: 80 }}>
        <Demo />
      </div>
    );
  },
};
