import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Icon } from "../components/Icon";
import { iconNames } from "../Icons/names.generated";

const meta: Meta<typeof Icon> = {
  title: "Foundations/Icons",
  component: Icon,
  args: { size: 24, decorative: true },
  argTypes: {
    name: { control: { type: "select" }, options: iconNames as unknown as string[] },
    size: { control: { type: "number" } },
  },
};
export default meta;

type Story = StoryObj<typeof Icon>;

export const Single: Story = {
  args: { name: iconNames[0] },
};

export const Gallery: Story = {
  render: (args) => {
    const [filter, setFilter] = useState("");
    const filtered = iconNames.filter((n) => n.includes(filter.toLowerCase().trim()));
    return (
      <div>
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={`Filter ${iconNames.length} icons…`}
          style={{
            width: "100%",
            padding: "8px 12px",
            font: "var(--font-body-default-weight) var(--font-body-default-size)/var(--font-body-default-lh) var(--font-sans)",
            border: "1px solid var(--border-interactive)",
            borderRadius: "var(--radius-md)",
            marginBottom: 24,
            color: "var(--text-primary)",
            background: "var(--bg-default)",
          }}
        />
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
            gap: 12,
            color: "var(--text-primary)",
          }}
        >
          {filtered.map((n) => (
            <div
              key={n}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
                padding: 16,
                border: "1px solid var(--bg-subtle)",
                borderRadius: "var(--radius-md)",
                background: "var(--bg-default)",
              }}
            >
              <Icon name={n} size={args.size} />
              <div
                style={{
                  font: "var(--font-body-xs-weight) var(--font-body-xs-size)/var(--font-body-xs-lh) var(--font-sans)",
                  color: "var(--text-secondary)",
                  textAlign: "center",
                  wordBreak: "break-word",
                }}
              >
                {n}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  },
};
