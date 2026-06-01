import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScrollArea } from "./ScrollArea";

const meta: Meta<typeof ScrollArea> = {
  title: "Components/ScrollArea",
  component: ScrollArea,
  args: { size: "default" },
  argTypes: {
    size: { control: "inline-radio", options: ["default", "thin"] },
  },
};
export default meta;

type Story = StoryObj<typeof ScrollArea>;

const FillerList = ({ count = 40 }: { count?: number }) => (
  <ul
    style={{
      listStyle: "none",
      margin: 0,
      padding: 0,
      fontFamily: "var(--font-sans)",
      fontSize: "var(--font-body-default-size)",
      lineHeight: "var(--font-body-default-lh)",
      color: "var(--text-primary)",
    }}
  >
    {Array.from({ length: count }, (_, i) => (
      <li
        key={i}
        style={{
          padding: "10px 16px",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        Item {i + 1}
      </li>
    ))}
  </ul>
);

export const Default: Story = {
  render: (args) => (
    <ScrollArea
      {...args}
      style={{
        height: 320,
        width: 280,
        border: "1px solid var(--border-subtle)",
        borderRadius: "var(--radius-md)",
      }}
    >
      <FillerList />
    </ScrollArea>
  ),
};

export const Thin: Story = {
  args: { size: "thin" },
  render: (args) => (
    <ScrollArea
      {...args}
      style={{
        height: 320,
        width: 280,
        border: "1px solid var(--border-subtle)",
        borderRadius: "var(--radius-md)",
      }}
    >
      <FillerList />
    </ScrollArea>
  ),
};

export const SideBySide: Story = {
  argTypes: { size: { table: { disable: true } } },
  render: () => (
    <div style={{ display: "flex", gap: 24 }}>
      <div>
        <div
          style={{
            fontFamily: "var(--font-sans)",
            fontSize: 12,
            color: "var(--text-secondary)",
            marginBottom: 8,
          }}
        >
          size=&quot;default&quot; — 4px
        </div>
        <ScrollArea
          size="default"
          style={{
            height: 320,
            width: 240,
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-md)",
          }}
        >
          <FillerList />
        </ScrollArea>
      </div>
      <div>
        <div
          style={{
            fontFamily: "var(--font-sans)",
            fontSize: 12,
            color: "var(--text-secondary)",
            marginBottom: 8,
          }}
        >
          size=&quot;thin&quot; — 2px
        </div>
        <ScrollArea
          size="thin"
          style={{
            height: 320,
            width: 240,
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-md)",
          }}
        >
          <FillerList />
        </ScrollArea>
      </div>
    </div>
  ),
};

export const Horizontal: Story = {
  render: (args) => (
    <ScrollArea
      {...args}
      style={{
        width: 480,
        whiteSpace: "nowrap",
        border: "1px solid var(--border-subtle)",
        borderRadius: "var(--radius-md)",
        padding: 12,
        fontFamily: "var(--font-sans)",
        color: "var(--text-primary)",
      }}
    >
      <span>
        This content is intentionally too wide to fit. Scroll horizontally to see more of it. The
        scrollbar at the bottom uses the same tokens as the vertical one, so it visually matches
        whatever theme is active.
      </span>
    </ScrollArea>
  ),
};
